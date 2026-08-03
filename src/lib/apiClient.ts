import { API_BASE_URL, TOKEN_STORAGE_KEY, USE_MOCK_API } from './config';
import { handleMockRequest } from '../services/mockServer';

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  auth?: boolean;
}

export class ApiError extends Error {
  statusCode: number;
  fieldErrors?: Record<string, string>;

  constructor(statusCode: number, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
  }
}

export function getToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);else
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {

    /* storage unavailable */}
}

export const UNAUTHORIZED_EVENT = 'dealport:unauthorized';

function buildQuery(query?: RequestOptions['query']): string {
  if (!query) return '';
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    params.set(key, String(value));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

/**
 * Typed request helper. Automatically attaches the Bearer token, normalises
 * errors into `ApiError` and broadcasts a 401 so the auth layer can sign out.
 */
export async function request<T>(
method: HttpMethod,
path: string,
options: RequestOptions = {})
: Promise<T> {
  const { body, query, auth = true } = options;
  const token = auth ? getToken() : null;
  const search = buildQuery(query);

  let status: number;
  let payload: unknown;

  if (USE_MOCK_API) {
    const result = await handleMockRequest({ method, path, query, body, token });
    status = result.status;
    payload = result.data;
  } else {
    const response = await fetch(`${API_BASE_URL}${path}${search}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    status = response.status;
    payload = response.status === 204 ? null : await response.json().catch(() => null);
  }

  if (status >= 200 && status < 300) return payload as T;

  const shape = (payload ?? {}) as {message?: string | string[];errors?: Record<string, string>;};
  const message = Array.isArray(shape.message) ?
  shape.message.join(', ') :
  shape.message || 'Something went wrong. Please try again.';

  if (status === 401) {
    setToken(null);
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  }

  throw new ApiError(status, message, shape.errors);
}

export const api = {
  get: <T,>(path: string, options?: RequestOptions) => request<T>('GET', path, options),
  post: <T,>(path: string, body?: unknown, options?: RequestOptions) =>
  request<T>('POST', path, { ...options, body }),
  patch: <T,>(path: string, body?: unknown, options?: RequestOptions) =>
  request<T>('PATCH', path, { ...options, body }),
  delete: <T,>(path: string, options?: RequestOptions) => request<T>('DELETE', path, options)
};