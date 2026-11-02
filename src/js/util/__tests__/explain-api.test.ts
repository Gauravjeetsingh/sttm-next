import {
  toExplainVerses,
  fetchShabadExplanation,
  loadExplainVerses,
  ShabadNotFoundError,
  submitExplainSuggestion,
  fetchExplainSuggestion,
} from '../explain-api';
import { EXPLANATION } from '../test-fixtures/explain';

jest.mock('@sttm/banidb', () => ({
  buildApiUrl: ({ id }: { id: number }) => `https://api.banidb.test/v2/shabads/${id}`,
}));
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
  const body = EXPLANATION;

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
      json: async () => ({
        teaching: 42,
        progression: 'nope',
        passages: [{ gurmukhi: 'not-a-list', explanation: 'kept' }, null, { gurmukhi: [1, 'ਸਤਿਗੁਰ'] }],
        key_terms: [{ term: 'Naam' }, { term: 'Hukam', meaning: 'Will' }],
        living_this_teaching: [{ kind: 'shout', text: 'dropped' }, { kind: 'notice', text: 'kept' }],
        other_interpretations: [
          { source: 'Someone', url: 'javascript:alert(1)', kind: 'odd', other_reading: 'reads it so' },
          { source: '', other_reading: 'no source, dropped' },
        ],
        one_thought: ['not', 'a', 'string'],
      }),
    });
    await expect(fetchShabadExplanation(123, [])).resolves.toEqual({
      teaching: '',
      progression: [],
      passages: [
        { gurmukhi: [], explanation: 'kept' },
        { gurmukhi: ['ਸਤਿਗੁਰ'], explanation: '' },
      ],
      key_terms: [{ term: 'Hukam', meaning: 'Will' }],
      living_this_teaching: [{ kind: 'notice', text: 'kept' }],
      other_interpretations: [
        {
          source: 'Someone',
          // Not http(s), so never rendered as a link.
          url: '',
          verse: '',
          kind: 'substantive',
          sahib_singh_reading: '',
          other_reading: 'reads it so',
          difference: '',
          effect_on_meaning: '',
        },
      ],
      one_thought: '',
    });
  });
});

describe('loadExplainVerses', () => {
  const shabad = {
    shabadInfo: { shabadId: 23 },
    verses: [
      {
        verseId: 101,
        shabadId: 23,
        verse: { unicode: 'ਸਤਿਗੁਰ' },
        translation: { pu: { ss: { unicode: 'ਅਰਥ' } } },
      },
      {
        verseId: 102,
        shabadId: 23,
        verse: { unicode: 'ਨਾਨਕ' },
        translation: { pu: { ss: { unicode: 'ਅਰਥ ੨' } } },
      },
    ],
  };

  const respond = (shabadRes: Partial<Response>, aiRes: Partial<Response> | null) => {
    (global as any).fetch = jest.fn((url: string) =>
      Promise.resolve(
        String(url).includes('/api/ai-translations') ? aiRes ?? { ok: false } : shabadRes,
      ),
    );
  };

  it('fetches the shabad by id and merges the English translation in', async () => {
    respond(
      { ok: true, status: 200, json: async () => shabad },
      {
        ok: true,
        json: async () => ({
          verses: {
            101: [{ type: 'pss', translation_text: 'English one' }],
            102: [
              { type: 'pss_simple', translation_text: 'short' },
              { type: 'pss', translation_text: 'English two' },
            ],
          },
        }),
      },
    );
    await expect(loadExplainVerses(23)).resolves.toEqual([
      { gurmukhi: 'ਸਤਿਗੁਰ', puu_ss: 'ਅਰਥ', translation: 'English one' },
      { gurmukhi: 'ਨਾਨਕ', puu_ss: 'ਅਰਥ ੨', translation: 'English two' },
    ]);
    const [shabadUrl] = (global as any).fetch.mock.calls[0];
    expect(shabadUrl).toBe('https://api.banidb.test/v2/shabads/23');
    const [, aiInit] = (global as any).fetch.mock.calls[1];
    expect(JSON.parse(aiInit.body)).toEqual({ verse_id: [101, 102], bani_type: 'shabad' });
  });

  it('still explains from the teeka when the translation feed is down', async () => {
    respond({ ok: true, status: 200, json: async () => shabad }, { ok: false });
    const verses = await loadExplainVerses(23);
    expect(verses.map((v) => v.translation)).toEqual(['', '']);
    expect(verses.map((v) => v.puu_ss)).toEqual(['ਅਰਥ', 'ਅਰਥ ੨']);
  });

  it('reports a missing shabad as not found', async () => {
    respond({ ok: false, status: 404, json: async () => ({ error: true }) }, null);
    await expect(loadExplainVerses(99999999)).rejects.toBeInstanceOf(ShabadNotFoundError);
    // A shabad with no verses is as good as missing.
    respond({ ok: true, status: 200, json: async () => ({ verses: [] }) }, null);
    await expect(loadExplainVerses(23)).rejects.toBeInstanceOf(ShabadNotFoundError);
  });

  it('does not read any other failure as not found', async () => {
    respond({ ok: false, status: 503, json: async () => ({}) }, null);
    await expect(loadExplainVerses(23)).rejects.not.toBeInstanceOf(ShabadNotFoundError);
  });
});

