import { SOURCES } from '@sttm/banidb';
import { IShabad } from '@/types/shabad';
import {
  getAng,
  getSource,
  getSourceId,
  getUnicodeVerse,
  getGurmukhiVerse,
  getVerseId,
  getShabadId,
  getRaag,
  getWriter,
  getWriterId,
  transliterationMap,
  translationMap,
  hasTranslationSource,
  getAiSourceField,
} from '../shabad';

/** Minimal, overridable IShabad fixture covering the fields the accessors read. */
function makeShabad(overrides: Partial<IShabad> = {}): IShabad {
  return {
    pageNo: 100,
    source: { sourceId: 'G' },
    verse: { unicode: 'ੴ', gurmukhi: '<>' },
    verseId: 1234,
    shabadId: 42,
    transliteration: { en: 'ik oankaar', hi: 'इक ओंकार', ur: 'اک اونکار', ipa: 'ɪk oːəŋkɑːr' },
    translation: {
      es: { sn: 'Un creador' },
      en: { bdb: 'One Creator', ms: 'ms-en', ssk: 'ssk-en' },
      pu: { bdb: { unicode: 'ਪੰਜਾਬੀ', gurmukhi: 'punjabi-ascii' }, ss: 'ss', ft: 'ft', ms: 'ms', pss: 'pss' },
      hi: { ss: 'hi-ss', sts: 'hi-sts' },
      ai: { pss: 'ai-pss', ss: 'ai-ss' },
    },
    raag: { english: 'Raag Aasaa', gurmukhi: 'raag-g', unicode: 'ਰਾਗੁ ਆਸਾ' },
    writer: { english: 'Guru Nanak', gurmukhi: 'writer-g', unicode: 'ਗੁਰੂ ਨਾਨਕ', writerId: 7 },
    ...overrides,
  } as unknown as IShabad;
}

