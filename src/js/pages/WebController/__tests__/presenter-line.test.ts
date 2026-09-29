import { toPresenterLine } from '../presenter-line';

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  fromBaniDbApiVerse: (verse: any, { unicode }: { unicode: boolean }) => ({
    id: verse.verseId,
    gurmukhi: unicode ? verse.verse?.unicode : verse.verse?.gurmukhi,
  }),
}));

describe('toPresenterLine', () => {
  it("reads a shabad verse's flattened Gurmukhi, in Gurbani Akhar", () => {
    expect(toPresenterLine({ verseId: 3, gurmukhi: 'Awid scu', unicode: 'ਆਦਿ ਸਚੁ' })).toEqual({
      id: 3,
      gurmukhi: 'Awid scu',
    });
  });

  it("reads a bani line's nested Gurmukhi", () => {
    expect(toPresenterLine({ verseId: 12, verse: { gurmukhi: 'jpu', unicode: 'ਜਪੁ' } })).toEqual({
      id: 12,
      gurmukhi: 'jpu',
    });
  });

  it('shows an English section row as escaped custom English', () => {
    expect(
      toPresenterLine({
        verseId: 1,
        isDescription: true,
        verse: { unicode: 'Why Laavan' },
        translation: { en: { bdb: 'The <four> rounds' } },
      }),
    ).toEqual({ id: 1, english: 'Why Laavan<br />The &lt;four&gt; rounds' });
  });
});
