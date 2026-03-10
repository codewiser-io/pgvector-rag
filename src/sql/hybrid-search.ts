import type { HybridSearchOptions, SQLQuery } from '../types.js';

/**
 * Generate a parameterized hybrid search SQL query combining:
 * - **Vector similarity** (cosine distance via pgvector `<=>`).
 * - **Full-text search** (BM25 via `ts_rank_cd` + `plainto_tsquery`).
 * - **Phrase matching** (via `phraseto_tsquery`).
 *
 * Results are fused using Reciprocal Rank Fusion (RRF).
 *
 * Returns `{ text, params }` ready for any PostgreSQL client.
 */
export const hybridSearchSQL = (options: HybridSearchOptions): SQLQuery => {
  const {
    tableName = 'document_chunks',
    documentIdColumn = 'document_id',
    documentId,
    queryText,
    embedding,
    limit = 20,
    simThreshold = 0.15,
    bm25Threshold = 0.001,
    rrfK = 60,
    weights = { vector: 2.0, phrase: 1.5, bm25: 1.0 },
  } = options;

  const vectorString = `[${embedding.join(',')}]`;

  const text = `
WITH base AS (
  SELECT
    id,
    chunk_index,
    content,
    (1.0 - (embedding <=> $1::vector))::double precision AS vec_sim,
    ts_rank_cd(content_tsv, plainto_tsquery('english', $2))::double precision AS ts_rank,
    ts_rank_cd(content_tsv, phraseto_tsquery('english', $2))::double precision AS phrase_rank
  FROM ${quoteName(tableName)}
  WHERE ${quoteName(documentIdColumn)} = $3
    AND embedding IS NOT NULL
),
filtered AS (
  SELECT *
  FROM base
  WHERE vec_sim > $4
     OR ts_rank > $5
     OR phrase_rank > $5
),
ranked AS (
  SELECT
    id,
    chunk_index,
    content,
    vec_sim,
    ts_rank,
    phrase_rank,
    (
      $6::numeric / ($7 + RANK() OVER (ORDER BY vec_sim DESC))
      + $8::numeric / ($7 + RANK() OVER (ORDER BY phrase_rank DESC))
      + $9::numeric / ($7 + RANK() OVER (ORDER BY ts_rank DESC))
    ) AS rrf_score
  FROM filtered
)
SELECT id, chunk_index, content, vec_sim, ts_rank, phrase_rank, rrf_score
FROM ranked
ORDER BY rrf_score DESC
LIMIT $10`;

  const params: unknown[] = [
    vectorString,       // $1
    queryText,          // $2
    documentId,         // $3
    simThreshold,       // $4
    bm25Threshold,      // $5
    weights.vector,     // $6
    rrfK,               // $7
    weights.phrase,     // $8
    weights.bm25,       // $9
    limit,              // $10
  ];

  return { text: text.trim(), params };
};

/** Quote a SQL identifier to prevent injection. Only allows `[a-zA-Z0-9_]`. */
const quoteName = (name: string): string => {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
    throw new Error(`Invalid SQL identifier: ${name}`);
  }
  return `"${name}"`;
};
