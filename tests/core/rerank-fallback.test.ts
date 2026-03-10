import { describe, it, expect } from 'vitest';
import { legacyRerank } from '../../src/core/rerank-fallback.js';
import { makeChunk } from '../helpers.js';

describe('legacyRerank', () => {
  it('returns empty array for empty candidates', () => {
    expect(legacyRerank('test query', [], 5)).toEqual([]);
  });

  it('returns candidates as-is when query has no meaningful terms', () => {
    const candidates = [
      makeChunk(0, 0.5, undefined, 'Hello world'),
      makeChunk(1, 0.3, undefined, 'Goodbye'),
    ];
    // "the" and "a" are stopwords, too short terms filtered
    const result = legacyRerank('the a', candidates, 5);
    expect(result).toHaveLength(2);
  });

  it('boosts chunks containing query terms', () => {
    const candidates = [
      makeChunk(0, 0.5, undefined, 'Introduction to machine learning basics'),
      makeChunk(1, 0.5, undefined, 'Cooking recipes for dinner'),
    ];
    const result = legacyRerank('machine learning', candidates, 2);
    expect(result[0].chunkIndex).toBe(0);
    expect(result[0].score).toBeGreaterThan(0.5);
  });

  it('respects topN limit', () => {
    const candidates = Array.from({ length: 10 }, (_, i) =>
      makeChunk(i, 0.5, undefined, `Chunk ${i} about algorithms`),
    );
    const result = legacyRerank('algorithms', candidates, 3);
    expect(result).toHaveLength(3);
  });

  it('boosts proximity of query terms', () => {
    const candidates = [
      makeChunk(0, 0.5, undefined, 'binary search trees are efficient for sorted data'),
      makeChunk(1, 0.5, undefined, 'binary data format... [lots of text] ...search optimization for trees'),
    ];
    const result = legacyRerank('binary search trees', candidates, 2);
    // Chunk 0 has terms closer together
    expect(result[0].chunkIndex).toBe(0);
  });

  it('handles query with only stopwords', () => {
    const candidates = [makeChunk(0, 0.5, undefined, 'Hello')];
    const result = legacyRerank('the and for', candidates, 5);
    expect(result).toHaveLength(1);
    expect(result[0].score).toBe(0.5); // unchanged
  });

  it('handles empty query', () => {
    const candidates = [makeChunk(0, 0.5, undefined, 'Hello')];
    const result = legacyRerank('', candidates, 5);
    expect(result).toHaveLength(1);
  });

  it('query with special regex characters (e.g., "c++") does not crash', () => {
    const candidates = [
      makeChunk(0, 0.5, undefined, 'Introduction to C++ programming'),
      makeChunk(1, 0.4, undefined, 'Python basics'),
    ];
    expect(() => legacyRerank('c++', candidates, 2)).not.toThrow();
    const result = legacyRerank('c++', candidates, 2);
    expect(result).toHaveLength(2);
  });

  it('all candidates with score=0 still reranks correctly', () => {
    const candidates = [
      makeChunk(0, 0, undefined, 'machine learning algorithms'),
      makeChunk(1, 0, undefined, 'cooking recipes'),
      makeChunk(2, 0, undefined, 'machine learning deep networks'),
    ];
    const result = legacyRerank('machine learning', candidates, 3);
    expect(result).toHaveLength(3);
    // All scores are 0 * (1 + boost) = 0, so order may not change
    // but it should not crash
    for (const chunk of result) {
      expect(chunk.score).toBeGreaterThanOrEqual(0);
    }
  });
});
