import { positionOf, resolveVerse, verseAtPosition } from '../verse-position';

// Anand Karaj-style list: description rows (section labels) the desktop
// doesn't have, between real verses.
const verses = [
  { verseId: 1, isDescription: true },
  { verseId: 101 },
  { verseId: 102 },
  { verseId: 2, isDescription: true },
  { verseId: 103 },
];

describe('verse position', () => {
  it('counts only real verse rows', () => {
    expect(positionOf(verses, 1)).toBe(1);
    expect(positionOf(verses, 2)).toBe(2);
    expect(positionOf(verses, 4)).toBe(3);
  });

  it('gives no position to description rows or out-of-range indexes', () => {
    expect(positionOf(verses, 0)).toBeUndefined();
    expect(positionOf(verses, 3)).toBeUndefined();
    expect(positionOf(verses, 9)).toBeUndefined();
  });

  it('finds the verse at a position, skipping description rows', () => {
    expect(verseAtPosition(verses, 1)).toBe(101);
    expect(verseAtPosition(verses, 3)).toBe(103);
    expect(verseAtPosition(verses, 4)).toBeUndefined();
    expect(verseAtPosition(verses, 0)).toBeUndefined();
    expect(verseAtPosition(verses, undefined)).toBeUndefined();
  });

  it('prefers a matching verseId, then falls back to the position', () => {
    expect(resolveVerse(verses, 102, 3)).toBe(102);
    expect(resolveVerse(verses, 999, 3)).toBe(103);
    expect(resolveVerse(verses, undefined, 2)).toBe(102);
    expect(resolveVerse(verses, 999, undefined)).toBeUndefined();
  });
});
