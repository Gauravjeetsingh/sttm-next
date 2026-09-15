import { cacheExplanation, readCachedExplanation } from '../explain-cache';

const EXPLANATION = {
  summary: 'A summary.',
  verses: [{ gurmukhi: 'ਸਤਿਗੁਰ', explanation: 'Line meaning.' }],
  key_takeaways: ['One'],
  daily_routine: ['Two'],
};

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

  it('survives a garbled store', () => {
    window.localStorage.setItem('khalis-ai:explanations', '[not json');
    expect(readCachedExplanation(189)).toBeNull();
    cacheExplanation(189, EXPLANATION);
    expect(readCachedExplanation(189)).toEqual(EXPLANATION);
  });
});
