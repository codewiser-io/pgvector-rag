import type { QueryType, RRFWeights, QueryTypeThresholds, RAGConfig } from '../types.js';
import { DEFAULT_CONFIG } from './config.js';

export const getRRFWeights = (
  query: string,
  queryType?: QueryType,
  config?: RAGConfig,
): RRFWeights => {
  const cfg = config ?? DEFAULT_CONFIG;

  if (queryType === 'instructional') {
    return { ...cfg.rrfWeightsInstructional };
  }

  const queryLower = query.toLowerCase().trim();
  const isFactual = /^(what|who|when|where|which|define|list|name)/i.test(queryLower);
  const isShort = queryLower.split(/\s+/).length <= 5;

  if (isFactual || isShort) {
    return { vector: 1.5, phrase: 1.5, bm25: 2.0 };
  }

  return { ...cfg.rrfWeightsInformational };
};

export const getThresholds = (
  queryType?: QueryType,
  config?: RAGConfig,
): QueryTypeThresholds => {
  const cfg = config ?? DEFAULT_CONFIG;

  if (queryType && cfg.thresholdsByQueryType[queryType]) {
    return { ...cfg.thresholdsByQueryType[queryType] };
  }

  return {
    simThreshold: cfg.simThreshold,
    bm25Threshold: cfg.bm25Threshold,
  };
};
