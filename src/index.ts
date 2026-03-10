export type {
  Chunk,
  ChunkOptions,
  ChunkType,
  ChunkRow,
  ScoredChunk,
  QueryType,
  RRFWeights,
  QueryTypeThresholds,
  RAGConfig,
  SQLQuery,
  HybridSearchOptions,
  SchemaOptions,
  UpsertChunk,
} from './types.js';

export { chunk, sanitizeText, detectChunkType } from './core/chunking.js';

export { cosineSimilarity, l2Normalize } from './core/vector-math.js';

export { selectMMR } from './core/mmr.js';

export { buildContext } from './core/context.js';

export { createConfig, DEFAULT_CONFIG } from './core/config.js';

export {
  classifyQueryType,
  isInstructionalQuery,
  INSTRUCTIONAL_PATTERNS,
  DEFINITIONAL_PATTERNS,
} from './core/query-classifier.js';

export { normalizeScores, deduplicateByIndex } from './core/scoring.js';

export { selectSummaryRepresentatives } from './core/summary-sampling.js';

export { getRRFWeights, getThresholds } from './core/rrf.js';

export { legacyRerank } from './core/rerank-fallback.js';

export { Semaphore } from './core/semaphore.js';
