import {
  fetchShabadExplanation,
  ShabadNotFoundError,
  submitExplainSuggestion,
  fetchExplainSuggestion,
} from '../explain-api';
import { EXPLANATION } from '../test-fixtures/explain';

describe('fetchShabadExplanation', () => {
  const body = EXPLANATION;

  beforeEach(() => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => body,
    });
  });

  it('posts only the shabadId to the proxied explain endpoint', async () => {
    await fetchShabadExplanation(123);
    const [url, init] = (global as any).fetch.mock.calls[0];
    // The proxy already prefixes /api/khalis-ai/v1/, so the path is bare 'explain'.
    expect(url).toBe('/api/khalis-ai/explain');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({ shabadId: 123 });
  });

  it('reports a 404 as a missing shabad', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) });
    await expect(fetchShabadExplanation(99999999)).rejects.toBeInstanceOf(ShabadNotFoundError);
  });

  it('does not read any other failure as not found', async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({ ok: false, status: 503, json: async () => ({}) });
    await expect(fetchShabadExplanation(23)).rejects.not.toBeInstanceOf(ShabadNotFoundError);
  });

  it('returns the parsed explanation', async () => {
    await expect(fetchShabadExplanation(123)).resolves.toEqual(body);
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
    await expect(fetchShabadExplanation(123)).rejects.toThrow(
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
    await expect(fetchShabadExplanation(123)).rejects.toThrow('explain request failed: 500');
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
    await expect(fetchShabadExplanation(123)).resolves.toEqual({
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
