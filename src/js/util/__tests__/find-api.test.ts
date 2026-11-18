import { findShabads, toFoundShabads } from '../find-api';

describe('toFoundShabads', () => {
  it('keeps results with a usable id, as strings', () => {
    expect(
      toFoundShabads({
        results: [
          { shabadId: 906, verseId: 11825, foundBy: { tool: 'search_gurbani' } },
          { shabadId: 10267, verseId: null },
          { shabadId: 'x', verseId: 1 },
          { shabadId: -1, verseId: 1 },
          null,
        ],
      }),
    ).toEqual([
      { shabadId: '906', verseId: '11825' },
      { shabadId: '10267', verseId: null },
    ]);
  });

  it('treats a body without results as none', () => {
    expect(toFoundShabads(null)).toEqual([]);
    expect(toFoundShabads({})).toEqual([]);
  });
});

describe('findShabads', () => {
  const originalFetch = global.fetch;
  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('posts the description to the find endpoint through the proxy', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ results: [{ shabadId: 906, verseId: 11825 }] }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    await expect(findShabads('tu thakur')).resolves.toEqual([
      { shabadId: '906', verseId: '11825' },
    ]);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/khalis-ai/find',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ query: 'tu thakur' }) }),
    );
  });

  it("throws the backend's problem title on failure", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ title: 'The find service is unavailable' }),
    }) as unknown as typeof fetch;

    await expect(findShabads('tu thakur')).rejects.toThrow('The find service is unavailable (503)');
  });
});
