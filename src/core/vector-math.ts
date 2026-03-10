export const cosineSimilarity = (a: number[], b: number[]): number => {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  const len = Math.min(a.length, b.length);

  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }

  const denom = Math.sqrt(magA * magB) || 1;
  return dot / denom;
};

export const l2Normalize = (vector: number[]): number[] => {
  let mag = 0;
  for (const v of vector) mag += v * v;
  const norm = Math.sqrt(mag) || 1;
  return vector.map((v) => v / norm);
};
