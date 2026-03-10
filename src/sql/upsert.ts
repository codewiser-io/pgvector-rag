import type { SQLQuery, UpsertChunk } from '../types.js';
import { assertValidName } from './validate.js';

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
      chunk.id,
      chunk.documentId,
      chunk.chunkIndex,
      chunk.content,
      `[${chunk.embedding.join(',')}]`,
      JSON.stringify(chunk.metadata ?? {}),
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
