import type { SchemaOptions, SQLQuery } from '../types.js';

/**
 * Generate CREATE TABLE SQL for a pgvector chunks table.
 *
 * Includes columns: `id`, `document_id`, `chunk_index`, `content`,
 * `embedding` (vector), `content_tsv` (tsvector), and `metadata` (jsonb).
 */
export const createChunksTableSQL = (options?: SchemaOptions): SQLQuery => {
  const tableName = options?.tableName ?? 'document_chunks';
  const dimensions = options?.dimensions ?? 1536;

  assertValidName(tableName);

  const text = `
CREATE TABLE IF NOT EXISTS "${tableName}" (
  id TEXT PRIMARY KEY,
  document_id TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  content TEXT NOT NULL,
  embedding vector(${dimensions}),
  content_tsv tsvector GENERATED ALWAYS AS (to_tsvector('english', content)) STORED,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (document_id, chunk_index)
)`;

  return { text: text.trim(), params: [] };
};

/**
 * Generate CREATE INDEX SQL for HNSW vector index and GIN text search index.
 */
export const createIndexesSQL = (options?: SchemaOptions): SQLQuery[] => {
  const tableName = options?.tableName ?? 'document_chunks';
  assertValidName(tableName);

  return [
    {
      text: `CREATE INDEX IF NOT EXISTS "${tableName}_embedding_hnsw_idx" ON "${tableName}" USING hnsw (embedding vector_cosine_ops) WITH (m = 16, ef_construction = 64)`,
      params: [],
    },
    {
      text: `CREATE INDEX IF NOT EXISTS "${tableName}_content_tsv_gin_idx" ON "${tableName}" USING GIN (content_tsv)`,
      params: [],
    },
    {
      text: `CREATE INDEX IF NOT EXISTS "${tableName}_document_id_idx" ON "${tableName}" (document_id)`,
      params: [],
    },
  ];
};

const assertValidName = (name: string): void => {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
    throw new Error(`Invalid SQL identifier: ${name}`);
  }
};
