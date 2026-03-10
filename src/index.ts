// Types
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

// Core — chunking
export { chunk, sanitizeText, detectChunkType } from './core/chunking.js';

// Core — vector math
export { cosineSimilarity, l2Normalize } from './core/vector-math.js';

// Core — MMR
export { selectMMR } from './core/mmr.js';

// Core — context building
export { buildContext } from './core/context.js';

// Core — config
export { createConfig, DEFAULT_CONFIG } from './core/config.js';

// Core — query classification
export {
  classifyQueryType,
  isInstructionalQuery,
  INSTRUCTIONAL_PATTERNS,
  DEFINITIONAL_PATTERNS,
} from './core/query-classifier.js';

// Core — scoring
export { normalizeScores, deduplicateByIndex } from './core/scoring.js';

// Core — summary sampling
export { selectSummaryRepresentatives } from './core/summary-sampling.js';

// Core — RRF
export { getRRFWeights, getThresholds } from './core/rrf.js';

// Core — rerank fallback
export { legacyRerank } from './core/rerank-fallback.js';

// Core — concurrency
export { Semaphore } from './core/semaphore.js';
