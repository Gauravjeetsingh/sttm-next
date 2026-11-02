import { renderHook, act } from '@testing-library/react';

import type { TurnEvent } from '@/util/khalis-ai-api';

let emitEvent: (event: TurnEvent) => void = () => {};
const mockAskTurn = jest.fn(
  (_question: string, onEvent: (event: TurnEvent) => void) => {
    emitEvent = onEvent;
    return new Promise<void>(() => {});
  },
);
const mockSendTurnFeedback = jest.fn();

jest.mock('@/util/khalis-ai-api', () => ({
  askTurn: (...args: unknown[]) =>
    (mockAskTurn as unknown as (...a: unknown[]) => unknown)(...args),
  regenerateTurn: jest.fn(),
  resetKhalisAiSession: jest.fn(),
  sendTurnFeedback: (...args: unknown[]) => mockSendTurnFeedback(...args),
  KhalisAiQuotaError: class KhalisAiQuotaError extends Error {},
}));

jest.mock('@/util/khalis-ai-ids', () => ({
  banidbVerseIdFromEvidenceId: () => null,
  toBanidbShabadId: (id: string) => id,
  toKhalisShabadId: (id: string) => id,
}));
jest.mock('@/util/route-api', () => ({
  // Routing precedes every plain message; these tests are about the answer.
  routeMessage: async () => ({ route: 'ask' }),
}));

import { useKhalisAiConversation } from '../use-khalis-ai-turn';

const TRACE = '6f1c2c1e-4b7a-4a44-9b0d-6a4b3c2d1e0f';

const answered = (): TurnEvent => ({
  type: 'terminal',
  data: {
    outcome: 'answer_complete',
    answer: { text: 'Naam is remembrance.' },
    selectedShabad: { shabadId: '42' },
    auditTraceId: TRACE,
    turnId: 't1',
    turnVersion: 1,
  },
  emittedAt: '2026-09-09T10:00:00.000Z',
  eventId: 'terminal-1',
  sequence: 2,
});

describe('useKhalisAiConversation — answer feedback', () => {
  beforeEach(() => {
    mockAskTurn.mockClear();
    mockSendTurnFeedback.mockReset().mockResolvedValue('fb-1');
    window.localStorage.clear();
  });

  it('keeps the audit trace from the answer, unrated', async () => {
    const { result } = renderHook(() => useKhalisAiConversation());
    await act(async () => {
      result.current.start('what is naam?');
    });
    expect(result.current.turns[0].auditTraceId).toBeNull();
    act(() => emitEvent(answered()));
    expect(result.current.turns[0]).toMatchObject({ auditTraceId: TRACE, feedback: null });
  });

  it('sends a vote against the trace and keeps it with the turn', async () => {
    const { result } = renderHook(() => useKhalisAiConversation());
    await act(async () => {
      result.current.start('what is naam?');
    });
    act(() => emitEvent(answered()));
    await act(() => result.current.rate(result.current.turns[0].id, { rating: 'up' }));
    expect(mockSendTurnFeedback).toHaveBeenCalledWith(TRACE, { rating: 'up' });
    expect(result.current.turns[0].feedback).toEqual({ rating: 'up' });
    // Persisted with the thread, so it shows after a reload.
    expect(JSON.parse(window.localStorage.getItem('khalis-ai:conversation')!)[0].feedback).toEqual({
      rating: 'up',
    });
  });

  it('leaves the turn unrated when the backend refuses the vote', async () => {
    mockSendTurnFeedback.mockRejectedValue(new Error('429'));
    const { result } = renderHook(() => useKhalisAiConversation());
    await act(async () => {
      result.current.start('what is naam?');
    });
    act(() => emitEvent(answered()));
    await expect(
      act(() => result.current.rate(result.current.turns[0].id, { rating: 'down' })),
    ).rejects.toThrow('429');
    expect(result.current.turns[0].feedback).toBeNull();
  });

  it('sends nothing for a turn with no trace to address', async () => {
    const { result } = renderHook(() => useKhalisAiConversation());
    await act(async () => {
      result.current.start('what is naam?');
    });
    await act(() => result.current.rate(result.current.turns[0].id, { rating: 'up' }));
    expect(mockSendTurnFeedback).not.toHaveBeenCalled();
  });
});
