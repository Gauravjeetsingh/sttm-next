// Shapes returned by POST /api/ai-translations (the Sodh AI translations feed).
// A flat array per verseId, each entry tagged with a `type`:
//   pss         → Prof Sahib Singh full translation
//   pss_simple  → Prof Sahib Singh - Short
//   pss-padarth → Pad Arth word-by-word meanings (its own `words` array)

// Known values: 'pss' | 'pss_simple' | 'pss-padarth'. Typed as string because the
// feed may grow new types; consumers match on the known ones.
export type AiTranslationType = string;

export interface AiTranslationWord {
  translation_id: number;
  translation_text: string;
}

export interface AiTranslationEntry {
  type: AiTranslationType;
  translation_text?: string;
  translation_id?: number;
  is_scholar_reviewed?: boolean;
  words?: AiTranslationWord[];
}

export interface AiTranslationsResponse {
  verses?: Record<string, AiTranslationEntry[]>;
}
