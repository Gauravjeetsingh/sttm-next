import { EXPLAIN_PHASES, explainStageLabel } from '../explain-progress';

describe('explainStageLabel', () => {
  it('opens on reading the shabad, before any time has passed', () => {
    expect(explainStageLabel(0)).toBe('Reading the Shabad alongside the teeka…');
  });

  // The labels follow the article's sections in order, so a reader waiting
  // sees the explanation being written the way they are about to read it.
  it('walks the sections of the explanation as the wait goes on', () => {
    expect(explainStageLabel(6_000)).toBe('Drawing out the teaching…');
    expect(explainStageLabel(14_000)).toBe('Explaining it passage by passage…');
    expect(explainStageLabel(24_000)).toBe('Gathering key terms and one thought to carry…');
  });

  it('holds each label until the next phase starts', () => {
    expect(explainStageLabel(5_999)).toBe(explainStageLabel(0));
    expect(explainStageLabel(13_000)).toBe(explainStageLabel(6_000));
  });

  it('holds the last label however long the wait runs', () => {
    const last = EXPLAIN_PHASES[EXPLAIN_PHASES.length - 1].label;
    expect(explainStageLabel(60_000)).toBe(last);
    expect(explainStageLabel(Number.MAX_SAFE_INTEGER)).toBe(last);
  });
});
