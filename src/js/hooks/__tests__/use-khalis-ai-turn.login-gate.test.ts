import { renderHook, act } from '@testing-library/react';

const mockAskTurn = jest.fn();
const mockResetKhalisAiSession = jest.fn();

jest.mock('@/util/khalis-ai-api', () => ({
  askTurn: (...args: unknown[]) => mockAskTurn(...args),
  regenerateTurn: jest.fn(),
  resetKhalisAiSession: () => mockResetKhalisAiSession(),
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

describe('useKhalisAiConversation — login gating', () => {
  beforeEach(() => {
    mockAskTurn.mockClear();
    mockResetKhalisAiSession.mockClear();
    window.localStorage.clear();
  });

  it('start(): logged out — pushes a login_required turn and never calls the backend', () => {
    const { result } = renderHook(() => useKhalisAiConversation(false));

    act(() => {
      result.current.start('what is peace?');
    });

    expect(result.current.turns).toHaveLength(1);
    expect(result.current.turns[0]).toMatchObject({
      question: 'what is peace?',
      status: 'login_required',
    });
    expect(mockAskTurn).not.toHaveBeenCalled();
  });

  it('start(): logged in — calls the real backend and pushes a loading turn', () => {
    const { result } = renderHook(() => useKhalisAiConversation(true));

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

  it('ask(): logged out — appends a login_required turn without calling the backend', () => {
    const { result } = renderHook(() => useKhalisAiConversation(false));

    act(() => {
      result.current.ask('and what about suffering?');
    });

    expect(result.current.turns).toHaveLength(1);
    expect(result.current.turns[0].status).toBe('login_required');
    expect(mockAskTurn).not.toHaveBeenCalled();
  });

  it('a login_required turn is not persisted to localStorage (so it never survives a reload)', () => {
    const { result } = renderHook(() => useKhalisAiConversation(false));

    act(() => {
      result.current.start('what is peace?');
    });

    expect(window.localStorage.getItem('khalis-ai:conversation')).not.toContain(
      'login_required',
    );
  });

  it('clears a login_required turn once isLoggedIn flips true, without calling the backend', () => {
    const { result, rerender } = renderHook(
      ({ isLoggedIn }) => useKhalisAiConversation(isLoggedIn),
      { initialProps: { isLoggedIn: false } },
    );

    act(() => {
      result.current.start('what is peace?');
    });
    expect(result.current.turns).toHaveLength(1);
    expect(result.current.turns[0].status).toBe('login_required');

    rerender({ isLoggedIn: true });

    expect(result.current.turns).toHaveLength(0);
    expect(mockAskTurn).not.toHaveBeenCalled();
  });

  it('re-running start() after login succeeds runs the real backend for the same question', () => {
    const { result, rerender } = renderHook(
      ({ isLoggedIn }) => useKhalisAiConversation(isLoggedIn),
      { initialProps: { isLoggedIn: false } },
    );

    act(() => {
      result.current.start('what is peace?');
    });
    expect(result.current.turns[0].status).toBe('login_required');
    expect(mockAskTurn).not.toHaveBeenCalled();

    rerender({ isLoggedIn: true });

    act(() => {
      result.current.start('what is peace?');
    });
    expect(result.current.turns[0].status).toBe('loading');
    expect(mockAskTurn).toHaveBeenCalledTimes(1);
  });

  it('only clears login_required turns, leaving other turns in the thread alone', () => {
    const { result, rerender } = renderHook(
      ({ isLoggedIn }) => useKhalisAiConversation(isLoggedIn),
      { initialProps: { isLoggedIn: true } },
    );

    // A real (non-login_required) turn — logged in, so this hits the backend
    // and stays 'loading' since the mocked askTurn never resolves it.
    act(() => {
      result.current.start('what is peace?');
    });
    expect(result.current.turns[0].status).toBe('loading');

    rerender({ isLoggedIn: false });
    act(() => {
      result.current.ask('and what about suffering?');
    });
    expect(result.current.turns).toHaveLength(2);
    expect(result.current.turns[1].status).toBe('login_required');

    rerender({ isLoggedIn: true });

    expect(result.current.turns).toHaveLength(1);
    expect(result.current.turns[0].status).toBe('loading');
  });
});
