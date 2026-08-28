import { apiClient } from '../api-client';

/**
 * Unit tests for the shared fetch wrapper. Focus is on request construction
 * (method/headers/body/auth) and response handling. `window.fetch` is mocked.
 */
describe('apiClient', () => {
  const okResponse = (body: unknown, status = 200) => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });

  const mockFetch = (response: unknown) => {
    const fn = jest.fn().mockResolvedValue(response);
    window.fetch = fn as unknown as typeof window.fetch;
    return fn;
  };

  const lastConfig = (fn: jest.Mock): RequestInit => fn.mock.calls[0][1];

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('defaults to GET and always sends JSON content-type', async () => {
    const fetchMock = mockFetch(okResponse({ ok: true }));
    await apiClient('/endpoint');

    expect(fetchMock).toHaveBeenCalledWith('/endpoint', expect.any(Object));
    const config = lastConfig(fetchMock);
    expect(config.method).toBe('GET');
    expect(config.body).toBeUndefined();
    expect((config.headers as Record<string, string>)['Content-Type']).toBe(
      'application/json',
    );
  });

  it('switches to POST when a body is provided', async () => {
    const fetchMock = mockFetch(okResponse({}));
    await apiClient('/endpoint', { data: JSON.stringify({ a: 1 }) });

    const config = lastConfig(fetchMock);
    expect(config.method).toBe('POST');
    expect(config.body).toBe(JSON.stringify({ a: 1 }));
  });

  it('honours an explicit method over the data-based default', async () => {
    const fetchMock = mockFetch(okResponse({}));
    await apiClient('/endpoint', { data: JSON.stringify({ a: 1 }), method: 'PUT' });

    expect(lastConfig(fetchMock).method).toBe('PUT');
  });

  it('adds a Bearer Authorization header only when a token is present', async () => {
    const withToken = mockFetch(okResponse({}));
    await apiClient('/endpoint', { token: 'abc123' });
    expect(
      (lastConfig(withToken).headers as Record<string, string>).Authorization,
    ).toBe('Bearer abc123');

    const withoutToken = mockFetch(okResponse({}));
    await apiClient('/endpoint');
    expect(
      (lastConfig(withoutToken).headers as Record<string, string>).Authorization,
    ).toBeUndefined();
  });

  it('returns the parsed JSON body on a successful response', async () => {
    mockFetch(okResponse({ shabadId: 42 }));
    await expect(apiClient('/endpoint')).resolves.toEqual({ shabadId: 42 });
  });

  it('swallows a 401 into undefined (documents the current catch-all behaviour)', async () => {
    // NOTE: the trailing `.catch` in apiClient logs and returns undefined, so
    // the 401 rejection never reaches callers. This test pins that (buggy)
    // behaviour; if the swallow is removed, update this expectation to reject.
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    mockFetch(okResponse(null, 401));
    await expect(apiClient('/endpoint')).resolves.toBeUndefined();
  });

  it('swallows a non-ok error body into undefined', async () => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    mockFetch(okResponse({ message: 'bad request' }, 400));
    await expect(apiClient('/endpoint')).resolves.toBeUndefined();
  });
});
