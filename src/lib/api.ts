const normalizeBaseUrl = (url: string) => url.replace(/\/+$/, "");

const DEFAULT_API_BASE = "https://shop-api-74g6.onrender.com";

/**
 * Browser-accessible backend API base URL.
 * Set NEXT_PUBLIC_API_URL in Netlify / hosting environment variables.
 */
export const API_BASE = normalizeBaseUrl(
  process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_BASE
);

/**
 * Server-side backend API base URL (used by Next.js Route Handlers such as /api/manifest/[slug]).
 * Uses API_URL if explicitly set, otherwise falls back to NEXT_PUBLIC_API_URL.
 */
export const SERVER_API_BASE = normalizeBaseUrl(
  process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_BASE
);

/**
 * Resolves a backend API path (accepting "/auth/login" or legacy "/api/auth/login")
 * to a full backend URL. Leaves absolute http(s):// and data: URLs untouched.
 */
export function apiUrl(path: string): string {
  if (/^(https?:|data:|blob:)/i.test(path)) {
    return path;
  }
  const cleaned = path.replace(/^\/api(?=\/|$)/, "");
  const normalizedPath = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  return `${API_BASE}${normalizedPath}`;
}
