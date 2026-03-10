import type { ScoredChunk } from '../types.js';

const STOPWORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'her',
  'was', 'one', 'our', 'out', 'this', 'that', 'with', 'have', 'from',
  'they', 'been', 'were', 'said', 'each', 'which', 'their', 'will',
  'what', 'when', 'where', 'who', 'how', 'why', 'does', 'about', 'into',
  'than', 'them', 'some', 'would', 'make', 'like', 'time', 'just', 'know',
  'take', 'get', 'see', 'come', 'could', 'now',
]);

const escapeRegex = (str: string): string =>
  str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findMinSpan = (termPositions: number[][]): number => {
  if (termPositions.length < 2) return Infinity;
  const all = termPositions.flat().sort((a, b) => a - b);
  if (all.length < 2) return Infinity;
  return all[all.length - 1] - all[0];
};

/**
 * Legacy term-frequency + proximity reranker.
 *
 * Scores each candidate based on:
 * 1. **Coverage** — fraction of query terms found in the chunk.
 * 2. **Frequency** — total occurrences of query terms.
 * 3. **Proximity** — how close query terms appear to each other.
 *
 * Use as a fallback when a cross-encoder reranker is unavailable.
 */
export const legacyRerank = (
  query: string,
  candidates: ScoredChunk[],
  topN: number,
): ScoredChunk[] => {
  if (candidates.length === 0) return [];

  const queryTerms = query
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((term) => term.length > 2 && !STOPWORDS.has(term));

  if (queryTerms.length === 0) {
    return candidates.slice(0, topN);
  }

  return candidates
    .map((candidate) => {
      const contentLower = candidate.content.toLowerCase();

      let termsFound = 0;
      const termPositions: number[][] = [];

      for (const term of queryTerms) {
        const regex = new RegExp(`\\b${escapeRegex(term)}\\w*\\b`, 'g');
        let match;
        const positions: number[] = [];

        while ((match = regex.exec(contentLower)) !== null) {
          positions.push(match.index);
          termsFound++;
        }

        if (positions.length > 0) {
          termPositions.push(positions);
        }
      }

      const coverageBonus = (termPositions.length / queryTerms.length) * 0.3;
      const frequencyBonus = Math.min(termsFound * 0.05, 0.2);

      let proximityBonus = 0;
      if (termPositions.length >= 2) {
        const minSpan = findMinSpan(termPositions);
        if (minSpan < 100) proximityBonus = 0.2;
        else if (minSpan < 300) proximityBonus = 0.1;
      }

      const totalBoost = coverageBonus + frequencyBonus + proximityBonus;

      return {
        ...candidate,
        score: candidate.score * (1 + totalBoost),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);
};
