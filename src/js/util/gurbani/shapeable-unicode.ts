// Plain-text places (the page title, link previews) can't swap to a Gurbani
// Akhar font for Unicode the Gurmukhi fonts draw with a dotted circle, so the
// marks are put back in the order the fonts expect instead.

// A bindi, tippi or addak stored before the letter's half letters or vowel
// signs (ਅਫਜੰੂ, ਸਤੱ੍ਰੁਨ), which belongs after them (ਅਫਜੂੰ, ਸਤ੍ਰੁੱਨ).
const MARK_BEFORE_SIGNS = /([ਂੰੱ])((?:੍[ਕ-ਹੜ]|[਼ਾਿੁ-ੌੑੵ])+)/g;

// ੳ or ੲ with a vowel sign in place of the vowel letter itself.
const VOWEL_LETTERS: Record<string, string> = {
  'ੳੁ': 'ਉ',
  'ੳੂ': 'ਊ',
  'ੳੋ': 'ਓ',
  'ੲਿ': 'ਇ',
  'ੲੀ': 'ਈ',
  'ੲੇ': 'ਏ',
};
const VOWEL_CARRIER_WITH_SIGN = /ੳ[ੁੂੋ]|ੲ[ਿੀੇ]/g;

/** Unicode Gurbani reordered so the Gurmukhi fonts draw it without dotted circles. */
export const toShapeableUnicode = (text: string): string => {
  let previous;
  let result = text;
  do {
    previous = result;
    result = result.replace(MARK_BEFORE_SIGNS, '$2$1');
  } while (result !== previous);
  return result.replace(VOWEL_CARRIER_WITH_SIGN, (pair) => VOWEL_LETTERS[pair]);
};