describe('shabad accessors', () => {
  it('reads flat scalar fields', () => {
    const shabad = makeShabad();
    expect(getAng(shabad)).toBe(100);
    expect(getSourceId(shabad)).toBe('G');
    expect(getVerseId(shabad)).toBe(1234);
    expect(getUnicodeVerse(shabad)).toBe('ੴ');
    expect(getGurmukhiVerse(shabad)).toBe('<>');
    expect(getWriterId(shabad)).toBe(7);
  });

  it('resolves the source from the banidb SOURCES map', () => {
    expect(getSource(makeShabad({ source: { sourceId: 'G' } } as Partial<IShabad>))).toBe(
      SOURCES['G'],
    );
  });

  describe('getShabadId', () => {
    it('prefers shabadId', () => {
      expect(getShabadId(makeShabad({ shabadId: 5 }))).toBe(5);
    });
    it('falls back to ceremonyID then baniID', () => {
      expect(
        getShabadId(makeShabad({ shabadId: 0, ceremonyID: 9 } as Partial<IShabad>)),
      ).toBe(9);
      expect(
        getShabadId(
          makeShabad({ shabadId: 0, ceremonyID: 0, baniID: 3 } as Partial<IShabad>),
        ),
      ).toBe(3);
    });
    it('returns 0 for a null shabad or when no id is present', () => {
      expect(getShabadId(null as unknown as IShabad)).toBe(0);
      expect(
        getShabadId(
          makeShabad({ shabadId: 0, ceremonyID: 0, baniID: 0 } as Partial<IShabad>),
        ),
      ).toBe(0);
    });
  });

  describe('getRaag / getWriter', () => {
    it('returns the three script forms when present', () => {
      expect(getRaag(makeShabad())).toEqual({
        english: 'Raag Aasaa',
        gurmukhi: 'raag-g',
        unicode: 'ਰਾਗੁ ਆਸਾ',
      });
      expect(getWriter(makeShabad()).english).toBe('Guru Nanak');
    });
    it('returns empty strings when raag/writer is absent', () => {
      const bare = makeShabad({ raag: undefined, writer: undefined } as Partial<IShabad>);
      expect(getRaag(bare)).toEqual({ english: '', gurmukhi: '', unicode: '' });
      expect(getWriter(bare)).toEqual({ english: '', gurmukhi: '', unicode: '' });
    });
  });

  describe('translation / transliteration maps', () => {
    it('maps english transliteration and translation', () => {
      const shabad = makeShabad();
      expect(transliterationMap.english(shabad)).toBe('ik oankaar');
      expect(translationMap.english(shabad)).toBe('One Creator');
    });
    it('returns the punjabi translation as a {unicode, gurmukhi} pair that stringifies to unicode', () => {
      const result = translationMap.punjabi(makeShabad());
      expect(result).toMatchObject({ unicode: 'ਪੰਜਾਬੀ', gurmukhi: 'punjabi-ascii' });
      expect(String(result)).toBe('ਪੰਜਾਬੀ');
    });
  });

  describe('hasTranslationSource', () => {
    it('returns true for empty/undefined gurbani (nothing to gate)', () => {
      expect(hasTranslationSource(undefined, 'english', 'BaniDB')).toBe(true);
      expect(hasTranslationSource([], 'english', 'BaniDB')).toBe(true);
    });
    it('returns true for an unknown language or source key', () => {
      expect(hasTranslationSource([makeShabad()], 'english', 'not-a-real-source')).toBe(true);
      expect(hasTranslationSource([makeShabad()], 'klingon', 'BaniDB')).toBe(true);
    });
    it('is true when at least one shabad has the source value, false otherwise', () => {
      const present = makeShabad();
      const absent = makeShabad({
        translation: { en: { bdb: '' } },
      } as Partial<IShabad>);
      expect(hasTranslationSource([present], 'english', 'BaniDB')).toBe(true);
      expect(hasTranslationSource([absent], 'english', 'BaniDB')).toBe(false);
      expect(hasTranslationSource([absent, present], 'english', 'BaniDB')).toBe(true);
      // also accepts the { shabad } wrapper shape
      expect(hasTranslationSource([{ shabad: present }], 'english', 'BaniDB')).toBe(true);
    });
    it('reads the same source key from a different field per language', () => {
      const punjabiOnly = makeShabad({
        translation: { en: { bdb: '' }, pu: { bdb: { unicode: 'ਪੰਜਾਬੀ', gurmukhi: 'pMjwbI' } } },
      } as Partial<IShabad>);
      expect(hasTranslationSource([punjabiOnly], 'english', 'BaniDB')).toBe(false);
      expect(hasTranslationSource([punjabiOnly], 'punjabi', 'BaniDB')).toBe(true);
    });
    it('treats a { gurmukhi, unicode } pair with no text as missing', () => {
      const blank = makeShabad({
        translation: { pu: { ft: { unicode: '', gurmukhi: ' ' } } },
      } as Partial<IShabad>);
      expect(hasTranslationSource([blank], 'punjabi', 'fareedkot')).toBe(false);
    });
    it('finds Bhai Veer Singh only where the verses carry it (the Vaaran)', () => {
      const vaar = makeShabad({
        translation: { pu: { bvs: { unicode: 'ਟੀਕਾ', gurmukhi: 'tIkw' }, bvs_p: { unicode: '', gurmukhi: '' } } },
      } as Partial<IShabad>);
      expect(hasTranslationSource([vaar], 'punjabi', 'bhai veer singh')).toBe(true);
      expect(hasTranslationSource([vaar], 'punjabi', 'bhai veer singh pad arth')).toBe(false);
      expect(hasTranslationSource([makeShabad()], 'punjabi', 'bhai veer singh')).toBe(false);
    });
    it('checks Hindi and Spanish, and is false when the language block is missing', () => {
      const shabad = makeShabad();
      expect(hasTranslationSource([shabad], 'hindi', 'sant singh')).toBe(true);
      expect(hasTranslationSource([shabad], 'spanish')).toBe(true);
      const bare = makeShabad({ translation: {} } as Partial<IShabad>);
      expect(hasTranslationSource([bare], 'hindi', 'sant singh')).toBe(false);
      expect(hasTranslationSource([bare], 'spanish')).toBe(false);
    });
  });


  describe('getAiSourceField', () => {
    it('names the translation.ai field for the Prof Sahib Singh AI sources', () => {
      expect(getAiSourceField('english', 'sahib singh english')).toBe('ss');
      expect(getAiSourceField('english', 'prof sahib singh')).toBe('pss');
      expect(getAiSourceField('english', 'prof sahib singh short')).toBe('pssSimple');
    });
    it('is undefined for sources that come with the shabad', () => {
      expect(getAiSourceField('english', 'BaniDB')).toBeUndefined();
      // Same key under Punjabi is the shabad's own pu.pss, not the AI feed.
      expect(getAiSourceField('punjabi', 'prof sahib singh')).toBeUndefined();
      expect(getAiSourceField('spanish')).toBeUndefined();
    });
  });
});
