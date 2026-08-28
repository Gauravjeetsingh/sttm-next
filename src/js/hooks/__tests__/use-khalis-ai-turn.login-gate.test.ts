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

const FREE_QUESTION_KEY = 'khalis-ai:free-question-used';

describe('useKhalisAiConversation — login gating', () => {
  beforeEach(() => {
    mockAskTurn.mockClear();
    mockResetKhalisAiSession.mockClear();
    window.localStorage.clear();
  });

  it('start(): logged out, first question — answers it via the backend (one free question)', () => {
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
    expect(window.localStorage.getItem(FREE_QUESTION_KEY)).toBe('true');
  });

  it('start(): logged out, after the free question is spent — pushes login_required, no backend call', () => {
    window.localStorage.setItem(FREE_QUESTION_KEY, 'true');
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

  it('ask(): logged out — answers the first question, then gates every follow-up on login', () => {
    const { result } = renderHook(() => useKhalisAiConversation(false));

    act(() => {
      result.current.ask('what is peace?');
    });
    expect(result.current.turns[0].status).toBe('loading');
    expect(mockAskTurn).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.ask('and what about suffering?');
    });
    expect(result.current.turns).toHaveLength(2);
    expect(result.current.turns[1].status).toBe('login_required');
    expect(mockAskTurn).toHaveBeenCalledTimes(1);
  });

  it('the spent-free-question flag survives a remount, so a reload cannot hand out another', () => {
    const first = renderHook(() => useKhalisAiConversation(false));
    act(() => {
      first.result.current.start('what is peace?');
    });
    expect(first.result.current.turns[0].status).toBe('loading');

    // A fresh mount (as after a page reload) with the flag still in storage.
    const second = renderHook(() => useKhalisAiConversation(false));
    act(() => {
      second.result.current.start('what else brings peace?');
    });
    expect(second.result.current.turns[0].status).toBe('login_required');
    expect(mockAskTurn).toHaveBeenCalledTimes(1);
  });

  it('a login_required turn is not persisted to localStorage (so it never survives a reload)', () => {
    window.localStorage.setItem(FREE_QUESTION_KEY, 'true');
    const { result } = renderHook(() => useKhalisAiConversation(false));

    act(() => {
      result.current.start('what is peace?');
    });

    expect(window.localStorage.getItem('khalis-ai:conversation')).not.toContain(
      'login_required',
    );
  });

  it('clears a login_required turn once isLoggedIn flips true, without calling the backend', () => {
    window.localStorage.setItem(FREE_QUESTION_KEY, 'true');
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
    window.localStorage.setItem(FREE_QUESTION_KEY, 'true');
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
    window.localStorage.setItem(FREE_QUESTION_KEY, 'true');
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
