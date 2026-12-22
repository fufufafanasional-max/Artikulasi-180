/**
 * Helpers for resolving backend `/api/*` endpoints across both full-stack
 * deployments (AI Studio / Cloud Run / Express) and static deployments
 * (such as GitHub Pages pointing to an external backend via VITE_API_BASE_URL).
 */

export function normalizeApiBaseUrl(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

export function getConfiguredApiBaseUrl(): string {
  const envBase =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_API_BASE_URL === 'string'
      ? import.meta.env.VITE_API_BASE_URL
      : '';
  return normalizeApiBaseUrl(envBase);
}

export function resolveApiUrl(path: string, envBase?: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base =
    envBase !== undefined
      ? normalizeApiBaseUrl(envBase)
      : getConfiguredApiBaseUrl();
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

export function isLikelyStaticHostError(
  status: number,
  contentType?: string | null
): boolean {
  const ct = (contentType || '').toLowerCase();
  if (status === 404 || status === 405) return true;
  if (ct.includes('text/html') && status >= 200) return true;
  return false;
}

export function formatApiErrorMessage(
  response: { status: number; headers?: { get(name: string): string | null } },
  dataError?: string,
  featureLabel = 'Fitur AI'
): string {
  const contentType = response.headers?.get('content-type') ?? null;
  if (isLikelyStaticHostError(response.status, contentType)) {
    return `${featureLabel} membutuhkan server backend Node.js (server.ts). GitHub Pages hanya menjalankan file statis sehingga endpoint /api tidak tersedia. Gunakan deployment server (seperti Publish/Cloud Run) atau atur VITE_API_BASE_URL ke URL backend Anda.`;
  }
  if (dataError && dataError.trim()) {
    return dataError.trim();
  }
  return `${featureLabel} gagal dihubungi (HTTP ${response.status}). Silakan coba lagi.`;
}
