import { describe, it, expect } from 'vitest';
import { createChunksTableSQL, createIndexesSQL } from '../../src/sql/schema.js';

describe('createChunksTableSQL', () => {
  it('generates valid CREATE TABLE', () => {
    const { text } = createChunksTableSQL();
    expect(text).toContain('CREATE TABLE IF NOT EXISTS');
    expect(text).toContain('"document_chunks"');
    expect(text).toContain('vector(1536)');
    expect(text).toContain('content_tsv tsvector');
    expect(text).toContain('UNIQUE (document_id, chunk_index)');
  });

  it('has empty params', () => {
    const { params } = createChunksTableSQL();
    expect(params).toEqual([]);
  });

  it('uses custom table name', () => {
    const { text } = createChunksTableSQL({ tableName: 'my_chunks' });
    expect(text).toContain('"my_chunks"');
  });

  it('uses custom dimensions', () => {
    const { text } = createChunksTableSQL({ dimensions: 768 });
    expect(text).toContain('vector(768)');
  });

  it('rejects invalid table names', () => {
    expect(() => createChunksTableSQL({ tableName: 'bad; DROP' })).toThrow(
      'Invalid SQL identifier',
    );
  });

  it('default dimensions is 1536', () => {
    const { text } = createChunksTableSQL();
    expect(text).toContain('vector(1536)');
  });

  it('table name with underscores accepted', () => {
    const { text } = createChunksTableSQL({ tableName: 'my_custom_chunks_table' });
    expect(text).toContain('"my_custom_chunks_table"');
  });

  it('includes all required columns', () => {
    const { text } = createChunksTableSQL();
    expect(text).toContain('id TEXT PRIMARY KEY');
    expect(text).toContain('document_id TEXT NOT NULL');
    expect(text).toContain('chunk_index INTEGER NOT NULL');
    expect(text).toContain('content TEXT NOT NULL');
    expect(text).toContain('metadata JSONB');
    expect(text).toContain('created_at TIMESTAMPTZ');
  });
});

describe('createIndexesSQL', () => {
  it('returns three index statements', () => {
    const indexes = createIndexesSQL();
    expect(indexes).toHaveLength(3);
  });

  it('includes HNSW vector index', () => {
    const indexes = createIndexesSQL();
    const hnsw = indexes.find((idx) => idx.text.includes('hnsw'));
    expect(hnsw).toBeDefined();
    expect(hnsw!.text).toContain('vector_cosine_ops');
  });

  it('includes GIN text search index', () => {
    const indexes = createIndexesSQL();
    const gin = indexes.find((idx) => idx.text.includes('GIN'));
    expect(gin).toBeDefined();
    expect(gin!.text).toContain('content_tsv');
  });

  it('includes document_id index', () => {
    const indexes = createIndexesSQL();
    const docIdx = indexes.find((idx) => idx.text.includes('document_id_idx'));
    expect(docIdx).toBeDefined();
  });

  it('uses custom table name', () => {
    const indexes = createIndexesSQL({ tableName: 'my_chunks' });
    for (const idx of indexes) {
      expect(idx.text).toContain('"my_chunks"');
    }
  });

  it('all have empty params', () => {
    const indexes = createIndexesSQL();
    for (const idx of indexes) {
      expect(idx.params).toEqual([]);
    }
  });
});
