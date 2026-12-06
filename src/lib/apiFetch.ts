import { apiUrl } from "./api";

/**
 * apiFetch — A thin wrapper around fetch() for API calls.
 *
 * Resolves relative paths (e.g. "/auth/login" or "/api/auth/login") against
 * NEXT_PUBLIC_API_URL, and handles non-JSON error responses cleanly.
 *
 * Usage:
 *   const data = await apiFetch("/auth/login", { method: "POST", body: ... });
 */
export async function apiFetch<T = any>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(apiUrl(path), init);

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  // If the response isn't JSON (e.g., HTML error page from a failed proxy),
  // surface a clean error message instead of crashing on .json()
  if (!isJson) {
    if (!res.ok) {
      throw new Error(
        `Server returned ${res.status}. The API may be starting up — please try again in a moment.`
      );
    }
    // Unexpected non-JSON success — return raw text wrapped in an object
    const text = await res.text();
    return text as unknown as T;
  }

  const data: T = await res.json();

  if (!res.ok) {
    // NestJS returns { message: string } on errors
    const msg =
      (data as any)?.message ||
      (data as any)?.error ||
      `Request failed with status ${res.status}`;
    throw new Error(Array.isArray(msg) ? msg[0] : msg);
  }

  return data;
}
