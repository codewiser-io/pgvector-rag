import type { ScoredChunk } from '../types.js';

/**
 * Select representative chunks from different document sections for summaries.
 *
 * Divides chunks into buckets by `chunkIndex` and picks the highest-scoring
 * chunk from each bucket. This ensures coverage across the whole document.
 *
 * @param candidates - Scored chunks.
 * @param bucketSize - Width of each bucket (default 12).
 * @param maxReps - Maximum representatives to return (default 40).
 */
export const selectSummaryRepresentatives = (
  candidates: ScoredChunk[],
  bucketSize = 12,
  maxReps = 40,
): ScoredChunk[] => {
  if (candidates.length === 0) return [];

  const buckets = new Map<number, ScoredChunk[]>();

  for (const candidate of candidates) {
    const bucketIndex = Math.floor(candidate.chunkIndex / bucketSize);
    const bucket = buckets.get(bucketIndex);
    if (bucket) {
      bucket.push(candidate);
    } else {
      buckets.set(bucketIndex, [candidate]);
    }
  }

  const representatives: ScoredChunk[] = [];
  for (const bucket of buckets.values()) {
    const best = bucket.sort((a, b) => b.score - a.score)[0];
    representatives.push(best);
  }

  return representatives.sort((a, b) => b.score - a.score).slice(0, maxReps);
};
