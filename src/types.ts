export interface Chunk {
  index: number;
  content: string;
  type: ChunkType;
}

export type ChunkType = 'heading' | 'paragraph' | 'list';

export interface ChunkOptions {
  /** @default 1200 */
  maxChunkChars?: number;
  /** @default 250 */
  overlapChars?: number;
  /** @default Infinity */
  maxChunks?: number;
}

export interface ScoredChunk {
  chunkIndex: number;
  content: string;
  score: number;
  embedding?: number[];
}

export interface ChunkRow {
  rrfScore: number;
  id: string;
  chunkIndex: number;
  content: string;
  vecSim?: number;
  tsRank?: number;
  phraseRank?: number;
  embedding?: number[];
}

export type QueryType = 'instructional' | 'informational' | 'definitional';

export interface RRFWeights {
  vector: number;
  phrase: number;
  bm25: number;
}

export interface QueryTypeThresholds {
  simThreshold: number;
  bm25Threshold: number;
}

export interface RAGConfig {
  goodDistance: number;

  alphaSummary: number;
  alphaQA: number;

  mmrLambdaSummary: number;
  mmrLambdaQA: number;

  kSummary: number;
  kQA: number;
  kGeneration: number;

  bucketSize: number;

  maxContextCharsSummary: number;
  maxContextCharsQA: number;
  maxContextCharsGeneration: number;

  initialMinQA: number;
  initialMinSummary: number;
  qaMultiplier: number;
  summaryMultiplier: number;

  phraseWeight: number;
  useRerank: boolean;
  rrfK: number;
  simThreshold: number;
  bm25Threshold: number;
  ivfflatProbes: number;

  thresholdsByQueryType: Record<QueryType, QueryTypeThresholds>;
  rrfWeightsInstructional: RRFWeights;
  rrfWeightsInformational: RRFWeights;
}

export interface SQLQuery {
  text: string;
  params: unknown[];
}

export interface HybridSearchOptions {
  tableName?: string;
  documentIdColumn?: string;
  documentId: string;
  queryText: string;
  embedding: number[];
  limit?: number;
  simThreshold?: number;
  bm25Threshold?: number;
  rrfK?: number;
  weights?: RRFWeights;
}

export interface SchemaOptions {
  tableName?: string;
  dimensions?: number;
}

export interface UpsertChunk {
  id: string;
  documentId: string;
  chunkIndex: number;
  content: string;
  embedding: number[];
  metadata?: Record<string, unknown>;
}
