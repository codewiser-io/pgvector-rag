import { describe, it, expect } from 'vitest';
import { cosineSimilarity, l2Normalize } from '../../src/core/vector-math.js';

describe('cosineSimilarity', () => {
  it('returns 1 for identical vectors', () => {
    const v = [1, 2, 3];
    expect(cosineSimilarity(v, v)).toBeCloseTo(1, 10);
  });

  it('returns 0 for orthogonal vectors', () => {
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0, 10);
  });

  it('returns -1 for opposite vectors', () => {
    expect(cosineSimilarity([1, 0], [-1, 0])).toBeCloseTo(-1, 10);
  });

  it('computes known similarity', () => {
    // cos(45°) ≈ 0.7071
    const a = [1, 0];
    const b = [1, 1];
    expect(cosineSimilarity(a, b)).toBeCloseTo(Math.SQRT1_2, 4);
  });

  it('handles zero vector gracefully', () => {
    const result = cosineSimilarity([0, 0, 0], [1, 2, 3]);
    expect(result).toBe(0);
  });

  it('handles different length vectors (uses min length)', () => {
    const a = [1, 0, 0];
    const b = [1, 0];
    expect(cosineSimilarity(a, b)).toBeCloseTo(1, 10);
  });
});

describe('l2Normalize', () => {
  it('returns unit vector', () => {
    const result = l2Normalize([3, 4]);
    const magnitude = Math.sqrt(result[0] ** 2 + result[1] ** 2);
    expect(magnitude).toBeCloseTo(1, 10);
    expect(result[0]).toBeCloseTo(0.6, 4);
    expect(result[1]).toBeCloseTo(0.8, 4);
  });

  it('returns same direction for unit vector', () => {
    const result = l2Normalize([1, 0, 0]);
    expect(result).toEqual([1, 0, 0]);
  });

  it('handles zero vector', () => {
    const result = l2Normalize([0, 0, 0]);
    expect(result).toEqual([0, 0, 0]);
  });

  it('preserves direction', () => {
    const v = [2, 2, 2];
    const result = l2Normalize(v);
    const expected = 1 / Math.sqrt(3);
    expect(result[0]).toBeCloseTo(expected, 10);
    expect(result[1]).toBeCloseTo(expected, 10);
    expect(result[2]).toBeCloseTo(expected, 10);
  });

  it('does not mutate input', () => {
    const v = [3, 4];
    l2Normalize(v);
    expect(v).toEqual([3, 4]);
  });
});
