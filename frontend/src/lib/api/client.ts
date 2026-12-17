import type { ApiError } from "@/types/api";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8080";

export class ApiRequestError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

export function isAbortError(err: unknown): boolean {
  if (err instanceof ApiRequestError && err.code === "ABORTED") return true;
  return err instanceof DOMException && err.name === "AbortError";
}

let inMemorySessionToken: string | null = null;

export function setInMemorySessionToken(token: string | null) {
  inMemorySessionToken = token;
}

export function getInMemorySessionToken(): string | null {
  return inMemorySessionToken;
}

interface CacheEntry {
  expiresAt: number;
  data: unknown;
}

const getCache = new Map<string, CacheEntry>();
const inFlightGets = new Map<string, Promise<unknown>>();

export function clearApiGetCache(prefix?: string) {
  if (!prefix) {
    getCache.clear();
    inFlightGets.clear();
    return;
  }
  for (const key of getCache.keys()) {
    if (key.startsWith(prefix)) getCache.delete(key);
  }
  for (const key of inFlightGets.keys()) {
    if (key.startsWith(prefix)) inFlightGets.delete(key);
  }
}

export interface ApiFetchOptions extends RequestInit {
  /** Optional short TTL (ms) for idempotent GET requests to avoid redundant fetches across quick tab switches. */
  cacheTtlMs?: number;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { cacheTtlMs = 0, ...fetchOptions } = options;
  const method = (fetchOptions.method ?? "GET").toUpperCase();
  const isCacheableGet = method === "GET" && cacheTtlMs > 0;
  const cacheKey = `${path}::${inMemorySessionToken ?? "cookie"}`;

  if (isCacheableGet) {
    const cached = getCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }
    if (!fetchOptions.signal) {
      const pending = inFlightGets.get(cacheKey);
      if (pending) {
        return pending as Promise<T>;
      }
    }
  }

  const headers = new Headers(fetchOptions.headers);
  if (fetchOptions.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (inMemorySessionToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${inMemorySessionToken}`);
  }

  const execute = async (): Promise<T> => {
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}${path}`, {
        ...fetchOptions,
        headers,
        credentials: "include",
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw new ApiRequestError(0, "ABORTED", "Request cancelled.");
      }
      throw new ApiRequestError(
        0,
        "NETWORK_ERROR",
        "Could not reach the SecureSign backend API. Make sure the Go server is running."
      );
    }

    const text = await res.text();
    let parsed: Record<string, unknown> | null = null;
    if (text) {
      try {
        parsed = JSON.parse(text) as Record<string, unknown>;
      } catch {
        parsed = null;
      }
    }

    if (!res.ok) {
      const errObj = (parsed?.error as ApiError | undefined) ?? undefined;
      throw new ApiRequestError(
        res.status,
        errObj?.code || "HTTP_ERROR",
        errObj?.message || `Request failed with status ${res.status}`
      );
    }

    if (isCacheableGet) {
      getCache.set(cacheKey, {
        expiresAt: Date.now() + cacheTtlMs,
        data: parsed,
      });
    }

    return parsed as T;
  };

  if (isCacheableGet && !fetchOptions.signal) {
    const promise = execute().finally(() => {
      inFlightGets.delete(cacheKey);
    });
    inFlightGets.set(cacheKey, promise);
    return promise;
  }

  return execute();
}
