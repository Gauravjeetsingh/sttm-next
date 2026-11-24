import { cacheExplanation, readCachedExplanation } from '../explain-cache';
import { EXPLANATION } from '../test-fixtures/explain';

describe('explain cache', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns null for a shabad that has not been explained', () => {
    expect(readCachedExplanation(189)).toBeNull();
  });

  it('round-trips an explanation by shabad id', () => {
    cacheExplanation(189, EXPLANATION);
    expect(readCachedExplanation(189)).toEqual(EXPLANATION);
    expect(readCachedExplanation('189')).toEqual(EXPLANATION);
  });

  it('keeps only the most recent entries', () => {
    let now = 1000;
    jest.spyOn(Date, 'now').mockImplementation(() => (now += 1));
    for (let id = 1; id <= 25; id += 1) cacheExplanation(id, EXPLANATION);
    expect(readCachedExplanation(1)).toBeNull();
    expect(readCachedExplanation(5)).toBeNull();
    expect(readCachedExplanation(6)).toEqual(EXPLANATION);
    expect(readCachedExplanation(25)).toEqual(EXPLANATION);
    jest.restoreAllMocks();
  });

  it('ignores an entry cached under an older response shape', () => {
    // v1 had summary / verses / key_takeaways; v2 listed other readings as
    // sourced entries rather than one paragraph.
    window.localStorage.setItem(
      'khalis-ai:explanations',
      JSON.stringify({
        189: { explanation: { summary: 'old', verses: [], key_takeaways: [] }, savedAt: 1 },
      }),
    );
    window.localStorage.setItem(
      'khalis-ai:explanations:v2',
      JSON.stringify({
        189: {
          explanation: { ...EXPLANATION, other_interpretations: [{ source: 'Someone' }] },
          savedAt: 1,
        },
      }),
    );
    expect(readCachedExplanation(189)).toBeNull();
  });

  it('survives a garbled store', () => {
    window.localStorage.setItem('khalis-ai:explanations:v3', '[not json');
    expect(readCachedExplanation(189)).toBeNull();
    cacheExplanation(189, EXPLANATION);
    expect(readCachedExplanation(189)).toEqual(EXPLANATION);
  });
});
