"use client";

import { getAuthJwtToken } from "./auth-client";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1").replace(/\/+$/, "");

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T, S = undefined> {
  data: T[];
  pagination: Pagination;
  summary?: S;
}

interface ApiErrorBody {
  success?: false;
  message?: string;
  error?: { code?: string; details?: ApiErrorDetail[] };
}

interface ApiSuccessBody<T> {
  success: true;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
  pagination?: Pagination;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: ApiErrorDetail[];

  constructor(status: number, message: string, code = "INTERNAL_ERROR", details: ApiErrorDetail[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/* ---------- JWT cache: one token request per ~15 minutes instead of per call ---------- */

let cachedToken: { token: string; expiresAt: number } | null = null;

const readExpiry = (token: string): number => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
};

const getToken = async (forceRefresh = false): Promise<string | null> => {
  if (!forceRefresh && cachedToken && cachedToken.expiresAt - 30_000 > Date.now()) {
    return cachedToken.token;
  }

  const token = await getAuthJwtToken();
  cachedToken = token ? { token, expiresAt: readExpiry(token) } : null;
  return token;
};

/** Call on sign-out so the next user never reuses the previous token. */
export const clearTokenCache = (): void => {
  cachedToken = null;
};

/* ---------- Request helpers ---------- */

const parseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
};

const buildHeaders = (init?: RequestInit): Headers => {
  const headers = new Headers(init?.headers);
  // Let the browser set the multipart boundary for FormData uploads.
  if (!headers.has("Content-Type") && !(init?.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  return headers;
};

const send = async <T>(path: string, headers: Headers, init?: RequestInit): Promise<ApiSuccessBody<T>> => {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers, cache: "no-store" });
  } catch {
    throw new ApiError(503, "The EcoCycle API could not be reached. Please try again.", "SERVICE_UNAVAILABLE");
  }

  const body = (await parseBody(response)) as ApiSuccessBody<T> | ApiErrorBody | null;

  if (!response.ok || !body || body.success !== true) {
    const errorBody = (body ?? {}) as ApiErrorBody;
    throw new ApiError(
      response.status,
      errorBody.message ?? "The request could not be completed.",
      errorBody.error?.code ?? "INTERNAL_ERROR",
      errorBody.error?.details ?? []
    );
  }

  return body;
};

const authedSend = async <T>(path: string, init?: RequestInit, forceRefresh = false): Promise<ApiSuccessBody<T>> => {
  const token = await getToken(forceRefresh);
  if (!token) {
    throw new ApiError(401, "Your session has expired. Please sign in again.", "AUTH_UNAUTHORIZED");
  }

  const headers = buildHeaders(init);
  headers.set("Authorization", `Bearer ${token}`);

  try {
    return await send<T>(path, headers, init);
  } catch (error) {
    // A cached token can expire early: refresh once and retry before giving up.
    if (error instanceof ApiError && error.status === 401 && !forceRefresh) {
      clearTokenCache();
      return authedSend<T>(path, init, true);
    }
    throw error;
  }
};

/** For endpoints open to signed-out visitors. */
export const publicApiRequest = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const body = await send<T>(path, buildHeaders(init), init);
  return body.data;
};

export const apiRequest = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const body = await authedSend<T>(path, init);
  return body.data;
};

/** For list endpoints whose response carries pagination (and sometimes `summary`). */
export const apiRequestPaginated = async <T, S = undefined>(path: string): Promise<Paginated<T, S>> => {
  const body = await authedSend<T[]>(path);
  const pagination = body.pagination ?? (body.meta as Partial<Pagination> | undefined);
  const summary = (body.meta as { summary?: S } | undefined)?.summary;

  if (
    !pagination ||
    typeof pagination.page !== "number" ||
    typeof pagination.limit !== "number" ||
    typeof pagination.total !== "number" ||
    typeof pagination.totalPages !== "number"
  ) {
    throw new ApiError(502, "The API response did not include pagination metadata.", "INVALID_RESPONSE");
  }

  return {
    data: body.data,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: pagination.total,
      totalPages: pagination.totalPages,
    },
    summary,
  };
};

export const apiErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) return error.details[0]?.message ?? error.message;
  return "Something went wrong. Please try again.";
};

export type UploadPurpose = "category" | "waste" | "proof" | "profile";

/** Uploads one image through the API (type and size are validated on both sides). */
export const uploadImage = (file: File, purpose: UploadPurpose) => {
  const body = new FormData();
  body.append("file", file);
  return apiRequest<{ url: string; publicId: string }>(`/uploads/image?purpose=${purpose}`, { method: "POST", body });
};
