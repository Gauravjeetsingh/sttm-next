'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Toggle, Range, SimpleSelect } from '@sikhi-ui/core';

import {
  toggleLarivaarOption,
  toggleLarivaarAssistOption,
  toggleVisraams,
  setVisraamStyle,
  toggleCenterAlignOption,
  changeFont,
  setLineHeight,
  setFontSize,
  setTranslationFontSize,
  setTransliterationFontSize,
} from '@/features/actions';
import { FONT_OPTIONS, VISRAAM } from '@/constants';

interface DisplayProps {
  className?: string;
}

const fontOptions = Object.entries(FONT_OPTIONS).map(([value, label]) => ({ value, label }));

const VISRAAM_STYLE_LABELS: Record<string, string> = {
  'colored-words': 'Colored Words',
  'gradient-bg': 'Gradient',
};
const visraamStyleOptions = Object.keys(VISRAAM.TYPES).map((value) => ({
  value,
  label: VISRAAM_STYLE_LABELS[value] ?? value,
}));

// "Display" settings panel: Gurmukhi options on the left, text-style controls
// on the right.
export const Display: React.FC<DisplayProps> = ({ className }) => {
  const dispatch = useDispatch();
  const larivaar = useSelector((state: { larivaar: boolean }) => state.larivaar);
  const larivaarAssist = useSelector((state: { larivaarAssist: boolean }) => state.larivaarAssist);
  const visraams = useSelector((state: { visraams: boolean }) => state.visraams);
  const visraamStyle = useSelector((state: { visraamStyle: string }) => state.visraamStyle);
  const centerAlignGurbani = useSelector((state: { centerAlignGurbani: boolean }) => state.centerAlignGurbani);
  const fontFamily = useSelector((state: { fontFamily: string }) => state.fontFamily);
  const lineHeight = useSelector((state: { lineHeight: number }) => state.lineHeight);
  const fontSize = useSelector((state: { fontSize: number }) => state.fontSize);
  const translationFontSize = useSelector((state: { translationFontSize: number }) => state.translationFontSize);
  const transliterationFontSize = useSelector((state: { transliterationFontSize: number }) => state.transliterationFontSize);

  return (
    <div className={['display-settings', className].filter(Boolean).join(' ')}>
      <section className="display-settings__section">
        <h4 className="display-settings__heading">Gurmukhi</h4>
        <Toggle
          label="Larivaar"
          checked={larivaar}
          onChange={() => dispatch(toggleLarivaarOption())}
        />
        <Toggle
          label="Larivaar Assist"
          checked={larivaarAssist}
          onChange={() => dispatch(toggleLarivaarAssistOption())}
        />
        <Toggle
          label="Vishraam"
          checked={visraams}
          onChange={() => dispatch(toggleVisraams())}
        />
        <div className="display-settings__row">
          <label className="display-settings__label" htmlFor="display-vishraam-style">
            Vishraam Style
          </label>
          <SimpleSelect
            id="display-vishraam-style"
            variant="bordered"
            options={visraamStyleOptions}
            value={visraamStyle}
            onChange={(e) => dispatch(setVisraamStyle(e.target.value))}
          />
        </div>
      </section>

      <section className="display-settings__section">
        <h4 className="display-settings__heading">Text Style</h4>

        <div className="display-settings__row">
          <label className="display-settings__label" htmlFor="display-font-style">
            Font Style
          </label>
          <SimpleSelect
            id="display-font-style"
            variant="bordered"
            options={fontOptions}
            value={fontFamily}
            onChange={(e) => dispatch(changeFont(e.target.value))}
          />
        </div>

        <div className="display-settings__row">
          <span className="display-settings__label">Line Gap</span>
          <Range
            value={lineHeight}
            min={1.2}
            max={2}
            step={0.2}
            onChange={(value) => dispatch(setLineHeight(value))}
            aria-label="Line gap"
          />
        </div>

        <Toggle
          label="Center align"
          checked={centerAlignGurbani}
          onChange={() => dispatch(toggleCenterAlignOption())}
        />

        <div className="display-settings__row">
          <span className="display-settings__label">Gurbani Text Size</span>
          <Range
            value={fontSize}
            min={16}
            max={48}
            step={4}
            onChange={(value) => dispatch(setFontSize(value))}
            aria-label="Gurbani text size"
          />
        </div>

        <div className="display-settings__row">
          <span className="display-settings__label">Translation Size</span>
          <Range
            value={translationFontSize}
            min={12}
            max={36}
            step={4}
            onChange={(value) => dispatch(setTranslationFontSize(value))}
            aria-label="Translation size"
          />
        </div>

        <div className="display-settings__row">
          <span className="display-settings__label">Transliteration Size</span>
          <Range
            value={transliterationFontSize}
            min={12}
            max={36}
            step={4}
            onChange={(value) => dispatch(setTransliterationFontSize(value))}
            aria-label="Transliteration size"
          />
        </div>
      </section>
    </div>
  );
};
