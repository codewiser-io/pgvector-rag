import { describe, it, expect } from 'vitest';
import {
  classifyQueryType,
  isInstructionalQuery,
} from '../../src/core/query-classifier.js';

describe('classifyQueryType', () => {
  describe('instructional patterns', () => {
    it('detects "build" prefix', () => {
      expect(classifyQueryType('Build a problem about stacks')).toBe('instructional');
    });

    it('detects "create" prefix', () => {
      expect(classifyQueryType('Create a quiz about linked lists')).toBe('instructional');
    });

    it('detects "generate" prefix', () => {
      expect(classifyQueryType('Generate an exercise for sorting algorithms')).toBe('instructional');
    });

    it('detects "give me" pattern', () => {
      expect(classifyQueryType('Give me a problem about recursion')).toBe('instructional');
    });

    it('detects "I need" pattern', () => {
      expect(classifyQueryType('I need a quiz about binary trees')).toBe('instructional');
    });

    it('detects problem/exercise about pattern', () => {
      expect(classifyQueryType('A problem about hash tables using chaining')).toBe('instructional');
    });
  });

  describe('definitional patterns', () => {
    it('detects "what is"', () => {
      expect(classifyQueryType('What is a binary search tree?')).toBe('definitional');
    });

    it('detects "define"', () => {
      expect(classifyQueryType('Define polymorphism')).toBe('definitional');
    });

    it('detects "explain"', () => {
      expect(classifyQueryType('Explain the concept of recursion')).toBe('definitional');
    });

    it('detects "how does ... work"', () => {
      expect(classifyQueryType('How does a hash table work?')).toBe('definitional');
    });

    it('detects definition/meaning pattern', () => {
      expect(classifyQueryType('The definition of encapsulation')).toBe('definitional');
    });
  });

  describe('informational (default)', () => {
    it('classifies generic queries as informational', () => {
      expect(classifyQueryType('Tell me about stacks')).toBe('informational');
    });

    it('classifies comparison queries as informational', () => {
      expect(classifyQueryType('Compare arrays and linked lists')).toBe('informational');
    });

    it('handles empty string', () => {
      expect(classifyQueryType('')).toBe('informational');
    });
  });
});

describe('isInstructionalQuery', () => {
  it('returns true for instructional queries', () => {
    expect(isInstructionalQuery('Build a problem about queues')).toBe(true);
  });

  it('returns false for non-instructional queries', () => {
    expect(isInstructionalQuery('What is a queue?')).toBe(false);
    expect(isInstructionalQuery('Tell me about queues')).toBe(false);
  });
});
