import type { Chunk, ChunkOptions, ChunkType } from '../types.js';

const DEFAULT_MAX_CHUNK_CHARS = 1200;
const DEFAULT_OVERLAP_CHARS = 250;

/** Strip null bytes and control characters from text. */
export const sanitizeText = (s: string): string => {
  return s
    .replace(/\0/g, '')
    .replace(/[\x01-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .trim();
};

/**
 * Detect the structural type of a chunk.
 *
 * - `'heading'`: Section headers, titles (markdown `#`, all-caps lines, etc.)
 * - `'list'`: Bulleted or numbered lists
 * - `'paragraph'`: Regular prose content
 */
export const detectChunkType = (content: string): ChunkType => {
  const trimmed = content.trim();
  const firstLine = trimmed.split('\n')[0].trim();

  if (/^#{1,3}\s/.test(firstLine)) {
    return 'heading';
  }

  if (
    firstLine.length <= 60 &&
    firstLine.length > 3 &&
    /^[A-Z][A-Z0-9\s:.\-]+$/.test(firstLine)
  ) {
    return 'heading';
  }

  if (
    firstLine.length <= 80 &&
    firstLine.length > 3 &&
    /^[A-Z]/.test(firstLine) &&
    !/[.!?]$/.test(firstLine)
  ) {
    return 'heading';
  }

  if (/^[-*\u2022]\s/.test(trimmed) || /^\d+[.)]\s/.test(trimmed)) {
    return 'list';
  }

  const lines = trimmed.split('\n').filter((l) => l.trim());
  const listLines = lines.filter(
    (l) => /^[-*\u2022]\s/.test(l.trim()) || /^\d+[.)]\s/.test(l.trim()),
  );
  if (listLines.length >= lines.length * 0.5 && listLines.length >= 2) {
    return 'list';
  }

  return 'paragraph';
};

/**
 * Split text into chunks with section-awareness, sentence boundaries, and overlap.
 *
 * 1. Splits on double newlines (section boundaries).
 * 2. Within large sections, splits at sentence boundaries.
 * 3. Oversized sentences are split with character overlap.
 */
export const chunk = (text: string, options?: ChunkOptions): Chunk[] => {
  const maxChars = options?.maxChunkChars ?? DEFAULT_MAX_CHUNK_CHARS;
  const overlapChars = options?.overlapChars ?? DEFAULT_OVERLAP_CHARS;
  const maxChunks = options?.maxChunks ?? Infinity;

  const sanitized = sanitizeText(text);
  if (!sanitized) return [];

  const sections = sanitized.split(/\n\s*\n+/).filter(Boolean);
  const rawChunks: string[] = [];

  for (const section of sections) {
    if (section.length <= maxChars) {
      rawChunks.push(section.trim());
    } else {
      const sentences = section.match(/[^.!?]+[.!?]+(?:\s|$)/g) || [section];
      let buffer = '';

      for (const sentence of sentences) {
        const trimmedSentence = sentence.trim();

        if ((buffer + ' ' + trimmedSentence).length <= maxChars) {
          buffer = buffer ? buffer + ' ' + trimmedSentence : trimmedSentence;
        } else {
          if (buffer) {
            rawChunks.push(buffer.trim());
            buffer = '';
          }

          if (trimmedSentence.length > maxChars) {
            rawChunks.push(
              ...splitLargeChunk(trimmedSentence, maxChars, overlapChars),
            );
          } else {
            buffer = trimmedSentence;
          }
        }
      }

      if (buffer.trim()) {
        rawChunks.push(buffer.trim());
      }
    }
  }

  const limited = maxChunks < rawChunks.length
    ? rawChunks.slice(0, maxChunks)
    : rawChunks;

  return limited.map((content, i) => ({
    index: i,
    content,
    type: detectChunkType(content),
  }));
};

const splitLargeChunk = (
  text: string,
  maxChars: number,
  overlapChars: number,
): string[] => {
  const out: string[] = [];
  let start = 0;

  const nearestSentenceBoundary = (s: string, approxEnd: number): number => {
    const searchStart = Math.max(0, approxEnd - 100);
    const searchEnd = Math.min(s.length, approxEnd + 50);
    const segment = s.slice(searchStart, searchEnd);

    const dot = segment.lastIndexOf('.');
    const qst = segment.lastIndexOf('?');
    const exc = segment.lastIndexOf('!');

    const best = Math.max(dot, qst, exc);
    return best !== -1 ? searchStart + best : -1;
  };

  while (start < text.length) {
    let end = Math.min(start + maxChars, text.length);

    if (end < text.length) {
      const boundary = nearestSentenceBoundary(text, end);
      if (boundary !== -1 && boundary > start + Math.floor(maxChars * 0.6)) {
        end = boundary + 1;
      }
    }

    const slice = text.slice(start, end).trim();
    if (slice) out.push(slice);

    if (end >= text.length) break;

    const newStart = end - overlapChars;
    start = Math.max(newStart, start + 1);
  }

  return out;
};
