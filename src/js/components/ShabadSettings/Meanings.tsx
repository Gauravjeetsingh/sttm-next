'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Checkbox, Toggle, Badge, Icon, Divider } from '@sikhi-ui/core';

import { useShabadContext } from '@/hooks';
import {
  setTranslationLanguages,
  setSteekLanguages,
  setEnglishTranslationLanguages,
  setHindiTranslationLanguages,
  setTransliterationLanguages,
  toggleMahaanKoshTooltip,
} from '@/features/actions';
import { selectItemInArray } from '@/util';
import { hasTranslationSource } from '@/util/api/shabad';
import {
  TRANSLITERATION_LANGUAGES,
  STEEK_LANGUAGES,
  ENGLISH_TRANSLATION_LANGUAGES,
  HINDI_TRANSLATION_LANGUAGES,
  TEXTS,
} from '@/constants';

interface MeaningsProps {
  className?: string;
}

// Display order for the translation language blocks (Hindi before Spanish).
const TRANSLATION_ORDER = ['punjabi', 'english', 'hindi', 'spanish'];

const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const sourceLabel = (key: string, lang?: string) => {
  const base = (TEXTS.TRANSLATION_SOURCES as Record<string, string>)[key] ?? key;
  // BaniDB appears under both English and Punjabi — disambiguate the label.
  if (key === 'BaniDB') {
    if (lang === 'english') return `${base} (EN)`;
    if (lang === 'punjabi') return `${base} (PB)`;
  }
  return base;
};

interface ChildGroup {
  options: string[];
  checked: string[];
  setter: (langs: string[]) => unknown;
}

// "Meanings" settings panel: translation sources (per language), transliteration
// languages, and the Mahankosh word-meaning toggle.
export const Meanings: React.FC<MeaningsProps> = ({ className }) => {
  const dispatch = useDispatch();
  const { shabadData } = useShabadContext();
  const gurbani = shabadData?.gurbani ?? [];

  const translationLanguages = useSelector((state: { translationLanguages: string[] }) => state.translationLanguages);
  const steekLanguages = useSelector((state: { steekLanguages: string[] }) => state.steekLanguages);
  const englishTranslationLanguages = useSelector((state: { englishTranslationLanguages: string[] }) => state.englishTranslationLanguages);
  const hindiTranslationLanguages = useSelector((state: { hindiTranslationLanguages: string[] }) => state.hindiTranslationLanguages);
  const transliterationLanguages = useSelector((state: { transliterationLanguages: string[] }) => state.transliterationLanguages);
  const mahaanKoshTooltip = useSelector((state: { mahaanKoshTooltip: boolean }) => state.mahaanKoshTooltip);

  // English sources are filtered to those actually available for this shabad.
  const availableEnglish = ENGLISH_TRANSLATION_LANGUAGES.filter((source) =>
    hasTranslationSource(gurbani, source),
  );

  // Per-language translation sources, keyed by the parent language value.
  const translationChildren: Record<string, ChildGroup> = {
    punjabi: { options: STEEK_LANGUAGES, checked: steekLanguages, setter: setSteekLanguages },
    english: { options: availableEnglish, checked: englishTranslationLanguages, setter: setEnglishTranslationLanguages },
    hindi: { options: HINDI_TRANSLATION_LANGUAGES, checked: hindiTranslationLanguages, setter: setHindiTranslationLanguages },
  };

  // No parent language checkbox anymore — toggling a source keeps the parent
  // language enabled iff it has at least one source selected.
  const toggleTranslationSource = (lang: string, child: ChildGroup, source: string) => {
    const next = selectItemInArray(source, child.checked) as string[];
    dispatch(child.setter(next));
    const enabled = translationLanguages.includes(lang);
    if (next.length > 0 && !enabled) {
      dispatch(setTranslationLanguages([...translationLanguages, lang]));
    } else if (next.length === 0 && enabled) {
      dispatch(setTranslationLanguages(translationLanguages.filter((l) => l !== lang)));
    }
  };

  // Sourceless languages (Spanish) toggle directly on translationLanguages.
  const toggleLanguage = (lang: string) =>
    dispatch(setTranslationLanguages(selectItemInArray(lang, translationLanguages) as string[]));

  // Flat list of currently-selected translation items, shown as removable
  // badges above the translation checklist.
  const selectedTranslations: { key: string; label: string; onRemove: () => void }[] = [];
  translationLanguages.forEach((lang) => {
    const child = translationChildren[lang];
    if (child) {
      child.checked.forEach((source) => {
        selectedTranslations.push({
          key: `${lang}:${source}`,
          label: sourceLabel(source, lang),
          onRemove: () => toggleTranslationSource(lang, child, source),
        });
      });
    } else {
      selectedTranslations.push({
        key: lang,
        label: titleCase(lang),
        onRemove: () => toggleLanguage(lang),
      });
    }
  });

  return (
    <div className={['meanings-settings', className].filter(Boolean).join(' ')}>
      <section className="meanings-settings__group">
        <h4 className="meanings-settings__heading">Translations</h4>
        {selectedTranslations.length > 0 && (
          <div className="meanings-settings__badges">
            {selectedTranslations.map(({ key, label, onRemove }) => (
              <Badge key={key} variant="subtle" className="meanings-settings__badge">
                <span className="meanings-settings__badge-label">{label}</span>
                <button
                  type="button"
                  className="meanings-settings__badge-close"
                  aria-label={`Remove ${label}`}
                  onClick={onRemove}
                >
                  <Icon name="x" size={12} />
                </button>
              </Badge>
            ))}
          </div>
        )}
        <div className="meanings-settings__langs">
          {TRANSLATION_ORDER.map((lang) => {
            const child = translationChildren[lang];
            // Hide a language with no available sources (e.g. English when the
            // shabad has none).
            if (child && child.options.length === 0) return null;
            return (
              <div key={lang} className="meanings-settings__lang">
                <h5 className="meanings-settings__category">{lang}</h5>
                <div className="meanings-settings__children">
                  {child ? (
                    child.options.map((source) => (
                      <Checkbox
                        key={source}
                        label={sourceLabel(source, lang)}
                        checked={child.checked.includes(source)}
                        onChange={() => toggleTranslationSource(lang, child, source)}
                      />
                    ))
                  ) : (
                    <Checkbox
                      label="Spanish"
                      checked={translationLanguages.includes(lang)}
                      onChange={() => toggleLanguage(lang)}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Divider className="meanings-settings__divider" />

      <section className="meanings-settings__group">
        <h4 className="meanings-settings__heading">Transliterations</h4>
        <div className="meanings-settings__inline">
          {TRANSLITERATION_LANGUAGES.map((lang) => (
            <Checkbox
              key={lang}
              label={titleCase(lang)}
              checked={transliterationLanguages.includes(lang)}
              onChange={() =>
                dispatch(setTransliterationLanguages(selectItemInArray(lang, transliterationLanguages) as string[]))
              }
            />
          ))}
        </div>
      </section>

      <Divider className="meanings-settings__divider" />

      <section className="meanings-settings__group meanings-settings__mahankosh">
        <Toggle
          label="Mahankosh word meaning"
          checked={mahaanKoshTooltip}
          onChange={() => dispatch(toggleMahaanKoshTooltip())}
        />
      </section>
    </div>
  );
};
