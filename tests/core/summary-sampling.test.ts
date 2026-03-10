import { describe, it, expect } from 'vitest';
import { selectSummaryRepresentatives } from '../../src/core/summary-sampling.js';
import type { ScoredChunk } from '../../src/types.js';

const makeChunk = (index: number, score: number): ScoredChunk => ({
  chunkIndex: index,
  content: `Chunk ${index}`,
  score,
});

describe('selectSummaryRepresentatives', () => {
  it('returns empty array for empty input', () => {
    expect(selectSummaryRepresentatives([])).toEqual([]);
  });

  it('picks best chunk from each bucket', () => {
    const candidates = [
      makeChunk(0, 0.5),   // bucket 0
      makeChunk(1, 0.9),   // bucket 0
      makeChunk(12, 0.7),  // bucket 1
      makeChunk(13, 0.3),  // bucket 1
      makeChunk(24, 0.8),  // bucket 2
    ];
    const result = selectSummaryRepresentatives(candidates, 12);
    expect(result).toHaveLength(3); // one per bucket
    const indices = result.map((r) => r.chunkIndex);
    expect(indices).toContain(1);   // best in bucket 0
    expect(indices).toContain(12);  // best in bucket 1
    expect(indices).toContain(24);  // best in bucket 2
  });

  it('respects maxReps', () => {
    const candidates = Array.from({ length: 100 }, (_, i) =>
      makeChunk(i, Math.random()),
    );
    const result = selectSummaryRepresentatives(candidates, 5, 3);
    expect(result.length).toBeLessThanOrEqual(3);
  });

  it('sorts result by score descending', () => {
    const candidates = [
      makeChunk(0, 0.3),
      makeChunk(12, 0.9),
      makeChunk(24, 0.6),
    ];
    const result = selectSummaryRepresentatives(candidates, 12);
    expect(result[0].score).toBeGreaterThanOrEqual(result[1].score);
    expect(result[1].score).toBeGreaterThanOrEqual(result[2].score);
  });

  it('uses custom bucket size', () => {
    const candidates = [
      makeChunk(0, 0.5),  // bucket 0 (size 5)
      makeChunk(3, 0.9),  // bucket 0 (size 5)
      makeChunk(5, 0.7),  // bucket 1 (size 5)
    ];
    const result = selectSummaryRepresentatives(candidates, 5);
    expect(result).toHaveLength(2);
  });

  it('handles all chunks in same bucket', () => {
    const candidates = [
      makeChunk(0, 0.5),
      makeChunk(1, 0.9),
      makeChunk(2, 0.7),
    ];
    const result = selectSummaryRepresentatives(candidates, 12);
    expect(result).toHaveLength(1);
    expect(result[0].chunkIndex).toBe(1); // best in the single bucket
  });
});
