/**
 * Pure server-side helpers for parsing Gemini API key lists (from process.env)
 * and validating explicit CORS origins for static frontend bridges.
 * Never hardcode API keys in source code.
 */

const PLACEHOLDER_KEYS = new Set([
  'MY_GEMINI_API_KEY',
  'YOUR_GEMINI_API_KEY',
  'REPLACE_ME',
]);

export function parseGeminiApiKeys(env: {
  GEMINI_API_KEY?: string;
  GEMINI_API_KEYS?: string;
}): string[] {
  const rawTokens: string[] = [];
  if (typeof env.GEMINI_API_KEY === 'string' && env.GEMINI_API_KEY.trim()) {
    rawTokens.push(env.GEMINI_API_KEY);
  }
  if (typeof env.GEMINI_API_KEYS === 'string' && env.GEMINI_API_KEYS.trim()) {
    rawTokens.push(...env.GEMINI_API_KEYS.split(/[\s,;]+/));
  }

  const seen = new Set<string>();
  const keys: string[] = [];
  for (const token of rawTokens) {
    const cleaned = token.trim().replace(/^['"]|['"]$/g, '');
    if (!cleaned || PLACEHOLDER_KEYS.has(cleaned.toUpperCase())) continue;
    if (!seen.has(cleaned)) {
      seen.add(cleaned);
      keys.push(cleaned);
    }
  }
  return keys;
}

export function isRetryableGeminiKeyError(error: unknown): boolean {
  if (!error) return false;
  const status =
    typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as { status?: unknown }).status)
      : NaN;
  if (status === 429 || status === 503 || status === 401 || status === 403) {
    return true;
  }
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : JSON.stringify(error);
  const lower = message.toLowerCase();
  return (
    lower.includes('429') ||
    lower.includes('quota') ||
    lower.includes('resource_exhausted') ||
    lower.includes('rate limit') ||
    lower.includes('api key not valid') ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('overloaded') ||
    lower.includes('503')
  );
}

export function parseAllowedOrigins(raw?: string | null): string[] {
  if (!raw || typeof raw !== 'string') return [];
  const seen = new Set<string>();
  const origins: string[] = [];
  for (const entry of raw.split(/[\s,;]+/)) {
    const trimmed = entry.trim();
    if (!trimmed || trimmed === '*') continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue;
      if (!seen.has(parsed.origin)) {
        seen.add(parsed.origin);
        origins.push(parsed.origin);
      }
    } catch {
      // Ignore malformed origin entries
    }
  }
  return origins;
}

export function isOriginAllowed(
  origin: string | undefined,
  allowedOrigins: string[]
): boolean {
  if (!origin || allowedOrigins.length === 0) return false;
  try {
    const normalized = new URL(origin).origin;
    return allowedOrigins.includes(normalized);
  } catch {
    return false;
  }
}
