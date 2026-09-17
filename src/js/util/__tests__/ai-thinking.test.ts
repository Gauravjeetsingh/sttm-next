import {
  REWRITE_PHASE_AFTER_MS,
  SEARCH_QUERY_PHASE_MS,
  appendThinkingStep,
  closeLastThinkingStep,
  doneStageLabel,
  formatStepDuration,
  liveStageLabel,
  runningStepLabel,
  searchingPosition,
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

  it('reads a cache hit the same as a fresh search', () => {
    const detail = { canonicalQuestion: 'What is naam?', candidateCount: 8 };
    expect(thinkingDetailLines({ ...detail, source: 'cached' })).toEqual(
      thinkingDetailLines({ ...detail, source: 'computed' }),
    );
    expect(thinkingDetailLines({ source: 'cached' })).toEqual([]);
  });

  it('lists every phrasing the search ran, after the question itself', () => {
    expect(
      thinkingDetailLines({
        canonicalQuestion: 'What kind of clothes should I wear?',
        retrievalQueries: ['what to wear', 'dress in Sikhi'],
        userContext: 'The user is asking for practical guidance.',
        source: 'computed',
      }),
    ).toEqual([
      'Searched on: What kind of clothes should I wear?',
      'Also searched: what to wear',
      'Also searched: dress in Sikhi',
    ]);
    expect(thinkingDetailLines({ retrievalQueries: [] })).toEqual([]);
  });

  it('says when the ranking step was skipped over, and why', () => {
    expect(thinkingDetailLines({ source: 'timeout_fallback', candidateCount: 3 })).toEqual([
      'Kept the search order — the ranking step took too long',
      '3 shabads considered',
    ]);
    expect(thinkingDetailLines({ source: 'validation_fallback' })).toEqual([
      'Kept the search order — the ranking step gave an unusable answer',
    ]);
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
    expect(thinkingDetailLines({ candidateCount: 1 })).toEqual(['1 shabad considered']);
    expect(thinkingDetailLines({ candidateCount: 6 })).toEqual(['6 shabads considered']);
    // 0 is a real outcome (nothing survived the filter), not a missing field.
    expect(thinkingDetailLines({ candidateCount: 0 })).toEqual(['0 shabads considered']);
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

describe('liveStageLabel', () => {
  it('opens the rewrite pass on the question, then moves on to what to search for', () => {
    expect(liveStageLabel('rewriting', 0)).toBe('Understanding your question…');
    expect(liveStageLabel('rewriting', REWRITE_PHASE_AFTER_MS - 1)).toBe(
      'Understanding your question…',
    );
    expect(liveStageLabel('rewriting', REWRITE_PHASE_AFTER_MS)).toBe(
      'Deciding what to search for…',
    );
  });

  it('holds the same label for every other stage however long it runs', () => {
    expect(liveStageLabel('searching', 0)).toBe('Searching Gurbani for shabads…');
    expect(liveStageLabel('searching', REWRITE_PHASE_AFTER_MS * 10)).toBe(
      'Searching Gurbani for shabads…',
    );
    expect(liveStageLabel('checking_safety', 0)).toBe('Checking your message…');
  });

  it('counts the search through its retrieval queries, one at a time, holding on the last', () => {
    const detail = { retrievalQueries: ['what to wear', 'dress in Sikhi', 'modest clothing'] };
    expect(liveStageLabel('searching', 0, detail)).toBe('Searching Gurbani (1 of 3)…');
    expect(liveStageLabel('searching', SEARCH_QUERY_PHASE_MS - 1, detail)).toBe(
      'Searching Gurbani (1 of 3)…',
    );
    expect(liveStageLabel('searching', SEARCH_QUERY_PHASE_MS, detail)).toBe(
      'Searching Gurbani (2 of 3)…',
    );
    expect(liveStageLabel('searching', SEARCH_QUERY_PHASE_MS * 2, detail)).toBe(
      'Searching Gurbani (3 of 3)…',
    );
    // Past the end of the list the last count stays up until the stage ends.
    expect(liveStageLabel('searching', SEARCH_QUERY_PHASE_MS * 20, detail)).toBe(
      'Searching Gurbani (3 of 3)…',
    );
  });

  it('keeps the query text out of the live label — the trail lists it afterwards', () => {
    const detail = { retrievalQueries: ['what to wear'] };
    expect(liveStageLabel('searching', 0, detail)).not.toContain('what to wear');
    expect(thinkingDetailLines(detail)).toEqual(['Also searched: what to wear']);
  });

  it('keeps the plain search label when the stage names no queries', () => {
    expect(liveStageLabel('searching', 0, { retrievalQueries: [] })).toBe(
      'Searching Gurbani for shabads…',
    );
    expect(liveStageLabel('searching', 0, { source: 'cached' })).toBe(
      'Searching Gurbani for shabads…',
    );
    expect(searchingPosition(null, 0)).toBeNull();
  });

  it('frames a second draft as a better answer, not a retry', () => {
    expect(liveStageLabel('generating', 0, { attempt: 2 })).toBe('Writing a better answer…');
    // Checking the new draft is the same work as checking the first.
    expect(liveStageLabel('validating', 0, { attempt: 2 })).toBe(
      'Checking the answer against the shabads…',
    );
  });

  it('falls back to a generic line before the first stage is known', () => {
    expect(liveStageLabel(null, 0)).toBe('Asking Khalis AI…');
  });
});

describe('doneStageLabel', () => {
  it('records each stage as something that happened', () => {
    expect(doneStageLabel('rewriting', null)).toBe('Understood the question');
    expect(doneStageLabel('searching', null)).toBe('Searched Gurbani');
    expect(doneStageLabel('selecting_sources', null)).toBe('Chose the shabads to answer from');
    expect(doneStageLabel('generating', null)).toBe('Wrote the answer');
    expect(doneStageLabel('validating', null)).toBe('Checked the answer against the shabads');
    expect(doneStageLabel('checking_safety', null)).toBe('Checked the message');
    expect(doneStageLabel('auditing', null)).toBe('Ran final checks');
  });

  it('marks a repeated pass, which is the part worth seeing', () => {
    expect(doneStageLabel('generating', { attempt: 2 })).toBe('Rewrote the answer');
    expect(doneStageLabel('validating', { attempt: 2 })).toBe(
      'Checked the answer against the shabads again',
    );
  });
});

describe('runningStepLabel', () => {
  it('titles the running step with the live label, following its phase', () => {
    const step: ThinkingStep = {
      detail: null,
      durationMs: null,
      emittedAt: '2026-09-09T10:00:00.000Z',
      label: 'Understood the question',
      stage: 'rewriting',
    };
    expect(runningStepLabel(step, 0)).toBe('Understanding your question…');
    expect(runningStepLabel(step, REWRITE_PHASE_AFTER_MS)).toBe('Deciding what to search for…');
  });
});

describe('appendThinkingStep', () => {
  it('records the stage with its done label, still running', () => {
    const steps = appendThinkingStep([], progressEvent('searching', '2026-09-09T10:00:00.000Z'));
    expect(steps).toHaveLength(1);
    expect(steps[0].label).toBe('Searched Gurbani');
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
    expect(steps[0].label).toBe('Checked the answer against the shabads again');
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
      label: 'Searched Gurbani',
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
