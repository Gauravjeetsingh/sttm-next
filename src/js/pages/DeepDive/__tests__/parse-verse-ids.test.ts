import { parseVerseIds } from '../parse-verse-ids';

describe('parseVerseIds', () => {
  it('reads one id', () => {
    expect(parseVerseIds('16224')).toEqual([16224]);
  });

  it('reads a comma-joined list, dropping repeats and keeping the order', () => {
    expect(parseVerseIds('16225,16224,16225')).toEqual([16225, 16224]);
  });

  it('rejects anything that is not a list of positive integers', () => {
    expect(parseVerseIds(undefined)).toBeNull();
    expect(parseVerseIds('')).toBeNull();
    expect(parseVerseIds('abc')).toBeNull();
    expect(parseVerseIds('16224,')).toBeNull();
    expect(parseVerseIds('0')).toBeNull();
    expect(parseVerseIds('-1')).toBeNull();
    expect(parseVerseIds('1.5')).toBeNull();
  });

  it('rejects more than eight verses', () => {
    expect(parseVerseIds('1,2,3,4,5,6,7,8')).toHaveLength(8);
    expect(parseVerseIds('1,2,3,4,5,6,7,8,9')).toBeNull();
  });
});
