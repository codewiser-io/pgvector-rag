import { describe, it, expect } from 'vitest';
import { hybridSearchSQL } from '../../src/sql/hybrid-search.js';

describe('hybridSearchSQL', () => {
  const baseOptions = {
    documentId: 'doc-123',
    queryText: 'binary search trees',
    embedding: [0.1, 0.2, 0.3],
  };

  it('generates valid SQL with CTEs', () => {
    const { text } = hybridSearchSQL(baseOptions);
    expect(text).toContain('WITH base AS');
    expect(text).toContain('filtered AS');
    expect(text).toContain('ranked AS');
    expect(text).toContain('rrf_score');
    expect(text).toContain('ORDER BY rrf_score DESC');
  });

  it('uses correct number of parameters', () => {
    const { params } = hybridSearchSQL(baseOptions);
    expect(params).toHaveLength(10);
  });

  it('places embedding as first parameter', () => {
    const { params } = hybridSearchSQL(baseOptions);
    expect(params[0]).toBe('[0.1,0.2,0.3]');
  });

  it('places queryText as second parameter', () => {
    const { params } = hybridSearchSQL(baseOptions);
    expect(params[1]).toBe('binary search trees');
  });

  it('places documentId as third parameter', () => {
    const { params } = hybridSearchSQL(baseOptions);
    expect(params[2]).toBe('doc-123');
  });

  it('applies default thresholds', () => {
    const { params } = hybridSearchSQL(baseOptions);
    expect(params[3]).toBe(0.15);   // simThreshold
    expect(params[4]).toBe(0.001);  // bm25Threshold
  });

  it('applies custom thresholds', () => {
    const { params } = hybridSearchSQL({
      ...baseOptions,
      simThreshold: 0.1,
      bm25Threshold: 0.0005,
    });
    expect(params[3]).toBe(0.1);
    expect(params[4]).toBe(0.0005);
  });

  it('applies custom weights', () => {
    const { params } = hybridSearchSQL({
      ...baseOptions,
      weights: { vector: 3.0, phrase: 2.0, bm25: 1.0 },
    });
    expect(params[5]).toBe(3.0);  // vector weight
    expect(params[7]).toBe(2.0);  // phrase weight
    expect(params[8]).toBe(1.0);  // bm25 weight
  });

  it('applies custom limit', () => {
    const { params } = hybridSearchSQL({ ...baseOptions, limit: 50 });
    expect(params[9]).toBe(50);
  });

  it('uses default table name', () => {
    const { text } = hybridSearchSQL(baseOptions);
    expect(text).toContain('"document_chunks"');
  });

  it('uses custom table name', () => {
    const { text } = hybridSearchSQL({
      ...baseOptions,
      tableName: 'my_chunks',
    });
    expect(text).toContain('"my_chunks"');
  });

  it('uses custom document ID column', () => {
    const { text } = hybridSearchSQL({
      ...baseOptions,
      documentIdColumn: 'doc_id',
    });
    expect(text).toContain('"doc_id"');
  });

  it('rejects invalid table names', () => {
    expect(() =>
      hybridSearchSQL({ ...baseOptions, tableName: 'bad; DROP TABLE' }),
    ).toThrow('Invalid SQL identifier');
  });

  it('includes vector similarity in SQL', () => {
    const { text } = hybridSearchSQL(baseOptions);
    expect(text).toContain('<=>');
    expect(text).toContain('vec_sim');
  });

  it('includes BM25 text search in SQL', () => {
    const { text } = hybridSearchSQL(baseOptions);
    expect(text).toContain('ts_rank_cd');
    expect(text).toContain("plainto_tsquery('english'");
  });

  it('includes phrase search in SQL', () => {
    const { text } = hybridSearchSQL(baseOptions);
    expect(text).toContain("phraseto_tsquery('english'");
    expect(text).toContain('phrase_rank');
  });

  it('empty embedding array produces valid SQL', () => {
    const { text, params } = hybridSearchSQL({
      ...baseOptions,
      embedding: [],
    });
    expect(params[0]).toBe('[]');
    expect(text).toContain('$1::vector');
  });

  it('rrfK parameter is placed correctly', () => {
    const { params } = hybridSearchSQL({
      ...baseOptions,
      rrfK: 100,
    });
    // rrfK is $7
    expect(params[6]).toBe(100);
  });
});
