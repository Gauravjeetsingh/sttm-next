'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Toggle, Range, SimpleSelect, Icon, PrimaryButton, Divider, Checkbox, ButtonCard } from '@khalisfoundation/sikhi-ui';

import {
  toggleLarivaarOption,
  toggleLarivaarAssistOption,
  toggleVisraams,
  setVisraamStyle,
  setCenterAlignOption,
  setRightAlignOption,
  changeFont,
  setLineHeight,
  setFontSize,
  setTranslationFontSize,
  setTransliterationFontSize,
} from '@/features/actions';
import { FONT_OPTIONS, VISRAAM } from '@/constants';
import { ShabadWidthSetting } from './ShabadWidthSetting';

interface DisplayProps {
  className?: string;
}

const fontOptions = Object.entries(FONT_OPTIONS).map(([value, label]) => ({ value, label }));

// Step used by the −/+ text-size controls.
const SIZE_STEP = 4;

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
  const rightAlignGurbani = useSelector((state: { rightAlignGurbani: boolean }) => state.rightAlignGurbani);
  const align = rightAlignGurbani ? 'right' : centerAlignGurbani ? 'center' : 'left';
  const fontFamily = useSelector((state: { fontFamily: string }) => state.fontFamily);
  const lineHeight = useSelector((state: { lineHeight: number }) => state.lineHeight);
  const fontSize = useSelector((state: { fontSize: number }) => state.fontSize);
  const translationFontSize = useSelector((state: { translationFontSize: number }) => state.translationFontSize);
  const transliterationFontSize = useSelector((state: { transliterationFontSize: number }) => state.transliterationFontSize);

  return (
    <div className={['display-settings', className].filter(Boolean).join(' ')}>
      <section className="display-settings__section">
        <h4 className="display-settings__heading">Gurmukhi</h4>
        <div className="display-settings__blocks">
          <div className="display-settings__block display-settings__block--larivaar">
            <div
              className="display-settings__block-row display-settings__block-row--clickable"
              onClick={() => dispatch(toggleLarivaarOption())}
            >
              <div className="display-settings__block-header">
                <span className="display-settings__block-label">Larivaar</span>
                <span onClick={(e) => e.stopPropagation()}>
                  <Toggle checked={larivaar} size="md" onChange={() => dispatch(toggleLarivaarOption())} />
                </span>
              </div>
              <div className="display-settings__larivaar-samples">
                <span className="display-settings__larivaar-sample--joined">ਲਵ</span>
                <span className="display-settings__larivaar-sample--spaced">ਲ ਵ</span>
              </div>
            </div>
            {/* Larivaar Assist only applies when Larivaar is on. Same card as
                Larivaar, in a second row, so it reads as a sub-setting rather
                than a separate category. Selected as a button (like the
                Meanings translation-source cards) rather than a toggle. */}
            {larivaar && (
              <div className="display-settings__block-row">
                <ButtonCard
                  type="button"
                  aria-pressed={larivaarAssist}
                  className={[
                    'display-settings__assist-card',
                    larivaarAssist && 'display-settings__assist-card--selected',
                  ].filter(Boolean).join(' ')}
                  onClick={() => dispatch(toggleLarivaarAssistOption())}
                >
                  <span className="display-settings__assist-card-status" aria-hidden="true">
                    {larivaarAssist && <Icon name="check" size={10} stroke="3" />}
                  </span>
                  <span className="display-settings__larivaar-samples">
                    <span className="display-settings__larivaar-sample--spaced">ਲ</span>
                    <span className="display-settings__larivaar-sample--joined">ਵ</span>
                  </span>
                  <span className="display-settings__assist-card-label">Larivaar Assist</span>
                </ButtonCard>
              </div>
            )}
          </div>

          <div className="display-settings__block display-settings__block--stacked">
            <div
              className="display-settings__block-row display-settings__block-row--clickable display-settings__block-row--inline"
              onClick={() => dispatch(toggleVisraams())}
            >
              <span className="display-settings__block-label">Vishraam</span>
              <span onClick={(e) => e.stopPropagation()}>
                <Toggle checked={visraams} size="md" onChange={() => dispatch(toggleVisraams())} />
              </span>
            </div>
            {/* Vishraam Style only applies when Vishraam is on. Same card as
                Vishraam, in a second row, so it reads as a sub-setting rather
                than a separate category. */}
            {visraams && (
              <div className="display-settings__block-row">
                <span className="display-settings__block-label">Vishraam Style</span>
                <div className="display-settings__vishraam-styles">
                  {visraamStyleOptions.map((opt) => (
                    <Checkbox
                      key={opt.value}
                      checked={visraamStyle === opt.value}
                      onChange={() => dispatch(setVisraamStyle(opt.value))}
                      aria-label={opt.label}
                      label={
                        <span
                          className={`display-settings__vishraam-sample display-settings__vishraam-sample--${opt.value}`}
                        >
                          ਲਵ
                        </span>
                      }
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <Divider className="display-settings__divider" />

      <section className="display-settings__section">
        <h4 className="display-settings__heading">Text Style</h4>

        <div className="display-settings__row">
          <label className="display-settings__label" htmlFor="display-font-style">
            Font Style
          </label>
          <SimpleSelect
            id="display-font-style"
            variant="bordered"
            shape="rounded"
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

        <div className="display-settings__row">
          <span className="display-settings__label">Align</span>
          <div className="display-settings__align">
            <PrimaryButton
              variant={align === 'left' ? 'light' : 'plain'}
              mode="icon"
              position="left"
              size="sm"
              aria-pressed={align === 'left'}
              aria-label="Left align"
              onClick={() => {
                dispatch(setCenterAlignOption(false));
                dispatch(setRightAlignOption(false));
              }}
            >
              <Icon name="text-align-left" />
            </PrimaryButton>
            <PrimaryButton
              variant={align === 'center' ? 'light' : 'plain'}
              mode="icon"
              position="middle"
              size="sm"
              aria-pressed={align === 'center'}
              aria-label="Center align"
              onClick={() => dispatch(setCenterAlignOption(true))}
            >
              <Icon name="text-align-center" />
            </PrimaryButton>
            <PrimaryButton
              variant={align === 'right' ? 'light' : 'plain'}
              mode="icon"
              position="right"
              size="sm"
              aria-pressed={align === 'right'}
              aria-label="Right align"
              onClick={() => dispatch(setRightAlignOption(true))}
            >
              <Icon name="text-align-right" />
            </PrimaryButton>
          </div>
        </div>

        <ShabadWidthSetting />

        {[
          { label: 'Gurbani Text Size', value: fontSize, min: 16, max: 48, set: setFontSize },
          { label: 'Translation Size', value: translationFontSize, min: 12, max: 36, set: setTranslationFontSize },
          { label: 'Transliteration Size', value: transliterationFontSize, min: 12, max: 36, set: setTransliterationFontSize },
        ].map(({ label, value, min, max, set }) => (
          <div key={label} className="display-settings__row">
            <span className="display-settings__label">{label}</span>
            <div className="display-settings__stepper">
              <PrimaryButton
                variant="light"
                mode="icon"
                position="left"
                size="sm"
                aria-label={`Decrease ${label}`}
                disabled={value <= min}
                onClick={() => dispatch(set(Math.max(min, value - SIZE_STEP)))}
              >
                <Icon name="minus" />
              </PrimaryButton>
              <PrimaryButton
                variant="light"
                mode="icon"
                position="right"
                size="sm"
                aria-label={`Increase ${label}`}
                disabled={value >= max}
                onClick={() => dispatch(set(Math.min(max, value + SIZE_STEP)))}
              >
                <Icon name="plus" />
              </PrimaryButton>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
