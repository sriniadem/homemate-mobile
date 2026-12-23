import { createApiClient } from '../client';
import { ApiError } from '../errors';

function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

function setup(token: string | null = 'token-123', response?: Response | Error) {
  const fetchImpl = jest.fn(async (_url: string, _init?: RequestInit) => {
    if (response instanceof Error) throw response;
    return response ?? jsonResponse(200, { success: true, data: { ok: true }, error: null, timestamp: 'now' });
  });
  const onUnauthenticated = jest.fn();
  const client = createApiClient({
    baseUrl: 'http://api.test.invalid/',
    getAccessToken: () => token,
    onUnauthenticated,
    fetchImpl: fetchImpl as unknown as typeof fetch,
  });
  return { client, fetchImpl, onUnauthenticated };
}

describe('createApiClient', () => {
  it('returns envelope data and sends the bearer token under /api/v1', async () => {
    const { client, fetchImpl } = setup();
    await expect(client.request('GET', '/properties', { query: { page: 0, size: 20, q: undefined } })).resolves.toEqual({
      ok: true,
    });
    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(url).toBe('http://api.test.invalid/api/v1/properties?page=0&size=20');
    expect((init!.headers as Record<string, string>).Authorization).toBe('Bearer token-123');
  });

  it('omits Authorization when signed out and serialises JSON bodies', async () => {
    const { client, fetchImpl } = setup(null);
    await client.request('POST', '/properties', { body: { name: 'Lake House' } });
    const init = fetchImpl.mock.calls[0]![1]!;
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
    expect(headers['Content-Type']).toBe('application/json');
    expect(init.body).toBe('{"name":"Lake House"}');
  });

  it('maps the error envelope to ApiError with code, trace id, details and plan limit', async () => {
    const { client } = setup(
      'token',
      jsonResponse(403, {
        success: false,
        data: null,
        error: {
          code: 'PLAN_LIMIT_REACHED',
          message: 'Upgrade to add more properties.',
          traceId: 'abc123',
          planLimit: { feature: 'PROPERTIES', planCode: 'FREE', limit: 1, used: 1 },
        },
        timestamp: 'now',
      }),
    );
    const error = await client.request('POST', '/properties').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 403,
      code: 'PLAN_LIMIT_REACHED',
      traceId: 'abc123',
      planLimit: { limit: 1 },
      retryable: false,
    });
  });

  it('signs out on 401', async () => {
    const { client, onUnauthenticated } = setup(
      'expired',
      jsonResponse(401, { success: false, data: null, error: { code: 'UNAUTHENTICATED', message: 'Sign in again.' }, timestamp: 'now' }),
    );
    await expect(client.request('GET', '/users/me')).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    expect(onUnauthenticated).toHaveBeenCalledTimes(1);
  });

  it('returns undefined for 204', async () => {
    const { client } = setup('t', new Response(null, { status: 204 }));
    await expect(client.request('DELETE', '/devices/1')).resolves.toBeUndefined();
  });

  it('reports non-envelope responses with the response trace id', async () => {
    const { client } = setup('t', new Response('<html>bad gateway</html>', { status: 502, headers: { 'X-Trace-Id': 'gw1' } }));
    await expect(client.request('GET', '/properties')).rejects.toMatchObject({
      status: 502,
      code: 'UNEXPECTED_RESPONSE',
      traceId: 'gw1',
      retryable: true,
    });
  });

  it('reports network failures without leaking details', async () => {
    const { client } = setup('secret-token', new TypeError('Network request failed: secret-token'));
    const error = (await client.request('GET', '/properties').catch((e: unknown) => e)) as ApiError;
    expect(error.code).toBe('NETWORK_ERROR');
    expect(error.status).toBe(0);
    expect(error.message).not.toContain('secret-token');
  });

  it('rejects relative paths', async () => {
    const { client } = setup();
    await expect(client.request('GET', 'properties')).rejects.toThrow('must start with /');
  });
});
