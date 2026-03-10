import type { ScoredChunk, ChunkRow } from '../src/types.js';

export const makeChunk = (
  index: number,
  score: number,
  embedding?: number[],
  content = `Chunk ${index}`,
): ScoredChunk => ({
  chunkIndex: index,
  content,
  score,
  embedding,
});

export const makeChunkRow = (
  index: number,
  rrfScore: number,
  content = `Chunk ${index}`,
  id = `id-${index}`,
): ChunkRow => ({
  rrfScore,
  id,
  chunkIndex: index,
  content,
});
