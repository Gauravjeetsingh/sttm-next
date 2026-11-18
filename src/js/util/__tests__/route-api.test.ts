import { routeMessage, toMessageRoute } from '../route-api';

describe('toMessageRoute', () => {
  it('reads a confident find with its query', () => {
    expect(toMessageRoute({ route: 'find', confidence: 0.9, findQuery: ' ttpp ' })).toEqual({
      route: 'find',
      query: 'ttpp',
    });
  });

  it('treats a doubtful find as a question', () => {
    expect(toMessageRoute({ route: 'find', confidence: 0.5, findQuery: 'ttpp' })).toEqual({ route: 'ask' });
  });

  it('treats ask, a missing query and junk as a question', () => {
    expect(toMessageRoute({ route: 'ask', confidence: 1, findQuery: null })).toEqual({ route: 'ask' });
    expect(toMessageRoute({ route: 'find', confidence: 1, findQuery: '  ' })).toEqual({ route: 'ask' });
    expect(toMessageRoute(null)).toEqual({ route: 'ask' });
  });
});

describe('routeMessage', () => {
  const originalFetch = global.fetch;
  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('posts the message to the same-origin proxy', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ route: 'find', confidence: 0.95, findQuery: 'so purakh niranjan' }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;
    await expect(routeMessage('so purakh niranjan')).resolves.toEqual({
      route: 'find',
      query: 'so purakh niranjan',
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/khalis-ai/route',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ message: 'so purakh niranjan' }) }),
    );
  });

  it('answers ask when the router fails or errors', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, json: async () => ({}) }) as unknown as typeof fetch;
    await expect(routeMessage('hi')).resolves.toEqual({ route: 'ask' });
    global.fetch = jest.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch;
    await expect(routeMessage('hi')).resolves.toEqual({ route: 'ask' });
  });

  it('rethrows when the reader cancelled', async () => {
    const controller = new AbortController();
    global.fetch = jest.fn().mockImplementation(() => {
      controller.abort();
      return Promise.reject(new DOMException('aborted', 'AbortError'));
    }) as unknown as typeof fetch;
    await expect(routeMessage('hi', controller.signal)).rejects.toThrow();
  });
});
