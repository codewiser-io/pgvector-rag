import type { SQLQuery, UpsertChunk } from '../types.js';

/**
 * Generate a batch INSERT … ON CONFLICT SQL for upserting chunks.
 *
 * Uses `(document_id, chunk_index)` as the conflict target and updates
 * `content`, `embedding`, and `metadata` on conflict.
 */
export const upsertChunksSQL = (
  chunks: UpsertChunk[],
  tableName = 'document_chunks',
): SQLQuery => {
  assertValidName(tableName);

  if (chunks.length === 0) {
    return { text: '', params: [] };
  }

  const params: unknown[] = [];
  const valuePlaceholders: string[] = [];

  for (const chunk of chunks) {
    const offset = params.length;
    params.push(
      chunk.id,                                         // $N+1
      chunk.documentId,                                 // $N+2
      chunk.chunkIndex,                                 // $N+3
      chunk.content,                                    // $N+4
      `[${chunk.embedding.join(',')}]`,                 // $N+5
      JSON.stringify(chunk.metadata ?? {}),              // $N+6
    );
    valuePlaceholders.push(
      `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}::vector, $${offset + 6}::jsonb)`,
    );
  }

  const text = `
INSERT INTO "${tableName}" (id, document_id, chunk_index, content, embedding, metadata)
VALUES ${valuePlaceholders.join(',\n       ')}
ON CONFLICT (document_id, chunk_index)
DO UPDATE SET
  content = EXCLUDED.content,
  embedding = EXCLUDED.embedding,
  metadata = EXCLUDED.metadata`;

  return { text: text.trim(), params };
};

/**
 * Generate DELETE SQL to remove all chunks for a given document.
 */
export const deleteChunksSQL = (
  documentId: string,
  tableName = 'document_chunks',
): SQLQuery => {
  assertValidName(tableName);

  return {
    text: `DELETE FROM "${tableName}" WHERE document_id = $1`,
    params: [documentId],
  };
};

const assertValidName = (name: string): void => {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
    throw new Error(`Invalid SQL identifier: ${name}`);
  }
};
