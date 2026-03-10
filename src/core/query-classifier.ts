import type { QueryType } from '../types.js';

/** Patterns indicating an instructional/imperative prompt. */
export const INSTRUCTIONAL_PATTERNS: RegExp[] = [
  /^(build|create|make|design|generate|write|develop|construct|produce|prepare)\b/i,
  /\b(problem|exercise|quiz|example|question|challenge|worksheet|assignment)\b.*\b(about|using|with|for|on|involving|that)\b/i,
  /\b(give me|show me|provide|come up with)\b.*\b(problem|exercise|quiz|example|question)\b/i,
  /^(i need|i want|can you|please)\b.*\b(problem|exercise|quiz|example)\b/i,
];

/** Patterns indicating a definitional query. */
export const DEFINITIONAL_PATTERNS: RegExp[] = [
  /^(what is|what are|what's|define|explain|describe)\b/i,
  /\b(definition|meaning|explanation|concept)\b.*\b(of|for)\b/i,
  /^(how does|how do|how is|how are)\b.*\b(work|function|operate)\b/i,
];

/** Classify a query by type using regex patterns (no LLM dependency). */
export const classifyQueryType = (query: string): QueryType => {
  const normalized = query.trim();

  for (const pattern of INSTRUCTIONAL_PATTERNS) {
    if (pattern.test(normalized)) return 'instructional';
  }

  for (const pattern of DEFINITIONAL_PATTERNS) {
    if (pattern.test(normalized)) return 'definitional';
  }

  return 'informational';
};

/** Quick check whether a query is instructional. */
export const isInstructionalQuery = (query: string): boolean => {
  return classifyQueryType(query) === 'instructional';
};
