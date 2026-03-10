export const buildContext = (
  chunks: { chunkIndex: number; content: string }[],
  maxChars: number,
): string => {
  if (chunks.length === 0) return '';

  const sorted = [...chunks].sort((a, b) => a.chunkIndex - b.chunkIndex);
  const parts: string[] = [];
  let totalLength = 0;
  let lastIndex = -1;

  for (const chunk of sorted) {
    const chunkText = `[${chunk.chunkIndex}] ${chunk.content}`;

    let prefix = '';
    if (lastIndex === -1) {
      prefix = '';
    } else if (chunk.chunkIndex === lastIndex + 1) {
      prefix = '\n\n';
    } else {
      prefix = '\n\n---\n\n';
    }

    const formatted = prefix + chunkText;

    if (totalLength + formatted.length > maxChars) {
      break;
    }

    parts.push(formatted);
    totalLength += formatted.length;
    lastIndex = chunk.chunkIndex;
  }

  return parts.join('');
};
