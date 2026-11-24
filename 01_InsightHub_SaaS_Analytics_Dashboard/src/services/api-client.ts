import type { ApiErrorBody } from "@/types";

export type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue>;

export class ApiError extends Error {
  readonly status: number;
  readonly issues: string[];

  constructor(message: string, status: number, issues: string[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.issues = issues;
  }
}

/** Build a relative URL, skipping empty values so the server applies its defaults. */
export function buildUrl(path: string, params: QueryParams = {}): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== "object" || value === null || !("error" in value)) return false;
  const error = (value as { error: unknown }).error;
  return typeof error === "object" && error !== null && "message" in error;
}

/** Typed `fetch` wrapper that normalises network, HTTP and parsing failures into `ApiError`. */
export async function apiGet<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError("Network error — check your connection and try again.", 0);
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // Non-JSON body; handled below.
  }

  if (!response.ok) {
    if (isApiErrorBody(body)) throw new ApiError(body.error.message, response.status, body.error.issues ?? []);
    throw new ApiError(`Request failed with status ${response.status}.`, response.status);
  }
  if (body === null) throw new ApiError("The server returned an empty response.", response.status);
  return body as T;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof Error) return new ApiError(error.message, 0);
  return new ApiError("An unexpected error occurred.", 0);
}

/** A cache key plus a fetcher; consumed by `useApiQuery`. */
export interface ApiQuery<T> {
  key: string;
  fetcher: (signal: AbortSignal) => Promise<T>;
}

export function createQuery<T>(path: string, params?: QueryParams): ApiQuery<T> {
  const url = buildUrl(path, params);
  return { key: url, fetcher: (signal) => apiGet<T>(url, signal) };
}
