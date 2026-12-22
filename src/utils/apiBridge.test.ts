import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatApiErrorMessage,
  isLikelyStaticHostError,
  normalizeApiBaseUrl,
  resolveApiUrl,
} from './apiBase.ts';
import {
  isOriginAllowed,
  isRetryableGeminiKeyError,
  parseAllowedOrigins,
  parseGeminiApiKeys,
} from './serverKeyHelpers.ts';

test('normalizeApiBaseUrl and resolveApiUrl safely handle relative paths, trailing slashes, and invalid protocols', () => {
  assert.equal(normalizeApiBaseUrl(''), '');
  assert.equal(normalizeApiBaseUrl('  https://api.example.com///  '), 'https://api.example.com');
  assert.equal(normalizeApiBaseUrl('https://api.example.com/v1/'), 'https://api.example.com/v1');
  assert.equal(normalizeApiBaseUrl('javascript:alert(1)'), '');
  assert.equal(normalizeApiBaseUrl('not-a-url'), '');

  assert.equal(resolveApiUrl('/api/ai/tts', ''), '/api/ai/tts');
  assert.equal(resolveApiUrl('api/ai/tts', ''), '/api/ai/tts');
  assert.equal(
    resolveApiUrl('/api/ai/tts', 'https://my-backend.run.app/'),
    'https://my-backend.run.app/api/ai/tts'
  );
});

test('isLikelyStaticHostError and formatApiErrorMessage diagnose GitHub Pages 404/HTML responses clearly', () => {
  assert.equal(isLikelyStaticHostError(404, 'text/html; charset=utf-8'), true);
  assert.equal(isLikelyStaticHostError(405, 'text/plain'), true);
  assert.equal(isLikelyStaticHostError(200, 'text/html'), true);
  assert.equal(isLikelyStaticHostError(500, 'application/json'), false);

  const staticMsg = formatApiErrorMessage(
    { status: 404, headers: { get: () => 'text/html' } },
    undefined,
    'Audio AI'
  );
  assert.match(staticMsg, /GitHub Pages/i);
  assert.match(staticMsg, /VITE_API_BASE_URL/);

  const backendMsg = formatApiErrorMessage(
    { status: 503, headers: { get: () => 'application/json' } },
    'GEMINI_API_KEY belum tersedia untuk AI Voice.',
    'Audio AI'
  );
  assert.equal(backendMsg, 'GEMINI_API_KEY belum tersedia untuk AI Voice.');
});

test('parseGeminiApiKeys parses single and comma-separated server keys without duplicates or placeholders', () => {
  assert.deepEqual(
    parseGeminiApiKeys({ GEMINI_API_KEY: 'MY_GEMINI_API_KEY', GEMINI_API_KEYS: '' }),
    []
  );

  assert.deepEqual(
    parseGeminiApiKeys({
      GEMINI_API_KEY: 'key-alpha',
      GEMINI_API_KEYS: 'key-beta, key-alpha; key-gamma\n"key-delta"',
    }),
    ['key-alpha', 'key-beta', 'key-gamma', 'key-delta']
  );
});

test('isRetryableGeminiKeyError retries quota/rate-limit/key errors but not validation errors', () => {
  assert.equal(isRetryableGeminiKeyError({ status: 429 }), true);
  assert.equal(isRetryableGeminiKeyError(new Error('RESOURCE_EXHAUSTED: Quota exceeded')), true);
  assert.equal(isRetryableGeminiKeyError(new Error('API key not valid')), true);
  assert.equal(isRetryableGeminiKeyError(new Error('Teks narasi terlalu pendek')), false);
});

test('parseAllowedOrigins and isOriginAllowed enforce exact origins and reject wildcards', () => {
  const origins = parseAllowedOrigins(
    '*, https://user.github.io/Artikulasi-180, http://localhost:3000/, javascript:evil'
  );
  assert.deepEqual(origins, ['https://user.github.io', 'http://localhost:3000']);
  assert.equal(isOriginAllowed('https://user.github.io', origins), true);
  assert.equal(isOriginAllowed('https://evil.example.com', origins), false);
  assert.equal(isOriginAllowed(undefined, origins), false);
});
