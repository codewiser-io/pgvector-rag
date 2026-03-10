/** A chunk of text extracted from a document. */
export interface Chunk {
  /** Zero-based index of the chunk within the document. */
  index: number;
  /** The text content of the chunk. */
  content: string;
  /** Structural type detected by heuristics. */
  type: ChunkType;
}

/** Structural type of a chunk. */
export type ChunkType = 'heading' | 'paragraph' | 'list';

/** Options for the `chunk()` function. */
export interface ChunkOptions {
  /** Maximum character length of each chunk. @default 1200 */
  maxChunkChars?: number;
  /** Overlap in characters between consecutive chunks when splitting large sections. @default 250 */
  overlapChars?: number;
  /** Maximum number of chunks to return. @default Infinity */
  maxChunks?: number;
}

/** A chunk that has been scored by the retrieval pipeline. */
export interface ScoredChunk {
  chunkIndex: number;
  content: string;
  score: number;
  embedding?: number[];
}

/** Raw chunk row as returned by the hybrid search SQL query. */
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

/** Query classification types. */
export type QueryType = 'instructional' | 'informational' | 'definitional';

/** Reciprocal Rank Fusion weights for different retrieval signals. */
export interface RRFWeights {
  vector: number;
  phrase: number;
  bm25: number;
}

/** Per-query-type threshold configuration. */
export interface QueryTypeThresholds {
  simThreshold: number;
  bm25Threshold: number;
}

/** Full RAG pipeline configuration. */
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

/** A parameterized SQL query ready for execution. */
export interface SQLQuery {
  text: string;
  params: unknown[];
}

/** Options for `hybridSearchSQL()`. */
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

/** Options for `createChunksTableSQL()`. */
export interface SchemaOptions {
  tableName?: string;
  dimensions?: number;
}

/** A chunk record for upsert operations. */
export interface UpsertChunk {
  id: string;
  documentId: string;
  chunkIndex: number;
  content: string;
  embedding: number[];
  metadata?: Record<string, unknown>;
}
