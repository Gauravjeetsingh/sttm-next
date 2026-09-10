import { renderHook, act, waitFor } from '@testing-library/react';

const mockAskTurn = jest.fn();
const mockFetchExplanation = jest.fn();

jest.mock('@/util/khalis-ai-api', () => ({
  askTurn: (...args: unknown[]) => mockAskTurn(...args),
  regenerateTurn: jest.fn(),
  resetKhalisAiSession: jest.fn(),
  KhalisAiQuotaError: class KhalisAiQuotaError extends Error {},
}));
jest.mock('@/util/khalis-ai-ids', () => ({
  banidbVerseIdFromEvidenceId: jest.fn(),
  toBanidbShabadId: (id: string) => id,
  toKhalisShabadId: (id: string) => id,
}));
jest.mock('@/util/explain-api', () => ({
  fetchShabadExplanation: (...args: unknown[]) => mockFetchExplanation(...args),
}));

import { useKhalisAiConversation } from '../use-khalis-ai-turn';

const EXPLANATION = {
  summary: 'A summary.',
  verses: [{ gurmukhi: 'ਸਤਿਗੁਰ', explanation: 'Line meaning.' }],
  key_takeaways: ['One'],
  daily_routine: ['Two'],
};

const VERSES = [{ gurmukhi: 'ਸਤਿਗੁਰ', puu_ss: 'ਅਰਥ', translation: 'English' }];

describe('useKhalisAiConversation — /explain turns', () => {
  beforeEach(() => {
    mockAskTurn.mockClear();
    mockFetchExplanation.mockReset().mockResolvedValue(EXPLANATION);
    // Settled turns are persisted, and the hook rehydrates them on mount — so
    // without this each test would start with the previous test's thread.
    window.localStorage.clear();
  });

  it('posts the slash command as the user message', async () => {
    const { result } = renderHook(() => useKhalisAiConversation());
    act(() => result.current.explain(189, VERSES));
    await waitFor(() => expect(result.current.turns[0].status).toBe('answered'));
    expect(result.current.turns[0].question).toBe('/explain 189');
  });

  it('answers from the explain endpoint, never the chat backend', async () => {
    const { result } = renderHook(() => useKhalisAiConversation());
    act(() => result.current.explain(189, VERSES));
    await waitFor(() => expect(result.current.turns[0].status).toBe('answered'));
    expect(mockFetchExplanation).toHaveBeenCalledWith(189, VERSES, expect.anything());
    expect(mockAskTurn).not.toHaveBeenCalled();
  });

  it('carries the explanation on the turn for the chat to render', async () => {
    const { result } = renderHook(() => useKhalisAiConversation());
    act(() => result.current.explain(189, VERSES));
    await waitFor(() => expect(result.current.turns[0].explanation).toEqual(EXPLANATION));
  });

  it('appends to an existing thread rather than replacing it', async () => {
    const { result } = renderHook(() => useKhalisAiConversation());
    act(() => result.current.ask('What is seva?'));
    act(() => result.current.explain(189, VERSES));
    await waitFor(() => expect(result.current.turns).toHaveLength(2));
    expect(result.current.turns[0].question).toBe('What is seva?');
    expect(result.current.turns[1].question).toBe('/explain 189');
  });

  it('surfaces a failure as an error turn carrying the reason', async () => {
    mockFetchExplanation.mockRejectedValue(new Error('The request is invalid (400)'));
    const { result } = renderHook(() => useKhalisAiConversation());
    act(() => result.current.explain(189, VERSES));
    await waitFor(() => expect(result.current.turns[0].status).toBe('error'));
    expect(result.current.turns[0].message).toBe('The request is invalid (400)');
  });
});
