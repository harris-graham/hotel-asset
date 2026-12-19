import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, ApiRequestError, login } from './api-client';

const json = (status: number, body?: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status });

const session = { accessToken: 'token-1', user: { id: 1, username: 'admin', role: 'admin' } };

describe('api-client', () => {
  afterEach(() => vi.restoreAllMocks());

  it('maps error responses to ApiRequestError', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      json(409, { code: 'INSUFFICIENT_STOCK', message: 'Not enough' }),
    );
    await expect(api.get('/anything')).rejects.toMatchObject({
      status: 409,
      code: 'INSUFFICIENT_STOCK',
      message: 'Not enough',
    });
  });

  it('refreshes the token once on 401 and retries the request', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(json(200, session)) // login
      .mockResolvedValueOnce(json(401, { code: 'UNAUTHORIZED', message: 'expired' })) // first try
      .mockResolvedValueOnce(json(200, { ...session, accessToken: 'token-2' })) // refresh
      .mockResolvedValueOnce(json(200, [{ id: 1 }])); // retry

    await login('admin', 'password');
    await expect(api.get('/entities')).resolves.toEqual([{ id: 1 }]);

    const retryHeaders = fetchMock.mock.calls[3]?.[1]?.headers as Record<string, string>;
    expect(retryHeaders.Authorization).toBe('Bearer token-2');
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('returns undefined for 204 responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(json(204));
    await expect(api.delete('/entities/1')).resolves.toBeUndefined();
  });

  it('exposes the error class for instanceof checks', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(json(400, { code: 'X', message: 'bad' }));
    await expect(api.post('/x', {})).rejects.toBeInstanceOf(ApiRequestError);
  });
});
