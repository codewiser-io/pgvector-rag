import { describe, it, expect } from 'vitest';
import { getRRFWeights, getThresholds } from '../../src/core/rrf.js';
import { DEFAULT_CONFIG } from '../../src/core/config.js';

describe('getRRFWeights', () => {
  it('returns instructional weights for instructional query type', () => {
    const weights = getRRFWeights('Build a problem', 'instructional');
    expect(weights).toEqual(DEFAULT_CONFIG.rrfWeightsInstructional);
  });

  it('returns factual weights for short queries', () => {
    const weights = getRRFWeights('stacks', undefined);
    expect(weights.bm25).toBe(2.0);
  });

  it('returns factual weights for "what" queries', () => {
    const weights = getRRFWeights('What is a binary tree?', undefined);
    expect(weights.bm25).toBe(2.0);
  });

  it('returns informational weights for long conceptual queries', () => {
    const weights = getRRFWeights(
      'Compare the performance characteristics of different sorting algorithms and their trade-offs',
      undefined,
    );
    expect(weights).toEqual(DEFAULT_CONFIG.rrfWeightsInformational);
  });

  it('accepts custom config', () => {
    const customConfig = {
      ...DEFAULT_CONFIG,
      rrfWeightsInstructional: { vector: 5, phrase: 5, bm25: 5 },
    };
    const weights = getRRFWeights('Build something', 'instructional', customConfig);
    expect(weights.vector).toBe(5);
  });

  it('definitional query type returns correct weights', () => {
    // definitional is not instructional, so it falls through to the factual/short/informational logic
    const weights = getRRFWeights('What is a binary tree?', 'definitional');
    // "What is..." is factual, so bm25 should be boosted
    expect(weights.bm25).toBe(2.0);
  });

  it('query with mixed case still detected correctly', () => {
    const weights = getRRFWeights('WHAT IS photosynthesis?', undefined);
    expect(weights.bm25).toBe(2.0);
  });
});

describe('getThresholds', () => {
  it('returns instructional thresholds', () => {
    const thresholds = getThresholds('instructional');
    expect(thresholds.simThreshold).toBe(0.1);
    expect(thresholds.bm25Threshold).toBe(0.0005);
  });

  it('returns informational thresholds', () => {
    const thresholds = getThresholds('informational');
    expect(thresholds.simThreshold).toBe(0.15);
    expect(thresholds.bm25Threshold).toBe(0.001);
  });

  it('returns definitional thresholds', () => {
    const thresholds = getThresholds('definitional');
    expect(thresholds.simThreshold).toBe(0.12);
  });

  it('returns default thresholds when no query type', () => {
    const thresholds = getThresholds(undefined);
    expect(thresholds.simThreshold).toBe(DEFAULT_CONFIG.simThreshold);
    expect(thresholds.bm25Threshold).toBe(DEFAULT_CONFIG.bm25Threshold);
  });

  it('accepts custom config', () => {
    const customConfig = {
      ...DEFAULT_CONFIG,
      thresholdsByQueryType: {
        ...DEFAULT_CONFIG.thresholdsByQueryType,
        instructional: { simThreshold: 0.01, bm25Threshold: 0.0001 },
      },
    };
    const thresholds = getThresholds('instructional', customConfig);
    expect(thresholds.simThreshold).toBe(0.01);
  });
});
