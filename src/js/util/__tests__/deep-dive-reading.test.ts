import { clearShabadReadingCache, loadShabadReading } from '../deep-dive-reading';

jest.mock('@sttm/banidb', () => ({
  buildApiUrl: ({ id }: { id: number }) => `https://api.banidb.test/v2/shabads/${id}`,
}));

const shabadResponse = {
  ok: true,
  json: async () => ({
    verses: [
      { verseId: 1, verse: { unicode: 'ਇਕ' } },
      { verseId: 2, verse: { unicode: 'ਦੋ' } },
    ],
  }),
};
const feedResponse = {
  ok: true,
  json: async () => ({
    verses: {
      1: [{ type: 'pss', translation_text: 'One.' }],
      2: [{ type: 'pss_simple', translation_text: 'Short two.' }],
    },
  }),
};

describe('loadShabadReading', () => {
  beforeEach(() => clearShabadReadingCache());

  it('reads the Shabad from banidb in order and pairs each line with its pss translation', async () => {
    (global as any).fetch = jest.fn().mockResolvedValueOnce(shabadResponse).mockResolvedValueOnce(feedResponse);
    await expect(loadShabadReading(10)).resolves.toEqual([
      { verseId: 1, gurmukhi: 'ਇਕ', text: 'One.' },
      { verseId: 2, gurmukhi: 'ਦੋ', text: '' },
    ]);
    const [[shabadUrl], [feedUrl, feedInit]] = (global as any).fetch.mock.calls;
    expect(shabadUrl).toBe('https://api.banidb.test/v2/shabads/10');
    expect(feedUrl).toBe('/api/ai-translations');
    expect(JSON.parse(feedInit.body)).toEqual({ verse_id: [1, 2], bani_type: 'shabad' });
  });

  it('serves a Shabad read once from cache', async () => {
    (global as any).fetch = jest.fn().mockResolvedValueOnce(shabadResponse).mockResolvedValueOnce(feedResponse);
    await loadShabadReading(10);
    await loadShabadReading(10);
    expect((global as any).fetch).toHaveBeenCalledTimes(2);
  });

  it('still reads without the translation feed', async () => {
    (global as any).fetch = jest.fn().mockResolvedValueOnce(shabadResponse).mockRejectedValueOnce(new Error('down'));
    const lines = await loadShabadReading(10);
    expect(lines.map((line) => line.text)).toEqual(['', '']);
  });

  it('fails when banidb has no such Shabad, and forgets it so a retry can succeed', async () => {
    (global as any).fetch = jest.fn().mockResolvedValueOnce({ ok: false, status: 404 });
    await expect(loadShabadReading(99)).rejects.toThrow('shabad 99 request failed: 404');
    (global as any).fetch = jest.fn().mockResolvedValueOnce(shabadResponse).mockResolvedValueOnce(feedResponse);
    await expect(loadShabadReading(99)).resolves.toHaveLength(2);
  });
});
