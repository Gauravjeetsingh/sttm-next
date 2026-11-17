import { SOURCES } from '@sttm/banidb';
import { IShabad, GurbaniVerse } from '@/types/shabad'

// Public accessors accept the permissive GurbaniVerse so callers can pass either
// a full IShabad or a partial verse payload. The runtime data always carries the
// fields these read, so we cast to IShabad internally — the strict return types
// are unchanged for existing IShabad callers.
const asShabad = (shabad: GurbaniVerse): IShabad => shabad as unknown as IShabad;

interface ITransProps {
  // Most entries return a plain string; the punjabi translation/steek entries
  // return the {gurmukhi, unicode} pair (with a toString to the unicode form).
  [name: string]: (shabad: GurbaniVerse) => string | { unicode: string; gurmukhi: string }
}

export const getAng = (shabad: GurbaniVerse) => asShabad(shabad).pageNo;

export const getSource = (shabad: GurbaniVerse) =>
  SOURCES[asShabad(shabad).source.sourceId as keyof typeof SOURCES];

export const getSourceId = (shabad: GurbaniVerse) => asShabad(shabad).source.sourceId;

export const getUnicodeVerse = (shabad: GurbaniVerse) => asShabad(shabad).verse.unicode;

export const getGurmukhiVerse = (shabad: GurbaniVerse) => asShabad(shabad).verse.gurmukhi;

export const getVerseId = (shabad: GurbaniVerse) => asShabad(shabad).verseId;

export const getShabadId = (shabad: GurbaniVerse): number => {
  if (!shabad) return 0;
  const s = asShabad(shabad);
  return s.shabadId || s.ceremonyID || s.baniID || 0;
}

export const transliterationMap: ITransProps = {
  english: shabad => asShabad(shabad).transliteration.en,
  hindi: shabad => asShabad(shabad).transliteration.hi,
  shahmukhi: shabad => asShabad(shabad).transliteration.ur,
  IPA: shabad => asShabad(shabad).transliteration.ipa,
};

export const translationMap: ITransProps = {
  spanish: shabad => asShabad(shabad).translation.es.sn,
  english: shabad => asShabad(shabad).translation.en.bdb,
  punjabi: shabad => ({
    ...asShabad(shabad).translation.pu.bdb,
    toString: () => asShabad(shabad).translation.pu.bdb.unicode,
  }),
  hindi: shabad => asShabad(shabad).translation.hi.ss,
};

export const hindiTranslationMap: ITransProps = {
  'sahib singh': shabad => asShabad(shabad).translation.hi.ss,
  'sant singh': shabad => asShabad(shabad).translation.hi.sts,
};

export const englishTranslationMap: ITransProps = {
  'BaniDB': shabad => asShabad(shabad).translation.en.bdb,
  'manmohan singh': shabad => asShabad(shabad).translation.en.ms,
  'sant singh khalsa': shabad => asShabad(shabad).translation.en.ssk,
  'prof sahib singh': shabad => asShabad(shabad).translation?.ai?.pss ?? '',
  'sahib singh english': shabad => asShabad(shabad).translation?.ai?.ss ?? '',
  'prof sahib singh short': shabad => asShabad(shabad).translation?.ai?.pssSimple ?? '',
};

export const steekMap: ITransProps = {
  'sahib singh': shabad => asShabad(shabad).translation.pu.ss,
  fareedkot: shabad => asShabad(shabad).translation.pu.ft,
  'BaniDB': shabad => asShabad(shabad).translation.pu.bdb,
  'manmohan singh': shabad => asShabad(shabad).translation.pu.ms,
  'prof sahib singh': shabad => asShabad(shabad).translation.pu.pss,
  // Only the Bhai Gurdas Vaaran carry these.
  'bhai veer singh': shabad => asShabad(shabad).translation.pu.bvs ?? '',
  'bhai veer singh pad arth': shabad => asShabad(shabad).translation.pu.bvs_p ?? '',
};

