import type { ErrorCode, FieldErrorDetail, PlanLimitDetails } from './types';

/** Client-side failures that never reached a valid API response. */
export type ClientErrorCode = 'NETWORK_ERROR' | 'TIMEOUT' | 'UNEXPECTED_RESPONSE';

/**
 * An error from the HomeMate API (contract error envelope) or from the transport. Messages are safe to show;
 * they never contain tokens or request bodies. Show `traceId` in support-facing error states.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ErrorCode | ClientErrorCode;
  readonly traceId?: string;
  readonly details: FieldErrorDetail[];
  readonly planLimit?: PlanLimitDetails;

  constructor(args: {
    status: number;
    code: ErrorCode | ClientErrorCode;
    message: string;
    traceId?: string;
    details?: FieldErrorDetail[];
    planLimit?: PlanLimitDetails;
  }) {
    super(args.message);
    this.name = 'ApiError';
    this.status = args.status;
    this.code = args.code;
    this.traceId = args.traceId;
    this.details = args.details ?? [];
    this.planLimit = args.planLimit;
  }

  /** Client errors (4xx) are not retried: the same request would fail again. */
  get retryable(): boolean {
    return this.status === 0 || this.status === 429 || this.status >= 500;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
