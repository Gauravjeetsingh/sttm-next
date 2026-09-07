import { renderHook, act } from '@testing-library/react';

const mockAskTurn = jest.fn();
const mockLegacyTurn = jest.fn();
const mockResetKhalisAiSession = jest.fn();
const mockUseUserRole = jest.fn(() => ({ isTester: false, resolved: true }));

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
  runLegacyKhalisAiTurn: (...args: unknown[]) => {
    mockLegacyTurn(...args);
    return Promise.resolve();
  },
  runLegacyKhalisAiRegeneration: jest.fn(),
}));

// Only the role lookup is stubbed — servesNewAi (the routing predicate these
// tests exercise) stays real.
jest.mock('../use-user-role', () => ({
  ...jest.requireActual('../use-user-role'),
  useUserRole: () => mockUseUserRole(),
}));

import { useKhalisAiConversation } from '../use-khalis-ai-turn';

// The daily limit is enforced server-side (see khalis-ai-quota) for BOTH AIs, so
// the client always dispatches a turn. Which AI serves it: logged-in testers get
// the new AI, everyone else the legacy AI.
describe('useKhalisAiConversation — AI routing + dispatch', () => {
  beforeEach(() => {
    mockAskTurn.mockClear();
    mockLegacyTurn.mockClear();
    mockResetKhalisAiSession.mockClear();
    mockUseUserRole.mockReturnValue({ isTester: false, resolved: true });
    window.localStorage.clear();
  });

  it('logged out → legacy AI', () => {
    const { result } = renderHook(() => useKhalisAiConversation(false));
    act(() => {
      result.current.start('what is peace?');
    });
    expect(result.current.turns[0]).toMatchObject({
      question: 'what is peace?',
      status: 'loading',
    });
    expect(mockLegacyTurn).toHaveBeenCalledTimes(1);
    expect(mockAskTurn).not.toHaveBeenCalled();
  });

  it('logged in but not a tester → legacy AI', () => {
    mockUseUserRole.mockReturnValue({ isTester: false, resolved: true });
    const { result } = renderHook(() => useKhalisAiConversation(true));
    act(() => {
      result.current.start('what is peace?');
    });
    expect(mockLegacyTurn).toHaveBeenCalledTimes(1);
    expect(mockAskTurn).not.toHaveBeenCalled();
  });

  it('logged in and a tester → new AI', () => {
    mockUseUserRole.mockReturnValue({ isTester: true, resolved: true });
    const { result } = renderHook(() => useKhalisAiConversation(true));
    act(() => {
      result.current.start('what is peace?');
    });
    expect(mockAskTurn).toHaveBeenCalledTimes(1);
    expect(mockLegacyTurn).not.toHaveBeenCalled();
  });

  it('race: a turn asked before the role resolves is held, then routed to the new AI once tester resolves', () => {
    // Post-login race: the /roles fetch hasn't resolved, so we don't yet know
    // they're a tester.
    mockUseUserRole.mockReturnValue({ isTester: false, resolved: false });
    const { result, rerender } = renderHook(() => useKhalisAiConversation(true));
    act(() => {
      result.current.start('what is peace?');
    });
    // The turn shows as loading but is NOT dispatched to either backend yet
    // (previously it raced onto the legacy AI here).
    expect(result.current.turns[0]).toMatchObject({ status: 'loading' });
    expect(mockAskTurn).not.toHaveBeenCalled();
    expect(mockLegacyTurn).not.toHaveBeenCalled();

    // /roles resolves → tester. The held turn now fires on the new AI, not legacy.
    mockUseUserRole.mockReturnValue({ isTester: true, resolved: true });
    act(() => {
      rerender();
    });
    expect(mockAskTurn).toHaveBeenCalledTimes(1);
    expect(mockLegacyTurn).not.toHaveBeenCalled();
  });

  it('race: a held turn goes to the LEGACY AI when the role resolves to non-tester (also the /roles-error fallback)', () => {
    mockUseUserRole.mockReturnValue({ isTester: false, resolved: false });
    const { result, rerender } = renderHook(() => useKhalisAiConversation(true));
    act(() => {
      result.current.start('what is peace?');
    });
    expect(mockAskTurn).not.toHaveBeenCalled();
    expect(mockLegacyTurn).not.toHaveBeenCalled();

    // Resolved but not a tester (this is also what a failed /roles fetch looks
    // like: isFetched → resolved true, data undefined → isTester false).
    mockUseUserRole.mockReturnValue({ isTester: false, resolved: true });
    act(() => {
      rerender();
    });
    expect(mockLegacyTurn).toHaveBeenCalledTimes(1);
    expect(mockAskTurn).not.toHaveBeenCalled();
  });

  it('race: the held turn fires exactly once, not again on later re-renders', () => {
    mockUseUserRole.mockReturnValue({ isTester: true, resolved: false });
    const { result, rerender } = renderHook(() => useKhalisAiConversation(true));
    act(() => {
      result.current.start('what is peace?');
    });
    mockUseUserRole.mockReturnValue({ isTester: true, resolved: true });
    act(() => {
      rerender();
    });
    expect(mockAskTurn).toHaveBeenCalledTimes(1);
    // A subsequent re-render (role still resolved, nothing pending) must not
    // re-dispatch the same turn.
    act(() => {
      rerender();
    });
    expect(mockAskTurn).toHaveBeenCalledTimes(1);
  });

  it('race: reset() before the role resolves drops the held turn (nothing fires later)', () => {
    mockUseUserRole.mockReturnValue({ isTester: true, resolved: false });
    const { result, rerender } = renderHook(() => useKhalisAiConversation(true));
    act(() => {
      result.current.start('what is peace?');
    });
    act(() => {
      result.current.reset();
    });
    expect(result.current.turns).toHaveLength(0);

    mockUseUserRole.mockReturnValue({ isTester: true, resolved: true });
    act(() => {
      rerender();
    });
    expect(mockAskTurn).not.toHaveBeenCalled();
    expect(mockLegacyTurn).not.toHaveBeenCalled();
  });

  it('race: starting a new chat before resolve replaces the held turn (only the latest fires)', () => {
    mockUseUserRole.mockReturnValue({ isTester: true, resolved: false });
    const { result, rerender } = renderHook(() => useKhalisAiConversation(true));
    act(() => {
      result.current.start('first question');
    });
    act(() => {
      result.current.start('second question');
    });
    mockUseUserRole.mockReturnValue({ isTester: true, resolved: true });
    act(() => {
      rerender();
    });
    // Only the latest chat's turn is dispatched, exactly once.
    expect(mockAskTurn).toHaveBeenCalledTimes(1);
    expect(result.current.turns).toHaveLength(1);
    expect(result.current.turns[0].question).toBe('second question');
  });

  it('ask(): every follow-up is dispatched (no client-side gate)', () => {
    const { result } = renderHook(() => useKhalisAiConversation(false));
    act(() => {
      result.current.ask('what is peace?');
    });
    act(() => {
      result.current.ask('and what about suffering?');
    });
    expect(result.current.turns).toHaveLength(2);
    expect(result.current.turns.every((t) => t.status === 'loading')).toBe(true);
    expect(mockLegacyTurn).toHaveBeenCalledTimes(2);
  });
});

