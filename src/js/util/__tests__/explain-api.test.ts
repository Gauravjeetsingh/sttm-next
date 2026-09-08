import { toExplainVerses, fetchShabadExplanation } from '../explain-api';
import type { Verse } from '@/components/ShabadReview/interfaces';

const verse = (over: any = {}): Verse =>
  ({
    verseId: 1,
    shabadId: 10,
    verse: { unicode: 'ਸਤਿਗੁਰ', gurmukhi: 'sqigur' },
    translation: {
      pu: { ss: { unicode: 'ਪੰਜਾਬੀ ਅਰਥ', gurmukhi: 'pMjwbI arQ' } },
      // ai.ss is the FULL translation; ai.pss is pad arth, pssSimple the short one.
      ai: { ss: 'Full Prof Sahib Singh English', pss: 'word - meaning,', pssSimple: 'Short version' },
    },
    ...over,
  }) as Verse;

describe('toExplainVerses', () => {
  it('maps a verse to the endpoint payload shape', () => {
    expect(toExplainVerses([verse()])).toEqual([
      {
        gurmukhi: 'ਸਤਿਗੁਰ',
        puu_ss: 'ਪੰਜਾਬੀ ਅਰਥ',
        translation: 'Full Prof Sahib Singh English',
      },
    ]);
  });

  it('sends unicode Gurmukhi, not the legacy ASCII form the fonts need', () => {
    const [mapped] = toExplainVerses([verse()]);
    expect(mapped.gurmukhi).toBe('ਸਤਿਗੁਰ');
    expect(mapped.puu_ss).toBe('ਪੰਜਾਬੀ ਅਰਥ');
  });

  it('takes ai.ss (the full translation), not ai.pss (pad arth) or pssSimple', () => {
    const [mapped] = toExplainVerses([verse()]);
    expect(mapped.translation).toBe('Full Prof Sahib Singh English');
  });

  it('falls back to empty strings for missing meanings', () => {
    const [mapped] = toExplainVerses([
      verse({ translation: { pu: { ss: { unicode: 'ਅਰਥ' } } } }),
    ]);
    expect(mapped).toEqual({ gurmukhi: 'ਸਤਿਗੁਰ', puu_ss: 'ਅਰਥ', translation: '' });
  });

  it('drops verses with no meaning at all — nothing for the model to explain', () => {
    expect(toExplainVerses([verse({ translation: {} })])).toEqual([]);
  });
});

describe('fetchShabadExplanation', () => {
  const body = {
    summary: 'A summary.',
    verses: [{ gurmukhi: 'ਸਤਿਗੁਰ', explanation: 'An explanation.' }],
    key_takeaways: ['One'],
    daily_routine: ['Two'],
  };

  beforeEach(() => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => body,
    });
  });

  it('posts shabadId and verses to the proxied explain endpoint', async () => {
    await fetchShabadExplanation(123, [
      { gurmukhi: 'ਸਤਿਗੁਰ', puu_ss: 'ਅਰਥ', translation: 'English' },
    ]);
    const [url, init] = (global as any).fetch.mock.calls[0];
    // The proxy already prefixes /api/khalis-ai/v1/, so the path is bare 'explain'.
    expect(url).toBe('/api/khalis-ai/explain');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({
      shabadId: 123,
      verses: [{ gurmukhi: 'ਸਤਿਗੁਰ', puu_ss: 'ਅਰਥ', translation: 'English' }],
    });
  });

  it('returns the parsed explanation', async () => {
    await expect(fetchShabadExplanation(123, [])).resolves.toEqual(body);
  });

  it('surfaces the backend problem+json wording, not a bare status code', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        code: 'INVALID_REQUEST',
        title: 'The Shabad explanation request is invalid',
      }),
    });
    await expect(fetchShabadExplanation(123, [])).rejects.toThrow(
      'The Shabad explanation request is invalid (400)',
    );
  });

  it('falls back to the status when the body carries no problem details', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error('not json');
      },
    });
    await expect(fetchShabadExplanation(123, [])).rejects.toThrow('explain request failed: 500');
  });

  it('normalises a malformed body instead of handing the page a crash', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ summary: 42, verses: 'nope', key_takeaways: [1, 'ok'] }),
    });
    await expect(fetchShabadExplanation(123, [])).resolves.toEqual({
      summary: '',
      verses: [],
      key_takeaways: ['ok'],
      daily_routine: [],
    });
  });
});

