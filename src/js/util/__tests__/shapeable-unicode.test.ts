import { toShapeableUnicode } from '../gurbani/shapeable-unicode';

describe('toShapeableUnicode', () => {
  it.each([
    ['ਅਫਜੰੂ', 'ਅਫਜੂੰ'],
    ['ਜੱੁਧ', 'ਜੁੱਧ'],
    ['ਮਂੈ', 'ਮੈਂ'],
    ['ਸਤੱ੍ਰੁਨ', 'ਸਤ੍ਰੁੱਨ'],
    ['ੳੁਦਾਸੀ', 'ਉਦਾਸੀ'],
    ['ਬਰਛੀੲੇਂ', 'ਬਰਛੀਏਂ'],
  ])('reorders %s to %s', (word, expected) => {
    expect(toShapeableUnicode(word)).toBe(expected);
  });

  it('leaves text the fonts already draw alone', () => {
    const line = 'ਸਤਿਗੁਰੁ ਮੈਂ ਕੰੀ ਜੁੱਧ | SikhiToTheMax';
    expect(toShapeableUnicode(line)).toBe(line);
  });
});
