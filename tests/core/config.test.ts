import { describe, it, expect } from 'vitest';
import { createConfig, DEFAULT_CONFIG } from '../../src/core/config.js';

describe('DEFAULT_CONFIG', () => {
  it('has all expected keys', () => {
    expect(DEFAULT_CONFIG.rrfK).toBe(60);
    expect(DEFAULT_CONFIG.kQA).toBe(10);
    expect(DEFAULT_CONFIG.kSummary).toBe(14);
    expect(DEFAULT_CONFIG.simThreshold).toBe(0.15);
    expect(DEFAULT_CONFIG.bm25Threshold).toBe(0.001);
    expect(DEFAULT_CONFIG.bucketSize).toBe(12);
    expect(DEFAULT_CONFIG.mmrLambdaQA).toBe(0.7);
    expect(DEFAULT_CONFIG.mmrLambdaSummary).toBe(0.5);
  });

  it('is frozen', () => {
    expect(Object.isFrozen(DEFAULT_CONFIG)).toBe(true);
  });

  it('has thresholds for all query types', () => {
    expect(DEFAULT_CONFIG.thresholdsByQueryType.instructional).toBeDefined();
    expect(DEFAULT_CONFIG.thresholdsByQueryType.informational).toBeDefined();
    expect(DEFAULT_CONFIG.thresholdsByQueryType.definitional).toBeDefined();
  });
});

describe('createConfig', () => {
  it('returns defaults when no overrides', () => {
    const config = createConfig();
    expect(config.rrfK).toBe(60);
    expect(config.kQA).toBe(10);
  });

  it('returns defaults when undefined', () => {
    const config = createConfig(undefined);
    expect(config.rrfK).toBe(60);
  });

  it('merges partial overrides', () => {
    const config = createConfig({ rrfK: 100, kQA: 20 });
    expect(config.rrfK).toBe(100);
    expect(config.kQA).toBe(20);
    expect(config.kSummary).toBe(14); // unchanged
  });

  it('deep-merges thresholdsByQueryType', () => {
    const config = createConfig({
      thresholdsByQueryType: {
        instructional: { simThreshold: 0.05, bm25Threshold: 0.0001 },
        informational: { simThreshold: 0.15, bm25Threshold: 0.001 },
        definitional: { simThreshold: 0.12, bm25Threshold: 0.001 },
      },
    });
    expect(config.thresholdsByQueryType.instructional.simThreshold).toBe(0.05);
    expect(config.thresholdsByQueryType.informational.simThreshold).toBe(0.15);
  });

  it('deep-merges RRF weights', () => {
    const config = createConfig({
      rrfWeightsInstructional: { vector: 3.0, phrase: 1.0, bm25: 1.0 },
    });
    expect(config.rrfWeightsInstructional.vector).toBe(3.0);
    expect(config.rrfWeightsInformational.vector).toBe(2.5); // unchanged
  });

  it('returns a new object (not the frozen default)', () => {
    const config = createConfig();
    expect(config).not.toBe(DEFAULT_CONFIG);
    config.rrfK = 999;
    expect(DEFAULT_CONFIG.rrfK).toBe(60); // original unchanged
  });
});