export const getRaag = (shabad: GurbaniVerse) => {
  const s = asShabad(shabad);
  return {
    english: s.raag ? s.raag.english : '',
    gurmukhi: s.raag ? s.raag.gurmukhi : '',
    unicode: s.raag ? s.raag.unicode : '',
  };
};

export const getWriter = (shabad: GurbaniVerse) => {
  const s = asShabad(shabad);
  return {
    english: s.writer ? s.writer.english : '',
    gurmukhi: s.writer ? s.writer.gurmukhi : '',
    unicode: s.writer ? s.writer.unicode : '',
  };
};

export const getWriterId = (shabad: GurbaniVerse) => {
  const s = asShabad(shabad);
  return s.writer && s.writer.writerId;
};

type Lang = 'en' | 'pu' | 'hi' | 'ai' | 'es';

// Where each translation source lives on a verse, per language. Keyed by
// language first because the same source key means different fields in
// different languages (e.g. 'BaniDB' is translation.en.bdb under English but
// translation.pu.bdb under Punjabi). Spanish has a single source, keyed by
// the language name itself.
const SOURCE_FIELDS: Record<string, Record<string, [Lang, string]>> = {
  english: {
    BaniDB: ['en', 'bdb'],
    'manmohan singh': ['en', 'ms'],
    'sant singh khalsa': ['en', 'ssk'],
    'prof sahib singh': ['ai', 'pss'],
    'sahib singh english': ['ai', 'ss'],
    'prof sahib singh short': ['ai', 'pssSimple'],
  },
  punjabi: {
    BaniDB: ['pu', 'bdb'],
    'sahib singh': ['pu', 'ss'],
    fareedkot: ['pu', 'ft'],
    'manmohan singh': ['pu', 'ms'],
    'prof sahib singh': ['pu', 'pss'],
    'bhai veer singh': ['pu', 'bvs'],
    'bhai veer singh pad arth': ['pu', 'bvs_p'],
  },
  hindi: {
    'sahib singh': ['hi', 'ss'],
    'sant singh': ['hi', 'sts'],
  },
  spanish: {
    spanish: ['es', 'sn'],
  },
};

/**
 * The `translation.ai` field a source reads (e.g. 'ss' for English
 * 'sahib singh english'), or undefined for a source that comes with the
 * shabad itself. AI sources are fetched separately from /api/ai-translations,
 * so callers check those against that response instead of the verses.
 */
export const getAiSourceField = (lang: string, source: string = lang): string | undefined => {
  const field = SOURCE_FIELDS[lang]?.[source];
  return field?.[0] === 'ai' ? field[1] : undefined;
};

// A translation value is either a plain string or a { gurmukhi, unicode } pair
// (Punjabi steeks) — present if any of its text is non-blank.
const hasText = (value: unknown): boolean => {
  if (typeof value === 'string') return value.trim().length > 0;
  if (value && typeof value === 'object') {
    const { gurmukhi, unicode } = value as { gurmukhi?: unknown; unicode?: unknown };
    return hasText(gurmukhi) || hasText(unicode);
  }
  return false;
};

/**
 * Whether any verse of the shabad carries text for a translation source.
 * `source` defaults to `lang` for single-source languages (Spanish).
 * Returns true while there's nothing to check yet (empty/undefined gurbani,
 * e.g. still loading) and for a source with no known field, so neither case
 * marks a source unavailable by mistake.
 */
export const hasTranslationSource = (
  gurbani: Array<IShabad | { shabad: IShabad }> | undefined,
  lang: string,
  source: string = lang,
): boolean => {
  if (!gurbani?.length) {
    return true;
  }

  const field = SOURCE_FIELDS[lang]?.[source];
  if (!field) {
    return true;
  }
  const [fieldLang, key] = field;

  return gurbani.some(item => {
    const shabad = 'shabad' in item ? item.shabad : item;
    const translation = (asShabad(shabad).translation as unknown as Record<string, Record<string, unknown> | undefined> | undefined)?.[fieldLang];
    return hasText(translation?.[key]);
  });
};
