/**
 * One place for every call to the Bechedaw backend.
 *
 * The backend answers with a fixed envelope:
 *   success  { "success": true, "data": ... }
 *   list     { "success": true, "data": [...], "pagination": {...} }
 *   error    { "success": false, "message": "..." }
 *
 * This module unwraps that envelope so nothing else has to know about it.
 *
 * It is also the only place that knows where the backend lives: every API
 * module calls through apiEnvelope/apiRequest/apiList/apiItems, so the base
 * URL is read from the environment exactly once.
 */

/** Used only when NEXT_PUBLIC_API_URL is not set, i.e. local development. */
export const DEV_API_BASE_URL = "http://localhost:5000";

/**
 * The backend's origin, from NEXT_PUBLIC_API_URL.
 *
 * NEXT_PUBLIC_ variables are inlined at build time, so a change to this value
 * needs the dev server restarted (or a fresh build) before it takes effect.
 * Any trailing slash is removed so joining a path can never produce "//".
 */
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || DEV_API_BASE_URL
).replace(/\/+$/, "");

/** Thrown for any non-2xx response, carrying the backend's own message. */
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export type QueryValue = string | number | boolean | undefined | null;

export type ApiRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  /** Bearer token from getTokenFromClient() or getTokenFromServer(). */
  token?: string | null;
  query?: Record<string, QueryValue>;
  cache?: RequestCache;
  signal?: AbortSignal;
};

type Envelope<T> = {
  success?: boolean;
  data?: T;
  message?: string;
  pagination?: import("@/types").Pagination;
};

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  // Paths are given relative ("/api/listings"), so the base is never doubled.
  const url = new URL(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

function friendlyStatusMessage(status: number) {
  if (status === 401) return "Please sign in to continue.";
  if (status === 402) return "This payment has not been completed.";
  if (status === 403) return "You do not have access to this.";
  if (status === 404) return "We could not find what you asked for.";
  if (status === 429) return "Too many requests. Please wait a moment.";
  if (status === 503) return "This feature is not configured on the server.";

  return `Request failed (${status}).`;
}

/** Performs a request and returns the whole envelope. */
export async function apiEnvelope<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<Envelope<T>> {
  const {
    method = "GET",
    body,
    token,
    query,
    cache = "no-store",
    signal,
  } = options;

  const headers: Record<string, string> = {};

  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;

  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache,
      signal,
    });
  } catch {
    throw new ApiError(
      "Could not reach the Bechedaw server. Please check it is running and try again.",
      0
    );
  }

  const text = await response.text();

  let payload: Envelope<T> = {};

  if (text) {
    try {
      payload = JSON.parse(text) as Envelope<T>;
    } catch {
      payload = {};
    }
  }

  if (!response.ok) {
    throw new ApiError(
      payload.message || friendlyStatusMessage(response.status),
      response.status
    );
  }

  return payload;
}

/** Performs a request and returns just the `data` field. */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const payload = await apiEnvelope<T>(path, options);

  return payload.data as T;
}

/** Performs a list request and returns the items with their pagination. */
export async function apiList<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<import("@/types").Paginated<T>> {
  const payload = await apiEnvelope<T[]>(path, options);

  const items = Array.isArray(payload.data) ? payload.data : [];

  const page = Number(options.query?.page ?? 1) || 1;
  const limit = Number(options.query?.limit ?? items.length) || items.length;

  return {
    items,
    pagination: payload.pagination ?? {
      page,
      limit,
      total: items.length,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false,
    },
  };
}

/** Performs a list request and returns only the items. */
export async function apiItems<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T[]> {
  const { items } = await apiList<T>(path, options);

  return items;
}

/** Turns any thrown value into a message that is safe to show a user. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;

  return "Something went wrong. Please try again.";
}
