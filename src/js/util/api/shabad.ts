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

type Lang = 'en' | 'pu' | 'hi' | 'ai';

type SourceConfig = {
  lang: Lang;
  field: string;
  hasValue: (value: unknown) => boolean;
};

const SOURCE_MAP: Record<string, SourceConfig> = {
  'prof sahib singh': {
    lang: 'ai',
    field: 'pss',
    hasValue: Boolean,
  },
  'sahib singh english': {
    lang: 'ai',
    field: 'ss',
    hasValue: Boolean,
  },
  'prof sahib singh short': {
    lang: 'ai',
    field: 'pssSimple',
    hasValue: Boolean,
  },
  'BaniDB': {
    lang: 'en',
    field: 'bdb',
    hasValue: Boolean,
  },
  'manmohan singh': {
    lang: 'en',
    field: 'ms',
    hasValue: Boolean,
  },
  'sant singh khalsa': {
    lang: 'en',
    field: 'ssk',
    hasValue: Boolean,
  },
};

export const hasTranslationSource = (
  gurbani: Array<IShabad | { shabad: IShabad }> | undefined,
  source: string
): boolean => {
  if (!gurbani?.length) {
    return true;
  }

  const config = SOURCE_MAP[source];
  if (!config) {
    return true;
  }

  return gurbani.some(item => {
    const shabad = 'shabad' in item ? item.shabad : item;
    const translation = asShabad(shabad).translation?.[config.lang];

    if (!translation) return false;

    const value = translation[config.field as keyof typeof translation];

    return config.hasValue(value);
  });
};
