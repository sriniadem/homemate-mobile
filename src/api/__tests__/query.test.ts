import { ApiError } from '../errors';
import { createQueryClient } from '../query-client';
import { queryKeys } from '../query-keys';

describe('query client retry policy', () => {
  const retry = createQueryClient().getDefaultOptions().queries!.retry as (n: number, e: unknown) => boolean;
  const error = (status: number) => new ApiError({ status, code: 'INTERNAL_ERROR', message: 'x' });

  it('retries network and server errors up to twice', () => {
    expect(retry(0, error(0))).toBe(true);
    expect(retry(1, error(503))).toBe(true);
    expect(retry(2, error(503))).toBe(false);
    expect(retry(0, error(429))).toBe(true);
  });

  it('never retries client errors', () => {
    for (const status of [400, 401, 403, 404, 409, 413]) {
      expect(retry(0, error(status))).toBe(false);
    }
  });
});

describe('query keys', () => {
  it('scope property data by property id so caches never mix', () => {
    expect(queryKeys.propertyResource('p1', 'appliances', { page: 0 })).toEqual(['property', 'p1', 'appliances', { page: 0 }]);
    expect(queryKeys.propertyResource('p1', 'appliances').slice(0, 2)).toEqual(queryKeys.property('p1'));
    expect(queryKeys.meResource('notifications')).toEqual(['me', 'notifications']);
  });
});
