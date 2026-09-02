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

jest.mock('../use-user-role', () => ({ useUserRole: () => mockUseUserRole() }));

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
