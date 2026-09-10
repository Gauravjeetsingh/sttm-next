import {
  appendThinkingStep,
  closeLastThinkingStep,
  formatStepDuration,
  thinkingDetailLines,
  type ThinkingStep,
} from '../ai-thinking';
import type { TurnEvent, TurnProgressDetail } from '../khalis-ai-api';

function progressEvent(
  stage: string,
  emittedAt: string,
  detail?: TurnProgressDetail,
): TurnEvent {
  return {
    type: 'progress',
    data: detail ? { stage, detail } : { stage },
    emittedAt,
    eventId: `${stage}-${emittedAt}`,
    sequence: 1,
  };
}

describe('thinkingDetailLines', () => {
  it('says nothing when the stage published no detail', () => {
    expect(thinkingDetailLines(null)).toEqual([]);
    expect(thinkingDetailLines({})).toEqual([]);
  });

  it('leads with a cache hit, so the trail never presents it as work done', () => {
    const lines = thinkingDetailLines({ source: 'cached', candidateCount: 8 });
    expect(lines[0]).toBe('Reused from an identical earlier search');
  });

  it('leaves a computed stage unremarked — it is the ordinary case', () => {
    expect(thinkingDetailLines({ source: 'computed' })).toEqual([]);
  });

  it('reads the pass back in the reader’s terms', () => {
    expect(
      thinkingDetailLines({
        canonicalQuestion: 'How does one overcome anger?',
        concepts: ['krodh', 'forgiveness'],
        facets: ['restraint', 'grace'],
        intent: 'pastoral',
        neededRegister: 'gentle and practical',
        focusAlignment: 'aligned',
      }),
    ).toEqual([
      'Searched on: How does one overcome anger?',
      'Concepts: krodh, forgiveness',
      'Angles searched: restraint, grace',
      'Read as a pastoral question',
      'Tone called for: gentle and practical',
      'Focus verse: aligned',
    ]);
  });

  it('counts in singular and plural, and keeps a zero count', () => {
    expect(thinkingDetailLines({ candidateCount: 1 })).toEqual(['1 Shabad considered']);
    expect(thinkingDetailLines({ candidateCount: 6 })).toEqual(['6 Shabads considered']);
    // 0 is a real outcome (nothing survived the filter), not a missing field.
    expect(thinkingDetailLines({ candidateCount: 0 })).toEqual(['0 Shabads considered']);
    expect(thinkingDetailLines({ sentenceCount: 1 })).toEqual([
      '1 sentence checked against the translation',
    ]);
    expect(thinkingDetailLines({ sentenceCount: 4 })).toEqual([
      '4 sentences checked against the translation',
    ]);
  });

  it('drops empty concept and facet lists rather than printing a bare label', () => {
    expect(thinkingDetailLines({ concepts: [], facets: [] })).toEqual([]);
  });
});

describe('appendThinkingStep', () => {
  it('records the stage with a label, still running', () => {
    const steps = appendThinkingStep([], progressEvent('searching', '2026-09-09T10:00:00.000Z'));
    expect(steps).toHaveLength(1);
    expect(steps[0].label).toBe('Searching Gurbani');
    expect(steps[0].durationMs).toBeNull();
  });

  it('closes the previous step from the gap between the two events', () => {
    let steps = appendThinkingStep([], progressEvent('searching', '2026-09-09T10:00:00.000Z'));
    steps = appendThinkingStep(steps, progressEvent('generating', '2026-09-09T10:00:01.500Z'));
    expect(steps[0].durationMs).toBe(1500);
    expect(steps[1].durationMs).toBeNull();
  });

  it('marks a retried pass, which is the part worth seeing', () => {
    const steps = appendThinkingStep(
      [],
      progressEvent('validating', '2026-09-09T10:00:00.000Z', { attempt: 2 }),
    );
    expect(steps[0].label).toBe('Checking the answer (retry 2)');
  });

  it('falls back to the raw stage name for one the client does not know yet', () => {
    const steps = appendThinkingStep([], progressEvent('transmuting', '2026-09-09T10:00:00.000Z'));
    expect(steps[0].label).toBe('transmuting');
  });

  it('records a step from a backend that sends no detail at all', () => {
    const steps = appendThinkingStep([], progressEvent('searching', '2026-09-09T10:00:00.000Z'));
    expect(steps[0].detail).toBeNull();
  });
});

describe('closeLastThinkingStep', () => {
  const running: ThinkingStep[] = [
    {
      detail: null,
      durationMs: null,
      emittedAt: '2026-09-09T10:00:00.000Z',
      label: 'Searching Gurbani',
      stage: 'searching',
    },
  ];

  it('times the final step off the terminal event', () => {
    const closed = closeLastThinkingStep(running, '2026-09-09T10:00:02.000Z');
    expect(closed[0].durationMs).toBe(2000);
  });

  it('returns the same array when there is nothing left running', () => {
    const already = closeLastThinkingStep(running, '2026-09-09T10:00:02.000Z');
    expect(closeLastThinkingStep(already, '2026-09-09T10:00:09.000Z')).toBe(already);
    expect(closeLastThinkingStep([], '2026-09-09T10:00:02.000Z')).toEqual([]);
  });

  it('leaves the duration unknown rather than guessing, if a timestamp is missing', () => {
    expect(closeLastThinkingStep(running, undefined)[0].durationMs).toBeNull();
  });

  it('refuses a negative gap from clocks that disagree', () => {
    expect(closeLastThinkingStep(running, '2026-09-09T09:59:00.000Z')[0].durationMs).toBeNull();
  });
});

describe('formatStepDuration', () => {
  it('formats milliseconds under a second, and seconds above', () => {
    expect(formatStepDuration(250)).toBe('250ms');
    expect(formatStepDuration(1500)).toBe('1.5s');
  });

  it('says nothing for an unknown or negligible duration', () => {
    expect(formatStepDuration(null)).toBeNull();
    // Sub-10ms is noise; printing it invites comparing numbers that mean nothing.
    expect(formatStepDuration(4)).toBeNull();
  });
});
