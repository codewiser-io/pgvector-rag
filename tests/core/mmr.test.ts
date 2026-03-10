import { describe, it, expect } from 'vitest';
import { selectMMR } from '../../src/core/mmr.js';
import { makeChunk } from '../helpers.js';

describe('selectMMR', () => {
  it('returns empty array for empty candidates', () => {
    expect(selectMMR([], 5, 0.7)).toEqual([]);
  });

  it('returns all candidates when k > candidates.length', () => {
    const candidates = [makeChunk(0, 0.9, [1, 0]), makeChunk(1, 0.8, [0, 1])];
    const result = selectMMR(candidates, 10, 0.7);
    expect(result).toHaveLength(2);
  });

  it('returns exactly k items', () => {
    const candidates = [
      makeChunk(0, 0.9, [1, 0, 0]),
      makeChunk(1, 0.85, [0, 1, 0]),
      makeChunk(2, 0.8, [0, 0, 1]),
      makeChunk(3, 0.75, [1, 1, 0]),
    ];
    const result = selectMMR(candidates, 2, 0.7);
    expect(result).toHaveLength(2);
  });

  it('lambda=1 produces pure relevance ordering', () => {
    const candidates = [
      makeChunk(0, 0.5, [1, 0]),
      makeChunk(1, 0.9, [0, 1]),
      makeChunk(2, 0.7, [1, 1]),
    ];
    const result = selectMMR(candidates, 3, 1);
    expect(result[0].chunkIndex).toBe(1); // highest score
    expect(result[1].chunkIndex).toBe(2);
    expect(result[2].chunkIndex).toBe(0);
  });

  it('lambda=0 favors diversity', () => {
    // Two very similar chunks + one different
    const candidates = [
      makeChunk(0, 0.9, [1, 0, 0]),
      makeChunk(1, 0.85, [0.99, 0.01, 0]),  // very similar to 0
      makeChunk(2, 0.3, [0, 0, 1]),          // very different
    ];
    const result = selectMMR(candidates, 2, 0);
    // With lambda=0, diversity dominates — should pick one from {0,1} and then 2
    const indices = result.map((r) => r.chunkIndex);
    expect(indices).toContain(2); // must include the diverse one
  });

  it('falls back to Jaccard when no embeddings', () => {
    const candidates = [
      makeChunk(0, 0.9, undefined, 'The quick brown fox'),
      makeChunk(1, 0.85, undefined, 'The quick brown dog'),
      makeChunk(2, 0.8, undefined, 'Algorithms and data structures'),
    ];
    const result = selectMMR(candidates, 2, 0.5);
    expect(result).toHaveLength(2);
  });

  it('handles single candidate', () => {
    const candidates = [makeChunk(0, 0.9, [1, 0])];
    const result = selectMMR(candidates, 1, 0.7);
    expect(result).toHaveLength(1);
    expect(result[0].chunkIndex).toBe(0);
  });

  it('does not mutate input array', () => {
    const candidates = [
      makeChunk(0, 0.9, [1, 0]),
      makeChunk(1, 0.8, [0, 1]),
    ];
    const originalLength = candidates.length;
    selectMMR(candidates, 1, 0.7);
    expect(candidates).toHaveLength(originalLength);
  });

  it('mixed embeddings (some have, some do not) falls back to Jaccard', () => {
    const candidates = [
      makeChunk(0, 0.9, [1, 0, 0], 'machine learning basics'),
      makeChunk(1, 0.85, undefined, 'deep learning neural networks'),
      makeChunk(2, 0.8, [0, 0, 1], 'cooking recipes for dinner'),
    ];
    // Because not all have embeddings, it should fall back to token-based MMR
    const result = selectMMR(candidates, 2, 0.5);
    expect(result).toHaveLength(2);
  });

  it('all candidates with score=0 still works', () => {
    const candidates = [
      makeChunk(0, 0, [1, 0]),
      makeChunk(1, 0, [0, 1]),
      makeChunk(2, 0, [1, 1]),
    ];
    const result = selectMMR(candidates, 2, 0.7);
    expect(result).toHaveLength(2);
  });

  it('k=0 returns empty', () => {
    const candidates = [
      makeChunk(0, 0.9, [1, 0]),
      makeChunk(1, 0.8, [0, 1]),
    ];
    const result = selectMMR(candidates, 0, 0.7);
    expect(result).toEqual([]);
  });
});
