import { SOURCES, SEARCH_SOURCES, toSearchSource } from '../misc';

describe('search sources', () => {
  it('offers every source but Amrit Keertan', () => {
    expect(SEARCH_SOURCES).not.toHaveProperty('A');
    expect(Object.keys(SEARCH_SOURCES)).toEqual(Object.keys(SOURCES).filter((key) => key !== 'A'));
  });

  it.each(['all', 'G', 'D', 'B', 'S', 'N', 'R'])('keeps %s', (source) => {
    expect(toSearchSource(source, 'all')).toBe(source);
  });

  it.each(['A', 'x', '', null, undefined, 'toString'])('falls back for %p', (source) => {
    expect(toSearchSource(source, 'all')).toBe('all');
  });
});
