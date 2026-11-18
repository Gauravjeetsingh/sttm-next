export interface ShabadSource {
  sourceId: string;
  gurmukhi: string;
  unicode: string;
  english: string;
  pageNo: number;
}

export interface GurmukhiText {
  gurmukhi?: string;
  unicode?: string;
}

// Permissive banidb verse shape shared across the viewer / pothi / search
// components, which each receive verse payloads with slightly different field
// sets. Fields are optional so the various call sites' shapes are assignable,
// and the index signature keeps any unmodelled field as `unknown` (not `any`).
export interface GurbaniVerse {
  verseId?: number;
  shabadId?: number;
  verse?: GurmukhiText;
  larivaar?: GurmukhiText;
  translation?: {
    ai?: { pss?: string; ss?: string; pssSimple?: string };
    [key: string]: unknown;
  };
  transliteration?: Record<string, unknown>;
  visraam?: unknown;
  pageNo?: number;
  lineNo?: number;
  source?: Partial<ShabadSource>;
  [key: string]: unknown;
}

// One page of an ang (multi-page) response: the verses on the page plus the
// page's own source metadata.
export interface AngPage {
  page: GurbaniVerse[];
  source?: Partial<ShabadSource>;
  pageno?: number;
  [key: string]: unknown;
}

export interface ShabadRaag {
  raagId: number | null;
  gurmukhi: string | null;
  unicode: string | null;
  english: string | null;
  raagWithPage?: string;
}

export interface ShabadWriter {
  writerId: number | null;
  gurmukhi: string | null;
  unicode: string | null;
  english: string | null;
}

export interface ShabadInfo {
  shabadId?: number;
  shabadName?: number;
  pageNo?: number;
  source: ShabadSource;
  raag?: ShabadRaag;
  writer?: ShabadWriter;
}

export type IShabad = {
  shabadid: string;
  id: string;
  // Identity + location fields present on banidb shabad/verse payloads.
  // shabadId/ceremonyID/baniID form getShabadId's fallback chain; verse/verseId
  // are present on per-verse payloads (e.g. state.gurbaniVerses items).
  pageNo?: number;
  source: ShabadSource;
  raag?: ShabadRaag;
  writer?: ShabadWriter;
  verse: {
    gurmukhi: string;
    unicode: string;
  };
  verseId: number;
  shabadId?: number;
  ceremonyID?: number;
  baniID?: number;
  gurbani: {
    unicode: string;
  };
  transliteration: {
    english: string,
    hindi: string,
    en: string,
    hi: string,
    ipa: string,
    ur: string,
  },
  translation: {
    en: {
      ssk: string,
      bdb: string,
      ms: string,
      pss: string,
      ss: string
    };
    ai?: {
      pss: string,
      ss: string,
      pssSimple?: string,
    };
    es: {
      sn: string
    };
    pu: {
      ss: {
        gurmukhi: string,
        unicode: string
      },
      ft: {
        gurmukhi: string,
        unicode: string
      },      
      bdb: {
        gurmukhi: string,
        unicode: string
      },      
      ms: {
        gurmukhi: string,
        unicode: string
      },      
      pss: {
        gurmukhi: string,
        unicode: string
      },
      // Bhai Veer Singh's teeka and its word meanings (Bhai Gurdas Vaaran only).
      bvs?: {
        gurmukhi: string,
        unicode: string
      },
      bvs_p?: {
        gurmukhi: string,
        unicode: string
      },
    };
    hi: {
      ss: string,
      sts: string,
    }
  };
};