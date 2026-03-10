import type { RAGConfig } from '../types.js';

/** Production-tuned default configuration extracted from a real RAG pipeline. */
export const DEFAULT_CONFIG: Readonly<RAGConfig> = Object.freeze({
  simThreshold: 0.15,
  bm25Threshold: 0.001,
  ivfflatProbes: 25,

  rrfK: 60,

  mmrLambdaQA: 0.7,
  mmrLambdaSummary: 0.5,

  kQA: 10,
  kSummary: 14,
  kGeneration: 50,

  initialMinQA: 80,
  qaMultiplier: 12,
  initialMinSummary: 150,
  summaryMultiplier: 18,

  bucketSize: 12,

  maxContextCharsQA: 5000,
  maxContextCharsSummary: 8000,
  maxContextCharsGeneration: 80000,

  alphaQA: 0.5,
  alphaSummary: 0.6,
  phraseWeight: 0.1,
  goodDistance: 0.35,
  useRerank: true,

  thresholdsByQueryType: {
    instructional: { simThreshold: 0.1, bm25Threshold: 0.0005 },
    informational: { simThreshold: 0.15, bm25Threshold: 0.001 },
    definitional: { simThreshold: 0.12, bm25Threshold: 0.001 },
  },

  rrfWeightsInstructional: { vector: 1.5, phrase: 2.0, bm25: 2.5 },
  rrfWeightsInformational: { vector: 2.5, phrase: 1.0, bm25: 1.0 },
});

/** Create a config by merging partial overrides into DEFAULT_CONFIG. */
export const createConfig = (overrides?: Partial<RAGConfig>): RAGConfig => {
  if (!overrides) return { ...DEFAULT_CONFIG };

  return {
    ...DEFAULT_CONFIG,
    ...overrides,
    thresholdsByQueryType: {
      ...DEFAULT_CONFIG.thresholdsByQueryType,
      ...overrides.thresholdsByQueryType,
    },
    rrfWeightsInstructional: {
      ...DEFAULT_CONFIG.rrfWeightsInstructional,
      ...overrides.rrfWeightsInstructional,
    },
    rrfWeightsInformational: {
      ...DEFAULT_CONFIG.rrfWeightsInformational,
      ...overrides.rrfWeightsInformational,
    },
  };
};
