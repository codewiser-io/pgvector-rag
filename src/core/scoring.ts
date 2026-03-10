import type { ChunkRow, ScoredChunk } from '../types.js';

/** Convert raw chunk rows (from hybrid search) into ScoredChunk objects using the RRF score. */
export const normalizeScores = (chunks: ChunkRow[]): ScoredChunk[] => {
  return chunks.map((chunk) => ({
    chunkIndex: chunk.chunkIndex,
    content: chunk.content,
    embedding: chunk.embedding,
    score: chunk.rrfScore || 0,
  }));
};

/** Deduplicate items by `chunkIndex`, keeping the highest-scoring entry per index. */
export const deduplicateByIndex = (items: ScoredChunk[]): ScoredChunk[] => {
  const seen = new Map<number, ScoredChunk>();

  for (const item of items) {
    const existing = seen.get(item.chunkIndex);
    if (!existing || item.score > existing.score) {
      seen.set(item.chunkIndex, item);
    }
  }

  return Array.from(seen.values()).sort((a, b) => b.score - a.score);
};
