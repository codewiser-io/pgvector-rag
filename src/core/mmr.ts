import type { ScoredChunk } from '../types.js';
import { cosineSimilarity } from './vector-math.js';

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
      let redundancy = 0;
      if (selected.length) {
        for (const s of selected) {
          const sim = cosineSimilarity(candidate.embedding!, s.embedding!);
          if (sim > redundancy) redundancy = sim;
        }
      }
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
  const selectedIndices = new Set<number>();

  while (
    selectedIndices.size < k &&
    selectedIndices.size < candidates.length
  ) {
    let bestIdx = -1;
    let bestScore = -Infinity;

    for (let i = 0; i < candidates.length; i++) {
      if (selectedIndices.has(i)) continue;

      let similarity = 0;
      if (selectedIndices.size) {
        for (const j of selectedIndices) {
          const sim = jaccard(tokenSets[i], tokenSets[j]);
          if (sim > similarity) similarity = sim;
        }
      }
      const mmrScore =
        lambda * candidates[i].score - (1 - lambda) * similarity;

      if (mmrScore > bestScore) {
        bestScore = mmrScore;
        bestIdx = i;
      }
    }

    if (bestIdx === -1) break;
    selectedIndices.add(bestIdx);
  }

  return Array.from(selectedIndices).map((i) => candidates[i]);
};