// Legacy AI (logged out) and the newer AI (logged in) must never share a
// thread. Both login and logout redirect through SSO (a full reload), so the
// thread is cleared at hydration when its stored auth stamp no longer matches
// the current login state.
describe('useKhalisAiConversation — clears the thread on login/logout', () => {
  const STORAGE_KEY = 'khalis-ai:conversation';
  const AUTH_KEY = 'khalis-ai:conversation-auth';
  const TOKEN_KEY = '__khalis_auth_token__';
  const storedThread = [
    { id: 't1', question: 'q', answer: 'a', status: 'answered' },
  ];

  beforeEach(() => {
    mockResetKhalisAiSession.mockClear();
    window.localStorage.clear();
  });

  it('restores the thread when the login state is unchanged (stamp matches)', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storedThread));
    window.localStorage.setItem(AUTH_KEY, 'out'); // saved logged-out; no token now → 'out'
    const { result } = renderHook(() => useKhalisAiConversation(false));
    expect(result.current.turns).toHaveLength(1);
    expect(mockResetKhalisAiSession).not.toHaveBeenCalled();
  });

  it('clears the thread + resets the session when the user has since logged IN', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storedThread));
    window.localStorage.setItem(AUTH_KEY, 'out'); // legacy thread
    window.localStorage.setItem(TOKEN_KEY, 'tok'); // now logged in → 'in'
    const { result } = renderHook(() => useKhalisAiConversation(true));
    expect(result.current.turns).toHaveLength(0);
    expect(mockResetKhalisAiSession).toHaveBeenCalled();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('[]');
    expect(window.localStorage.getItem(AUTH_KEY)).toBe('in');
  });

  it('clears the thread when the user has since logged OUT', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storedThread));
    window.localStorage.setItem(AUTH_KEY, 'in'); // new-AI thread; no token now → 'out'
    const { result } = renderHook(() => useKhalisAiConversation(false));
    expect(result.current.turns).toHaveLength(0);
    expect(mockResetKhalisAiSession).toHaveBeenCalled();
  });

  it('grandfathers a thread saved before the stamp existed (no clear, re-stamps)', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storedThread));
    // no AUTH_KEY set
    const { result } = renderHook(() => useKhalisAiConversation(false));
    expect(result.current.turns).toHaveLength(1);
    expect(mockResetKhalisAiSession).not.toHaveBeenCalled();
    expect(window.localStorage.getItem(AUTH_KEY)).toBe('out');
  });
});
