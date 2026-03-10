import { describe, it, expect } from 'vitest';
import { chunk, sanitizeText, detectChunkType } from '../../src/core/chunking.js';

describe('sanitizeText', () => {
  it('strips null bytes', () => {
    expect(sanitizeText('hello\0world')).toBe('helloworld');
  });

  it('strips control characters', () => {
    expect(sanitizeText('hello\x01\x02\x03world')).toBe('helloworld');
  });

  it('preserves newlines and tabs', () => {
    expect(sanitizeText('hello\n\tworld')).toBe('hello\n\tworld');
  });

  it('trims whitespace', () => {
    expect(sanitizeText('  hello  ')).toBe('hello');
  });

  it('handles empty string', () => {
    expect(sanitizeText('')).toBe('');
  });

  it('handles unicode', () => {
    expect(sanitizeText('café résumé')).toBe('café résumé');
  });
});

describe('detectChunkType', () => {
  it('detects markdown headings', () => {
    expect(detectChunkType('# Introduction')).toBe('heading');
    expect(detectChunkType('## Section Two')).toBe('heading');
    expect(detectChunkType('### Subsection')).toBe('heading');
  });

  it('detects all-caps headings', () => {
    expect(detectChunkType('CHAPTER 5: PHOTOSYNTHESIS')).toBe('heading');
    expect(detectChunkType('INTRODUCTION')).toBe('heading');
  });

  it('detects title-case headings without punctuation', () => {
    expect(detectChunkType('Data Structures Overview')).toBe('heading');
  });

  it('detects bullet lists', () => {
    expect(detectChunkType('- item one\n- item two')).toBe('list');
    expect(detectChunkType('* item one\n* item two')).toBe('list');
  });

  it('detects numbered lists', () => {
    expect(detectChunkType('1. First item\n2. Second item')).toBe('list');
    expect(detectChunkType('1) First\n2) Second')).toBe('list');
  });

  it('detects paragraphs', () => {
    expect(
      detectChunkType(
        'This is a regular paragraph of text that discusses some topic in detail.',
      ),
    ).toBe('paragraph');
  });

  it('detects list when majority of lines are list items', () => {
    const text = 'Some intro.\n- item a\n- item b\n- item c';
    expect(detectChunkType(text)).toBe('list');
  });

  it('unicode bullet points (\u2022) detected as list', () => {
    expect(detectChunkType('\u2022 First item\n\u2022 Second item')).toBe('list');
  });

  it('chunk with only heading detected correctly', () => {
    expect(detectChunkType('# Just a Heading')).toBe('heading');
    expect(detectChunkType('OVERVIEW')).toBe('heading');
  });
});

describe('chunk', () => {
  it('returns empty array for empty input', () => {
    expect(chunk('')).toEqual([]);
    expect(chunk('   ')).toEqual([]);
  });

  it('returns a single chunk for short text', () => {
    const result = chunk('Hello world.');
    expect(result).toHaveLength(1);
    expect(result[0].index).toBe(0);
    expect(result[0].content).toBe('Hello world.');
  });

  it('splits on double newlines (section boundaries)', () => {
    const text = 'Section one content.\n\nSection two content.';
    const result = chunk(text);
    expect(result).toHaveLength(2);
    expect(result[0].content).toBe('Section one content.');
    expect(result[1].content).toBe('Section two content.');
  });

  it('assigns sequential indices', () => {
    const text = 'A.\n\nB.\n\nC.';
    const result = chunk(text);
    expect(result.map((c) => c.index)).toEqual([0, 1, 2]);
  });

  it('assigns chunk types', () => {
    const text = '# Heading\n\nParagraph text here.\n\n- item 1\n- item 2';
    const result = chunk(text);
    expect(result[0].type).toBe('heading');
    expect(result[1].type).toBe('paragraph');
    expect(result[2].type).toBe('list');
  });

  it('respects maxChunkChars by splitting large sections', () => {
    const longText = 'Word. '.repeat(500); // ~3000 chars
    const result = chunk(longText, { maxChunkChars: 500 });
    for (const c of result) {
      expect(c.content.length).toBeLessThanOrEqual(550); // allow small overflow at sentence boundaries
    }
  });

  it('respects maxChunks option', () => {
    const text = 'A.\n\nB.\n\nC.\n\nD.\n\nE.';
    const result = chunk(text, { maxChunks: 3 });
    expect(result).toHaveLength(3);
    expect(result.map((c) => c.index)).toEqual([0, 1, 2]);
  });

  it('handles text with only whitespace sections', () => {
    const text = '\n\n\n\n';
    expect(chunk(text)).toEqual([]);
  });

  it('handles very long single sentence', () => {
    const longSentence = 'a'.repeat(2000);
    const result = chunk(longSentence, { maxChunkChars: 500, overlapChars: 50 });
    expect(result.length).toBeGreaterThan(1);
    // Verify overlap exists
    const first = result[0].content;
    const second = result[1].content;
    const overlap = first.slice(-50);
    expect(second.startsWith(overlap) || second.includes(overlap.slice(0, 20))).toBe(true);
  });

  it('sanitizes input text', () => {
    const text = 'Hello\0World\n\nSection\x01Two';
    const result = chunk(text);
    expect(result[0].content).toBe('HelloWorld');
    expect(result[1].content).toBe('SectionTwo');
  });

  it('triple+ newlines treated as section boundary', () => {
    const text = 'Section one.\n\n\n\nSection two.';
    const result = chunk(text);
    expect(result).toHaveLength(2);
    expect(result[0].content).toBe('Section one.');
    expect(result[1].content).toBe('Section two.');
  });

  it('empty sections between double-newlines are filtered', () => {
    const text = 'A.\n\n\n\n\n\nB.';
    const result = chunk(text);
    expect(result).toHaveLength(2);
    expect(result[0].content).toBe('A.');
    expect(result[1].content).toBe('B.');
  });
});
