import { describe, it, expect } from 'vitest';
import { upsertChunksSQL, deleteChunksSQL } from '../../src/sql/upsert.js';
import type { UpsertChunk } from '../../src/types.js';

describe('upsertChunksSQL', () => {
  const sampleChunks: UpsertChunk[] = [
    {
      id: 'chunk-1',
      documentId: 'doc-1',
      chunkIndex: 0,
      content: 'Hello world',
      embedding: [0.1, 0.2, 0.3],
      metadata: { chunk_type: 'paragraph' },
    },
    {
      id: 'chunk-2',
      documentId: 'doc-1',
      chunkIndex: 1,
      content: 'Goodbye world',
      embedding: [0.4, 0.5, 0.6],
    },
  ];

  it('generates INSERT with ON CONFLICT', () => {
    const { text } = upsertChunksSQL(sampleChunks);
    expect(text).toContain('INSERT INTO');
    expect(text).toContain('ON CONFLICT (document_id, chunk_index)');
    expect(text).toContain('DO UPDATE SET');
  });

  it('generates correct number of params', () => {
    const { params } = upsertChunksSQL(sampleChunks);
    expect(params).toHaveLength(12); // 6 per chunk
  });

  it('includes vector casting', () => {
    const { text } = upsertChunksSQL(sampleChunks);
    expect(text).toContain('::vector');
  });

  it('includes jsonb casting for metadata', () => {
    const { text } = upsertChunksSQL(sampleChunks);
    expect(text).toContain('::jsonb');
  });

  it('uses correct parameter placeholders', () => {
    const { text } = upsertChunksSQL(sampleChunks);
    expect(text).toContain('$1');
    expect(text).toContain('$6');
    expect(text).toContain('$7');
    expect(text).toContain('$12');
  });

  it('serializes embedding as vector string', () => {
    const { params } = upsertChunksSQL(sampleChunks);
    expect(params[4]).toBe('[0.1,0.2,0.3]');
    expect(params[10]).toBe('[0.4,0.5,0.6]');
  });

  it('serializes metadata as JSON', () => {
    const { params } = upsertChunksSQL(sampleChunks);
    expect(params[5]).toBe('{"chunk_type":"paragraph"}');
    expect(params[11]).toBe('{}'); // default when undefined
  });

  it('returns empty text for empty chunks', () => {
    const { text, params } = upsertChunksSQL([]);
    expect(text).toBe('');
    expect(params).toEqual([]);
  });

  it('uses custom table name', () => {
    const { text } = upsertChunksSQL(sampleChunks, 'my_chunks');
    expect(text).toContain('"my_chunks"');
  });

  it('rejects invalid table names', () => {
    expect(() => upsertChunksSQL(sampleChunks, 'bad; DROP')).toThrow(
      'Invalid SQL identifier',
    );
  });

  it('single chunk batch', () => {
    const single: UpsertChunk[] = [
      {
        id: 'chunk-single',
        documentId: 'doc-1',
        chunkIndex: 0,
        content: 'Only chunk',
        embedding: [0.1],
      },
    ];
    const { text, params } = upsertChunksSQL(single);
    expect(params).toHaveLength(6);
    expect(text).toContain('$1');
    expect(text).toContain('$6');
    expect(text).not.toContain('$7');
  });

  it('chunk with empty metadata object', () => {
    const chunks: UpsertChunk[] = [
      {
        id: 'chunk-empty-meta',
        documentId: 'doc-1',
        chunkIndex: 0,
        content: 'Content',
        embedding: [0.5],
        metadata: {},
      },
    ];
    const { params } = upsertChunksSQL(chunks);
    // metadata is the 6th param
    expect(params[5]).toBe('{}');
  });
});

describe('deleteChunksSQL', () => {
  it('generates DELETE statement', () => {
    const { text, params } = deleteChunksSQL('doc-1');
    expect(text).toContain('DELETE FROM');
    expect(text).toContain('"document_chunks"');
    expect(text).toContain('$1');
    expect(params).toEqual(['doc-1']);
  });

  it('uses custom table name', () => {
    const { text } = deleteChunksSQL('doc-1', 'my_chunks');
    expect(text).toContain('"my_chunks"');
  });

  it('rejects invalid table names', () => {
    expect(() => deleteChunksSQL('doc-1', 'bad; DROP')).toThrow(
      'Invalid SQL identifier',
    );
  });
});