describe('submitExplainSuggestion', () => {
  const suggestion = {
    original: EXPLANATION,
    suggested: { ...EXPLANATION, one_thought: 'A better thought.' },
    note: '  Why it should change.  ',
    source: '  Faridkot Teeka ',
  };

  beforeEach(() => window.localStorage.setItem('__khalis_auth_token__', 'test-token'));
  afterEach(() => window.localStorage.clear());

  it('posts both explanations, the note and the source with the reader\'s token', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({ ok: true });
    await submitExplainSuggestion(189, suggestion);
    const [url, init] = (global as any).fetch.mock.calls[0];
    expect(url).toBe('/api/explain-suggestions');
    expect(init.method).toBe('POST');
    expect(init.headers.authorization).toBe('Bearer test-token');
    expect(JSON.parse(init.body)).toEqual({
      shabadId: 189,
      original: EXPLANATION,
      suggested: { ...EXPLANATION, one_thought: 'A better thought.' },
      note: 'Why it should change.',
      source: 'Faridkot Teeka',
    });
  });

  it('surfaces the Sodh error message on failure', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ status: 'error', message: 'The note is too long' }),
    });
    await expect(submitExplainSuggestion(189, suggestion)).rejects.toThrow(
      'The note is too long (400)',
    );
  });
});

describe('fetchExplainSuggestion', () => {
  beforeEach(() => window.localStorage.setItem('__khalis_auth_token__', 'test-token'));
  afterEach(() => window.localStorage.clear());

  const respond = (body: unknown, ok = true, status = 200) => {
    (global as any).fetch = jest.fn().mockResolvedValue({ ok, status, json: async () => body });
  };

  it("asks for the reader's suggestion for the shabad with their token", async () => {
    respond({ status: 'success', suggestion: null });
    await fetchExplainSuggestion(189);
    const [url, init] = (global as any).fetch.mock.calls[0];
    expect(url).toBe('/api/explain-suggestions/189');
    expect(init.headers.authorization).toBe('Bearer test-token');
  });

  it('returns the saved suggestion, shaped like a served explanation', async () => {
    const suggested = { ...EXPLANATION, one_thought: 'A better thought.' };
    respond({
      status: 'success',
      suggestion: {
        id: 42,
        shabadId: 189,
        original: EXPLANATION,
        suggested,
        note: 'Why.',
        source: null,
        createdAt: '2026-11-02T18:04:00Z',
        updatedAt: '2026-11-02T18:04:00Z',
      },
    });
    await expect(fetchExplainSuggestion(189)).resolves.toEqual({
      original: EXPLANATION,
      suggested,
      note: 'Why.',
      source: '',
    });
  });

  it('returns null when the reader has none', async () => {
    respond({ status: 'success', suggestion: null });
    await expect(fetchExplainSuggestion(189)).resolves.toBeNull();
  });

  it('surfaces the Sodh error message on failure', async () => {
    respond({ status: 'error', message: 'Please sign in' }, false, 401);
    await expect(fetchExplainSuggestion(189)).rejects.toThrow('Please sign in (401)');
  });
});
