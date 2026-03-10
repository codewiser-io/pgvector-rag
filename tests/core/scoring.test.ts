import { describe, it, expect } from 'vitest';
import { normalizeScores, deduplicateByIndex } from '../../src/core/scoring.js';
import type { ChunkRow, ScoredChunk } from '../../src/types.js';

describe('normalizeScores', () => {
  it('converts ChunkRow to ScoredChunk using rrfScore', () => {
    const rows: ChunkRow[] = [
      {
        rrfScore: 0.5,
        id: 'a',
        chunkIndex: 0,
        content: 'Hello',
        vecSim: 0.8,
        tsRank: 0.3,
      },
    ];
    const result = normalizeScores(rows);
    expect(result).toHaveLength(1);
    expect(result[0].score).toBe(0.5);
    expect(result[0].chunkIndex).toBe(0);
    expect(result[0].content).toBe('Hello');
  });

  it('defaults score to 0 when rrfScore is falsy', () => {
    const rows: ChunkRow[] = [
      { rrfScore: 0, id: 'a', chunkIndex: 0, content: 'test' },
    ];
    expect(normalizeScores(rows)[0].score).toBe(0);
  });

  it('preserves embeddings', () => {
    const rows: ChunkRow[] = [
      {
        rrfScore: 0.5,
        id: 'a',
        chunkIndex: 0,
        content: 'test',
        embedding: [1, 2, 3],
      },
    ];
    expect(normalizeScores(rows)[0].embedding).toEqual([1, 2, 3]);
  });
});

describe('deduplicateByIndex', () => {
  it('keeps highest score per chunkIndex', () => {
    const items: ScoredChunk[] = [
      { chunkIndex: 0, content: 'A', score: 0.5 },
      { chunkIndex: 0, content: 'A', score: 0.9 },
      { chunkIndex: 1, content: 'B', score: 0.7 },
    ];
    const result = deduplicateByIndex(items);
    expect(result).toHaveLength(2);
    const chunk0 = result.find((r) => r.chunkIndex === 0);
    expect(chunk0?.score).toBe(0.9);
  });

  it('sorts by score descending', () => {
    const items: ScoredChunk[] = [
      { chunkIndex: 0, content: 'A', score: 0.3 },
      { chunkIndex: 1, content: 'B', score: 0.9 },
      { chunkIndex: 2, content: 'C', score: 0.6 },
    ];
    const result = deduplicateByIndex(items);
    expect(result[0].chunkIndex).toBe(1);
    expect(result[1].chunkIndex).toBe(2);
    expect(result[2].chunkIndex).toBe(0);
  });

  it('handles empty array', () => {
    expect(deduplicateByIndex([])).toEqual([]);
  });

  it('handles single item', () => {
    const items: ScoredChunk[] = [{ chunkIndex: 0, content: 'A', score: 0.5 }];
    expect(deduplicateByIndex(items)).toHaveLength(1);
  });
});
