import { ApiError } from './errors';
import type { ApiEnvelope } from './types';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  body?: unknown;
  headers?: Record<string, string>;
  /** Query parameters; undefined values are skipped. */
  query?: Record<string, string | number | boolean | undefined>;
  signal?: AbortSignal;
}

export interface ApiClientConfig {
  /** Server origin, e.g. http://localhost:8080; `/api/v1` is added here. */
  baseUrl: string;
  getAccessToken: () => string | null;
  /** Called once per 401 response, e.g. to sign out. */
  onUnauthenticated?: () => void;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface ApiClient {
  request<T>(method: HttpMethod, path: string, options?: RequestOptions): Promise<T>;
}

const API_PREFIX = '/api/v1';

/**
 * Minimal client for the HomeMate REST contract: bearer token, JSON envelope, error mapping and a timeout.
 * Paths are relative to /api/v1 and must start with '/'. Nothing here logs URLs with tokens, headers or bodies.
 */
export function createApiClient(config: ApiClientConfig): ApiClient {
  const fetchImpl = config.fetchImpl ?? fetch;
  const timeoutMs = config.timeoutMs ?? 30_000;

  return {
    async request<T>(method: HttpMethod, path: string, options: RequestOptions = {}): Promise<T> {
      if (!path.startsWith('/')) {
        throw new Error('API paths must start with /');
      }
      const headers: Record<string, string> = { Accept: 'application/json', ...options.headers };
      const token = config.getAccessToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      let body: string | undefined;
      if (options.body !== undefined) {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(options.body);
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const onCallerAbort = () => controller.abort();
      options.signal?.addEventListener('abort', onCallerAbort);

      let response: Response;
      try {
        response = await fetchImpl(buildUrl(config.baseUrl, path, options.query), {
          method,
          headers,
          body,
          signal: controller.signal,
        });
      } catch {
        if (options.signal?.aborted) {
          throw new ApiError({ status: 0, code: 'NETWORK_ERROR', message: 'The request was cancelled.' });
        }
        if (controller.signal.aborted) {
          throw new ApiError({ status: 0, code: 'TIMEOUT', message: 'The server took too long to respond.' });
        }
        throw new ApiError({
          status: 0,
          code: 'NETWORK_ERROR',
          message: 'Could not reach HomeMate. Check your connection and try again.',
        });
      } finally {
        clearTimeout(timer);
        options.signal?.removeEventListener('abort', onCallerAbort);
      }

      if (response.status === 401) {
        config.onUnauthenticated?.();
      }
      if (response.status === 204) {
        return undefined as T;
      }

      const envelope = await readEnvelope<T>(response);
      if (response.ok && envelope?.success) {
        return envelope.data as T;
      }
      if (envelope?.error) {
        throw new ApiError({
          status: response.status,
          code: envelope.error.code,
          message: envelope.error.message,
          traceId: envelope.error.traceId ?? response.headers.get('X-Trace-Id') ?? undefined,
          details: envelope.error.details,
          planLimit: envelope.error.planLimit,
        });
      }
      throw new ApiError({
        status: response.status,
        code: 'UNEXPECTED_RESPONSE',
        message: 'HomeMate returned an unexpected response.',
        traceId: response.headers.get('X-Trace-Id') ?? undefined,
      });
    },
  };
}

function buildUrl(baseUrl: string, path: string, query?: RequestOptions['query']): string {
  const url = `${baseUrl.replace(/\/+$/, '')}${API_PREFIX}${path}`;
  if (!query) {
    return url;
  }
  const params = Object.entries(query)
    .filter((entry): entry is [string, string | number | boolean] => entry[1] !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return params.length ? `${url}?${params.join('&')}` : url;
}

async function readEnvelope<T>(response: Response): Promise<ApiEnvelope<T> | null> {
  const contentType = response.headers.get('Content-Type') ?? '';
  if (!contentType.includes('json')) {
    return null;
  }
  try {
    const parsed: unknown = await response.json();
    return isEnvelope<T>(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function isEnvelope<T>(value: unknown): value is ApiEnvelope<T> {
  return typeof value === 'object' && value !== null && typeof (value as { success?: unknown }).success === 'boolean';
}
