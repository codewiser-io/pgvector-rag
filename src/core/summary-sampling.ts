import type { ScoredChunk } from '../types.js';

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
    let best = bucket[0];
    for (let i = 1; i < bucket.length; i++) {
      if (bucket[i].score > best.score) {
        best = bucket[i];
      }
    }
    representatives.push(best);
  }

  return representatives.sort((a, b) => b.score - a.score).slice(0, maxReps);
};
