import { DeepDiveError, fetchDeepDive, toBanidbShabadId, toDeepDiveResult } from '../deep-dive-api';
import { DEEP_DIVE } from '../test-fixtures/deep-dive';

describe('toBanidbShabadId', () => {
  it('reads the banidb id, bare or inside a corpus shabad id', () => {
    expect(toBanidbShabadId('1393')).toBe(1393);
    expect(toBanidbShabadId('sttm:shabad:1393')).toBe(1393);
  });

  it('is null for an id in another shape', () => {
    expect(toBanidbShabadId('shabad:1393')).toBeNull();
    expect(toBanidbShabadId('12a')).toBeNull();
    expect(toBanidbShabadId('sttm:shabad:')).toBeNull();
    expect(toBanidbShabadId('sttm:shabad:0')).toBeNull();
    expect(toBanidbShabadId('')).toBeNull();
  });
});

describe('toDeepDiveResult', () => {
  it('passes a well-formed body through unchanged', () => {
    expect(toDeepDiveResult(DEEP_DIVE)).toEqual(DEEP_DIVE);
  });

  it('reads the backend body, where fallback judgements are simply absent', () => {
    const [shabad] = toDeepDiveResult({
      related: [
        {
          rank: 1,
          relation: 'related',
          closeness: 0.4,
          scoreBasis: 'normalized_rrf',
          shabadId: '4',
          matchedVerse: { verseId: 4, text: 'kept' },
        },
      ],
    }).related;
    expect(shabad).toMatchObject({ supports: null, deepens: null, wholeShabadFit: null });
  });

  it('shapes a garbled body into something the page can render', () => {
    expect(toDeepDiveResult({ analysis: 'nope', related: 'nope' })).toEqual({
      shabadId: '',
      selectedVerses: [],
      analysis: { supportQueries: [], deepenQueries: [] },
      related: [],
    });
    expect(toDeepDiveResult(null).related).toEqual([]);
  });

  it('drops selected verses with no id or text, and related Shabads without an id or a matched line', () => {
    const result = toDeepDiveResult({
      selectedVerses: [{ verseId: 1, text: 'ok' }, { text: 'no id' }, { verseId: 2 }],
      related: [
        { shabadId: '2' },
        { shabadId: '3', matchedVerse: { verseId: 3 } },
        { matchedVerse: { verseId: 3, text: 'no shabad id' } },
        { shabadId: '4', matchedVerse: { verseId: 4, text: 'kept' } },
      ],
    });
    expect(result.selectedVerses.map((verse) => verse.verseId)).toEqual([1]);
    expect(result.related.map((shabad) => shabad.shabadId)).toEqual(['4']);
  });

  it('falls back to `related` for an unknown relation and clamps the scores', () => {
    const [shabad] = toDeepDiveResult({
      related: [
        {
          shabadId: '4',
          relation: 'unrelated',
          closeness: 7,
          scoreBasis: 'bogus',
          supports: { score: -1, reason: 'why' },
          deepens: 'nope',
          wholeShabadFit: 2,
          matchedVerse: { verseId: 4, text: 'kept' },
        },
      ],
    }).related;
    expect(shabad).toMatchObject({
      relation: 'related',
      closeness: 1,
      scoreBasis: 'normalized_rrf',
      supports: { score: 0, reason: 'why' },
      deepens: null,
      wholeShabadFit: 1,
      rank: 1,
    });
  });
});

describe('fetchDeepDive', () => {
  beforeEach(() => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => DEEP_DIVE,
    });
  });

  it('posts the explore mode and the selected verse ids to the proxied deep-dive endpoint', async () => {
    await fetchDeepDive([16224, 16225]);
    const [url, init] = (global as any).fetch.mock.calls[0];
    // The proxy already prefixes /api/khalis-ai/v1/, so the path is bare 'deep-dive'.
    expect(url).toBe('/api/khalis-ai/deep-dive');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({ mode: 'explore', selectedVerseIds: [16224, 16225] });
  });

  it('returns the parsed result', async () => {
    await expect(fetchDeepDive([16224])).resolves.toEqual(DEEP_DIVE);
  });

  it('surfaces the problem code and retryability, with the backend wording', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({
        code: 'PROVIDER_UNAVAILABLE',
        title: 'The deep dive service is unavailable',
        status: 503,
        retryable: true,
      }),
    });
    const error = await fetchDeepDive([16224]).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(DeepDiveError);
    expect(error).toMatchObject({
      message: 'The deep dive service is unavailable (503)',
      status: 503,
      code: 'PROVIDER_UNAVAILABLE',
      retryable: true,
    });
  });

  it('falls back to the status code when the failure body is not json', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 502,
      json: async () => {
        throw new Error('not json');
      },
    });
    const error = await fetchDeepDive([16224]).catch((e: unknown) => e);
    expect(error).toMatchObject({
      message: 'Explore Gurbani request failed: 502',
      status: 502,
      code: null,
      retryable: false,
    });
  });
});
