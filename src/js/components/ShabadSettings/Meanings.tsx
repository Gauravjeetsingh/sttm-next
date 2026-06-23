'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Checkbox, Toggle } from '@sikhi-ui/core';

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
  TRANSLATION_LANGUAGES,
  TRANSLITERATION_LANGUAGES,
  STEEK_LANGUAGES,
  ENGLISH_TRANSLATION_LANGUAGES,
  HINDI_TRANSLATION_LANGUAGES,
  TEXTS,
} from '@/constants';

interface MeaningsProps {
  className?: string;
}

const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const sourceLabel = (key: string) =>
  (TEXTS.TRANSLATION_SOURCES as Record<string, string>)[key] ?? key;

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

  return (
    <div className={['meanings-settings', className].filter(Boolean).join(' ')}>
      <section className="meanings-settings__group">
        <h4 className="meanings-settings__heading">Translations</h4>
        {TRANSLATION_LANGUAGES.map((lang) => {
          const child = translationChildren[lang];
          return (
            <div key={lang} className="meanings-settings__lang">
              <Checkbox
                label={titleCase(lang)}
                checked={translationLanguages.includes(lang)}
                onChange={() =>
                  dispatch(setTranslationLanguages(selectItemInArray(lang, translationLanguages) as string[]))
                }
              />
              {child && child.options.length > 0 && (
                <div className="meanings-settings__children">
                  {child.options.map((source) => (
                    <Checkbox
                      key={source}
                      label={sourceLabel(source)}
                      checked={child.checked.includes(source)}
                      onChange={() =>
                        dispatch(child.setter(selectItemInArray(source, child.checked) as string[]))
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section className="meanings-settings__group">
        <h4 className="meanings-settings__heading">Transliterations</h4>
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
      </section>

      <section className="meanings-settings__group">
        <Toggle
          label="Mahankosh word meaning"
          checked={mahaanKoshTooltip}
          onChange={() => dispatch(toggleMahaanKoshTooltip())}
        />
      </section>
    </div>
  );
};
