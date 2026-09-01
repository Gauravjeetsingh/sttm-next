import { renderHook, act } from '@testing-library/react';

const mockAskTurn = jest.fn();
const mockResetKhalisAiSession = jest.fn();

jest.mock('@/util/khalis-ai-api', () => ({
  askTurn: (...args: unknown[]) => mockAskTurn(...args),
  regenerateTurn: jest.fn(),
  resetKhalisAiSession: () => mockResetKhalisAiSession(),
  KhalisAiQuotaError: class KhalisAiQuotaError extends Error {},
}));

jest.mock('@/util/khalis-ai-ids', () => ({
  banidbVerseIdFromEvidenceId: jest.fn(),
  toBanidbShabadId: (id: string) => id,
  toKhalisShabadId: (id: string) => id,
}));

jest.mock('../use-legacy-khalis-ai-turn', () => ({
  runLegacyKhalisAiTurn: jest.fn(),
  runLegacyKhalisAiRegeneration: jest.fn(),
}));

import { useKhalisAiConversation } from '../use-khalis-ai-turn';

// The daily question limit (5/day logged in, 1/day anonymous) is enforced
// server-side (see khalis-ai-quota). The client sends every turn to the backend
// regardless of login state and renders the 'rate_limited' notice if the server
// rejects it — there is no client-side free-question gate anymore.
describe('useKhalisAiConversation — turn dispatch', () => {
  beforeEach(() => {
    mockAskTurn.mockClear();
    mockResetKhalisAiSession.mockClear();
    window.localStorage.clear();
  });

  it('start(): logged out — sends the turn to the backend', () => {
    const { result } = renderHook(() => useKhalisAiConversation(false));

    act(() => {
      result.current.start('what is peace?');
    });

    expect(result.current.turns).toHaveLength(1);
    expect(result.current.turns[0]).toMatchObject({
      question: 'what is peace?',
      status: 'loading',
    });
    expect(mockAskTurn).toHaveBeenCalledTimes(1);
  });

  it('start(): logged in — sends the turn to the backend', () => {
    const { result } = renderHook(() => useKhalisAiConversation(true));

    act(() => {
      result.current.start('what is peace?');
    });

    expect(result.current.turns[0].status).toBe('loading');
    expect(mockAskTurn).toHaveBeenCalledTimes(1);
  });

  it('ask(): logged out — sends every follow-up to the backend (no client gate)', () => {
    const { result } = renderHook(() => useKhalisAiConversation(false));

    act(() => {
      result.current.ask('what is peace?');
    });
    act(() => {
      result.current.ask('and what about suffering?');
    });

    expect(result.current.turns).toHaveLength(2);
    expect(result.current.turns[0].status).toBe('loading');
    expect(result.current.turns[1].status).toBe('loading');
    expect(mockAskTurn).toHaveBeenCalledTimes(2);
  });

  it('does not write a client-side free-question flag', () => {
    const { result } = renderHook(() => useKhalisAiConversation(false));

    act(() => {
      result.current.start('what is peace?');
    });

    expect(
      window.localStorage.getItem('khalis-ai:free-question-used'),
    ).toBeNull();
  });
});
