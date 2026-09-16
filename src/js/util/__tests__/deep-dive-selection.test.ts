import { loadSelectedLines } from '../deep-dive-selection';

describe('loadSelectedLines', () => {
  it('asks the translations feed for every selected verse and keeps the pss line, in order', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        verses: {
          16224: [
            { type: 'pss_simple', translation_text: 'Short.' },
            { type: 'pss', translation_text: 'The full line.' },
          ],
          16223: [{ type: 'pss', translation_text: 'The central line.' }],
        },
      }),
    });
    await expect(loadSelectedLines([16224, 16223])).resolves.toEqual([
      { verseId: 16224, text: 'The full line.' },
      { verseId: 16223, text: 'The central line.' },
    ]);
    const [url, init] = (global as any).fetch.mock.calls[0];
    expect(url).toBe('/api/ai-translations');
    expect(JSON.parse(init.body)).toEqual({ verse_id: [16224, 16223], bani_type: 'shabad' });
  });

  it('keeps a verse the feed has no line for, by id alone', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ verses: { 16224: [{ type: 'pss_simple', translation_text: 'Short.' }] } }),
    });
    await expect(loadSelectedLines([16224])).resolves.toEqual([{ verseId: 16224, text: '' }]);
  });

  it('yields the ids alone when the feed fails', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });
    await expect(loadSelectedLines([16224])).resolves.toEqual([{ verseId: 16224, text: '' }]);
    (global as any).fetch = jest.fn().mockRejectedValue(new Error('Failed to fetch'));
    await expect(loadSelectedLines([16224])).resolves.toEqual([{ verseId: 16224, text: '' }]);
  });

  it('still propagates an abort', async () => {
    const abort = Object.assign(new Error('aborted'), { name: 'AbortError' });
    (global as any).fetch = jest.fn().mockRejectedValue(abort);
    await expect(loadSelectedLines([16224])).rejects.toBe(abort);
  });
});
