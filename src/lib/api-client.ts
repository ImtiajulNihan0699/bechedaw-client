/**
 * One place for every call to the Bechedaw backend.
 *
 * Nothing else in the app should call fetch() against the API directly, so the
 * base URL, the Bearer token and error handling all stay in a single file.
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

/** Thrown for any non-2xx response, so callers can show a real message. */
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
  /** Bearer token. Use getTokenFromClient() or getTokenFromServer(). */
  token?: string | null;
  query?: Record<string, QueryValue>;
  /** Defaults to "no-store" so dashboard data is never stale. */
  cache?: RequestCache;
  signal?: AbortSignal;
};

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const url = new URL(
    path.startsWith("/") ? path : `/${path}`,
    API_BASE_URL
  );

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

async function readError(response: Response): Promise<string> {
  try {
    const data = await response.json();

    if (typeof data?.message === "string") return data.message;
    if (typeof data?.error === "string") return data.error;
  } catch {
    // Body was not JSON; fall through to the generic message below.
  }

  if (response.status === 401) return "Please sign in to continue.";
  if (response.status === 403) return "You do not have access to this.";
  if (response.status === 404) return "We could not find what you asked for.";

  return `Request failed (${response.status}).`;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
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
      "Could not reach the Bechedaw server. Please try again.",
      0
    );
  }

  if (!response.ok) {
    throw new ApiError(await readError(response), response.status);
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text();

  if (!text) return undefined as T;

  return JSON.parse(text) as T;
}

/**
 * Backends differ on whether a list comes back bare or wrapped in
 * { data } / { items }. This normalises both without each page caring.
 */
export function toList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];

  const record = payload as { data?: unknown; items?: unknown } | null;

  if (Array.isArray(record?.data)) return record.data as T[];
  if (Array.isArray(record?.items)) return record.items as T[];

  return [];
}

export function toPaginated<T>(
  payload: unknown,
  fallbackPage: number,
  fallbackLimit: number
) {
  const items = toList<T>(payload);

  const record = payload as
    | { total?: number; page?: number; limit?: number }
    | null;

  return {
    items,
    total: typeof record?.total === "number" ? record.total : items.length,
    page: typeof record?.page === "number" ? record.page : fallbackPage,
    limit: typeof record?.limit === "number" ? record.limit : fallbackLimit,
  };
}

/** Turns any thrown value into a message that is safe to show a user. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;

  return "Something went wrong. Please try again.";
}
