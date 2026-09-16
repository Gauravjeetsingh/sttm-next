import { loadGurmukhi } from '../deep-dive-gurmukhi';

jest.mock('@sttm/banidb', () => ({
  buildApiUrl: ({ id }: { id: number }) => `https://api.banidb.test/v2/shabads/${id}`,
}));

const shabad = (verses: { verseId: number; unicode?: string }[]) => ({
  ok: true,
  json: async () => ({
    verses: verses.map(({ verseId, unicode }) => ({ verseId, verse: { unicode, gurmukhi: 'ascii' } })),
  }),
});

describe('loadGurmukhi', () => {
  it('fetches each Shabad once and keys the unicode Gurmukhi by verse id', async () => {
    (global as any).fetch = jest
      .fn()
      .mockResolvedValueOnce(shabad([{ verseId: 1, unicode: 'ਇਕ' }, { verseId: 2, unicode: 'ਦੋ' }]))
      .mockResolvedValueOnce(shabad([{ verseId: 3, unicode: 'ਤਿੰਨ' }]));
    const gurmukhi = await loadGurmukhi([10, 20, 10]);
    expect((global as any).fetch).toHaveBeenCalledTimes(2);
    expect((global as any).fetch.mock.calls.map(([url]: [string]) => url)).toEqual([
      'https://api.banidb.test/v2/shabads/10',
      'https://api.banidb.test/v2/shabads/20',
    ]);
    expect([...gurmukhi.entries()]).toEqual([
      [1, 'ਇਕ'],
      [2, 'ਦੋ'],
      [3, 'ਤਿੰਨ'],
    ]);
  });

  it('keeps going when one Shabad fails to load', async () => {
    (global as any).fetch = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 404 })
      .mockResolvedValueOnce(shabad([{ verseId: 3, unicode: 'ਤਿੰਨ' }]));
    const gurmukhi = await loadGurmukhi([10, 20]);
    expect(gurmukhi.get(3)).toBe('ਤਿੰਨ');
    expect(gurmukhi.size).toBe(1);
  });

  it('skips verses without unicode text', async () => {
    (global as any).fetch = jest.fn().mockResolvedValueOnce(shabad([{ verseId: 1 }, { verseId: 2, unicode: 'ਦੋ' }]));
    const gurmukhi = await loadGurmukhi([10]);
    expect([...gurmukhi.keys()]).toEqual([2]);
  });

  it('still propagates an abort', async () => {
    const abort = Object.assign(new Error('aborted'), { name: 'AbortError' });
    (global as any).fetch = jest.fn().mockRejectedValue(abort);
    await expect(loadGurmukhi([10])).rejects.toBe(abort);
  });
});
