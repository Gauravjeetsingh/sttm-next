import { positionOf, resolveVerse, verseAtPosition } from '../verse-position';

// Anand Karaj-style list: English section rows between the verses. The
// desktop lists them too, so they count towards the position.
const verses = [
  { verseId: 1, isDescription: true },
  { verseId: 101 },
  { verseId: 102 },
  { verseId: 2, isDescription: true },
  { verseId: 103 },
];

describe('verse position', () => {
  it('counts every row, description rows included', () => {
    expect(positionOf(verses, 0)).toBe(1);
    expect(positionOf(verses, 3)).toBe(4);
    expect(positionOf(verses, 4)).toBe(5);
  });

  it('gives no position to out-of-range indexes', () => {
    expect(positionOf(verses, -1)).toBeUndefined();
    expect(positionOf(verses, 5)).toBeUndefined();
  });

  it('finds the row at a position', () => {
    expect(verseAtPosition(verses, 1)).toBe(1);
    expect(verseAtPosition(verses, 4)).toBe(2);
    expect(verseAtPosition(verses, 5)).toBe(103);
    expect(verseAtPosition(verses, 6)).toBeUndefined();
    expect(verseAtPosition(verses, 0)).toBeUndefined();
    expect(verseAtPosition(verses, undefined)).toBeUndefined();
  });

  it('prefers a matching verseId, then falls back to the position', () => {
    expect(resolveVerse(verses, 102, 5)).toBe(102);
    expect(resolveVerse(verses, 999, 4)).toBe(2);
    expect(resolveVerse(verses, undefined, 2)).toBe(101);
    expect(resolveVerse(verses, 999, undefined)).toBeUndefined();
  });
});
