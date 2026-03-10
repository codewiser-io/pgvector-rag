import type { ScoredChunk } from '../types.js';
import { cosineSimilarity } from './vector-math.js';

/**
 * Maximal Marginal Relevance (MMR) selection.
 *
 * Balances relevance (score) against diversity (inter-chunk similarity).
 * Falls back to Jaccard token similarity when embeddings are unavailable.
 *
 * @param candidates - Scored chunks from retrieval/reranking.
 * @param k - Number of chunks to select.
 * @param lambda - Trade-off: 1 = pure relevance, 0 = pure diversity.
 */
export const selectMMR = (
  candidates: ScoredChunk[],
  k: number,
  lambda: number,
): ScoredChunk[] => {
  if (candidates.length === 0) return [];

  const hasEmbeddings = candidates.every(
    (c) => Array.isArray(c.embedding) && c.embedding!.length > 0,
  );

  if (!hasEmbeddings) return selectMMRWithTokens(candidates, k, lambda);

  const remaining = [...candidates];
  const selected: ScoredChunk[] = [];

  while (selected.length < k && remaining.length > 0) {
    let bestIdx = -1;
    let bestScore = -Infinity;

    for (let i = 0; i < remaining.length; i++) {
      const candidate = remaining[i];
      const redundancy = selected.length
        ? Math.max(
            ...selected.map((s) =>
              cosineSimilarity(candidate.embedding!, s.embedding!),
            ),
          )
        : 0;
      const mmrScore = lambda * candidate.score - (1 - lambda) * redundancy;

      if (mmrScore > bestScore) {
        bestScore = mmrScore;
        bestIdx = i;
      }
    }

    if (bestIdx === -1) break;
    const [chosen] = remaining.splice(bestIdx, 1);
    selected.push(chosen);
  }

  return selected;
};

const tokenize = (text: string): Set<string> =>
  new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean),
  );

const jaccard = (setA: Set<string>, setB: Set<string>): number => {
  let intersection = 0;
  setA.forEach((token) => {
    if (setB.has(token)) intersection++;
  });
  return intersection / (setA.size + setB.size - intersection || 1);
};

const selectMMRWithTokens = (
  candidates: ScoredChunk[],
  k: number,
  lambda: number,
): ScoredChunk[] => {
  const tokenSets = candidates.map((c) => tokenize(c.content));
  const selectedIndices: number[] = [];

  while (
    selectedIndices.length < k &&
    selectedIndices.length < candidates.length
  ) {
    let bestIdx = -1;
    let bestScore = -Infinity;

    for (let i = 0; i < candidates.length; i++) {
      if (selectedIndices.includes(i)) continue;

      const similarity = selectedIndices.length
        ? Math.max(
            ...selectedIndices.map((j) => jaccard(tokenSets[i], tokenSets[j])),
          )
        : 0;
      const mmrScore =
        lambda * candidates[i].score - (1 - lambda) * similarity;

      if (mmrScore > bestScore) {
        bestScore = mmrScore;
        bestIdx = i;
      }
    }

    if (bestIdx === -1) break;
    selectedIndices.push(bestIdx);
  }

  return selectedIndices.map((i) => candidates[i]);
};
