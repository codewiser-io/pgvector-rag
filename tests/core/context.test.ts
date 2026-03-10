import { describe, it, expect } from 'vitest';
import { buildContext } from '../../src/core/context.js';

describe('buildContext', () => {
  it('returns empty string for empty chunks', () => {
    expect(buildContext([], 5000)).toBe('');
  });

  it('formats chunks with index prefix', () => {
    const chunks = [{ chunkIndex: 0, content: 'Hello world' }];
    const result = buildContext(chunks, 5000);
    expect(result).toContain('[0] Hello world');
  });

  it('sorts chunks by index', () => {
    const chunks = [
      { chunkIndex: 2, content: 'Third' },
      { chunkIndex: 0, content: 'First' },
      { chunkIndex: 1, content: 'Second' },
    ];
    const result = buildContext(chunks, 5000);
    const firstIdx = result.indexOf('[0]');
    const secondIdx = result.indexOf('[1]');
    const thirdIdx = result.indexOf('[2]');
    expect(firstIdx).toBeLessThan(secondIdx);
    expect(secondIdx).toBeLessThan(thirdIdx);
  });

  it('inserts --- separator for non-consecutive chunks', () => {
    const chunks = [
      { chunkIndex: 0, content: 'First' },
      { chunkIndex: 5, content: 'Fifth' },
    ];
    const result = buildContext(chunks, 5000);
    expect(result).toContain('---');
  });

  it('does not insert --- for consecutive chunks', () => {
    const chunks = [
      { chunkIndex: 0, content: 'First' },
      { chunkIndex: 1, content: 'Second' },
    ];
    const result = buildContext(chunks, 5000);
    expect(result).not.toContain('---');
  });

  it('respects character budget', () => {
    const chunks = [
      { chunkIndex: 0, content: 'A'.repeat(100) },
      { chunkIndex: 1, content: 'B'.repeat(100) },
      { chunkIndex: 2, content: 'C'.repeat(100) },
    ];
    const result = buildContext(chunks, 150);
    expect(result.length).toBeLessThanOrEqual(200); // some overhead for formatting
    expect(result).toContain('[0]');
    expect(result).not.toContain('[2]'); // should be cut off
  });

  it('does not mutate input array', () => {
    const chunks = [
      { chunkIndex: 2, content: 'B' },
      { chunkIndex: 0, content: 'A' },
    ];
    const original = [...chunks];
    buildContext(chunks, 5000);
    expect(chunks).toEqual(original);
  });

  it('single chunk with large index', () => {
    const chunks = [{ chunkIndex: 9999, content: 'Far away chunk' }];
    const result = buildContext(chunks, 5000);
    expect(result).toBe('[9999] Far away chunk');
  });

  it('maxChars=0 returns empty', () => {
    const chunks = [{ chunkIndex: 0, content: 'Hello' }];
    const result = buildContext(chunks, 0);
    expect(result).toBe('');
  });

  it('many consecutive chunks have no separators', () => {
    const chunks = [
      { chunkIndex: 0, content: 'A' },
      { chunkIndex: 1, content: 'B' },
      { chunkIndex: 2, content: 'C' },
      { chunkIndex: 3, content: 'D' },
    ];
    const result = buildContext(chunks, 5000);
    expect(result).not.toContain('---');
    // Consecutive chunks use \n\n, not ---
    expect(result).toContain('[0] A');
    expect(result).toContain('[1] B');
    expect(result).toContain('[2] C');
    expect(result).toContain('[3] D');
  });
});
