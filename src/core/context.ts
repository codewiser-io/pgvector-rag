/**
 * Build a formatted context string from scored chunks.
 *
 * - Sorts by `chunkIndex` for document order.
 * - Formats each chunk as `[index] content`.
 * - Inserts `---` separators when there are gaps (non-consecutive indices).
 * - Respects a character budget.
 */
export const buildContext = (
  chunks: { chunkIndex: number; content: string }[],
  maxChars: number,
): string => {
  if (chunks.length === 0) return '';

  const sorted = [...chunks].sort((a, b) => a.chunkIndex - b.chunkIndex);
  let context = '';
  let lastIndex = -1;

  for (const chunk of sorted) {
    const chunkText = `[${chunk.chunkIndex}] ${chunk.content}`;

    let prefix = '';
    if (lastIndex === -1) {
      // First chunk — no prefix
      prefix = '';
    } else if (chunk.chunkIndex === lastIndex + 1) {
      // Consecutive — simple paragraph break
      prefix = '\n\n';
    } else {
      // Gap — visual separator
      prefix = '\n\n---\n\n';
    }

    const formatted = prefix + chunkText;

    if (context.length + formatted.length > maxChars) {
      break;
    }

    context += formatted;
    lastIndex = chunk.chunkIndex;
  }

  return context;
};
