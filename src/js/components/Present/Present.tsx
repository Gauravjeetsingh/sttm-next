'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useAppSelector } from '@/features/store/hooks';
import { usePathname } from 'next/navigation';
import { PrimaryButton, Icon, Tooltip, cn } from '@sikhi-ui/core';

import Baani from '@/components/Baani';
import { Meanings, Display } from '@/components/ShabadSettings';
import { useShabadContext } from '@/hooks';
import { toggleSettingsPanel } from '@/features/actions';
import { ROUTES } from '@/routes';
import { SG_BAANIS_LENGTH_TO_EXISTS_MAP } from '@/constants';

// How long the top bar / verse counter stay visible after the last mouse
// move or key press, before fading out.
const IDLE_DELAY_MS = 3000;

// Mirrors Baani's own (unexported) Sundar-Gutka bani-length filter, so the
// verse count/index here always matches what Baani itself renders.
function filterGurbaniOnSgBaaniLength<T extends Record<string, unknown>>(
  gurbani: T[],
  sgBaaniLength: string | null,
): T[] {
  const key = sgBaaniLength
    ? (SG_BAANIS_LENGTH_TO_EXISTS_MAP as Record<string, string>)[sgBaaniLength]
    : undefined;
  return key ? gurbani.filter((verse) => !!verse[key]) : gurbani;
}

// Visible immediately, then hides after IDLE_DELAY_MS of no mouse movement
// or key press; any movement/press shows it again and resets the timer.
function useControlsVisible(active: boolean): boolean {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!active) return undefined;

    let timer: ReturnType<typeof setTimeout>;
    const show = () => {
      setVisible(true);
      clearTimeout(timer);
      timer = setTimeout(() => setVisible(false), IDLE_DELAY_MS);
    };

    show();
    window.addEventListener('mousemove', show);
    window.addEventListener('keydown', show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('mousemove', show);
      window.removeEventListener('keydown', show);
    };
  }, [active]);

  return visible;
}

// Fullscreen "present" mode: one verse at a time, arrow-key navigation, and
// an auto-hiding top bar (Meanings/Display/All Options) + bottom slide
// counter. Mounted by BaaniPageLayout whenever `fullScreenMode` is on —
// entering fullscreen (via the Actions "Present" button or the floating
// maximize button) always starts back at the shabad's first verse.
export const Present: React.FC = () => {
  const dispatch = useDispatch();
  const pathname = usePathname() ?? '';
  const { shabadData } = useShabadContext();
  const isSundarGutkaRoute = pathname.includes(ROUTES.SUNDAR_GUTKA);

  const translationLanguages = useAppSelector((state) => state.translationLanguages);
  const transliterationLanguages = useAppSelector((state) => state.transliterationLanguages);
  const steekLanguages = useAppSelector((state) => state.steekLanguages);
  const englishTranslationLanguages = useAppSelector((state) => state.englishTranslationLanguages);
  const hindiTranslationLanguages = useAppSelector((state) => state.hindiTranslationLanguages);
  const larivaarAssist = useAppSelector((state) => state.larivaarAssist);
  const larivaar = useAppSelector((state) => state.larivaar);
  const unicode = useAppSelector((state) => state.unicode);
  const fontSize = useAppSelector((state) => state.fontSize);
  const lineHeight = useAppSelector((state) => state.lineHeight);
  const transliterationFontSize = useAppSelector((state) => state.transliterationFontSize);
  const translationFontSize = useAppSelector((state) => state.translationFontSize);
  const fontFamily = useAppSelector((state) => state.fontFamily);
  const centerAlignGurbani = useAppSelector((state) => state.centerAlignGurbani);
  const sgBaaniLength = useAppSelector((state) => state.sgBaaniLength);
  const visraams = useAppSelector((state) => state.visraams);
  const visraamStyle = useAppSelector((state) => state.visraamStyle);
  const showSettingsPanel = useAppSelector((state) => state.showSettingsPanel);

  const verses = useMemo(() => {
    const raw = shabadData?.gurbani ?? [];
    return isSundarGutkaRoute ? filterGurbaniOnSgBaaniLength(raw, sgBaaniLength) : raw;
  }, [shabadData?.gurbani, isSundarGutkaRoute, sgBaaniLength]);

  // Always the first verse on mount — Present remounts fresh each time
  // fullscreen is entered (see BaaniPageLayout), so this never needs a reset
  // effect for a shabad change mid-session.
  const [verseIndex, setVerseIndex] = useState(0);
  const total = verses.length;
  const hasPrevious = verseIndex > 0;
  const hasNext = verseIndex < total - 1;

  const goToPrevious = useCallback(() => setVerseIndex((i) => Math.max(0, i - 1)), []);
  const goToNext = useCallback(() => setVerseIndex((i) => Math.min(total - 1, i + 1)), [total]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goToPrevious();
      else if (e.key === 'ArrowRight') goToNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToPrevious, goToNext]);

  const controlsVisible = useControlsVisible(total > 0);
  const [openPopup, setOpenPopup] = useState<'meanings' | 'display' | null>(null);

  if (!shabadData || total === 0) return null;

  const currentVerseId = verses[verseIndex]?.verseId;

  return (
    <div className="present-overlay">
      <div
        className={cn(
          // shabad-settings gives the buttons the exact same styling (accent
          // color, open-state background, dark-mode borders, etc.) as the
          // normal (non-fullscreen) settings bar — see _shabad-settings.scss.
          'shabad-settings',
          'present-overlay__topbar',
          controlsVisible && 'present-overlay__topbar--visible',
        )}
      >
        {/* shabad-settings__left: same grouping wrapper as the normal bar,
            so `justify-content: space-between` on the row above (inherited
            from `shabad-settings`) hugs this one group to the left instead
            of spreading the three buttons apart. */}
        <div className="shabad-settings__left">
          <Tooltip
            trigger="click"
            position="bottom-start"
            showClose
            showArrow={false}
            maxWidth={720}
            onOpenChange={(o) => setOpenPopup(o ? 'meanings' : null)}
            content={
              <div className="shabad-settings__popup">
                <Meanings />
              </div>
            }
          >
            <PrimaryButton
              variant="outline"
              size="sm"
              shape="rounded-sm"
              className={openPopup === 'meanings' ? 'shabad-settings__btn--open' : undefined}
              leftIcon={<Icon name="meanings" className="settings-icon--meanings" />}
            >
              Meanings
            </PrimaryButton>
          </Tooltip>

          <Tooltip
            trigger="click"
            position="bottom-start"
            showClose
            showArrow={false}
            maxWidth={560}
            onOpenChange={(o) => setOpenPopup(o ? 'display' : null)}
            content={
              <div className="shabad-settings__popup">
                <Display />
              </div>
            }
          >
            <PrimaryButton
              variant="outline"
              size="sm"
              shape="rounded-sm"
              className={openPopup === 'display' ? 'shabad-settings__btn--open' : undefined}
              leftIcon={<Icon name="font-size" className="settings-icon--display" />}
            >
              Display
            </PrimaryButton>
          </Tooltip>

          <PrimaryButton
            variant="outline"
            size="sm"
            shape="rounded-sm"
            className={showSettingsPanel ? 'shabad-settings__btn--open' : undefined}
            leftIcon={<Icon name="config" className="sui-icon--base" />}
            onClick={() => dispatch(toggleSettingsPanel())}
          >
            All Options
          </PrimaryButton>
        </div>
      </div>

      <div className="present-overlay__stage">
        <Baani
          gurbani={verses}
          type={shabadData.type}
          highlight={currentVerseId}
          splitView={false}
          showFullScreen
          isParagraphMode={false}
          isSundarGutkaRoute={isSundarGutkaRoute}
          isReadingMode={false}
          sgBaaniLength={sgBaaniLength}
          larivaarAssist={larivaarAssist}
          larivaar={larivaar}
          unicode={unicode}
          fontSize={fontSize}
          lineHeight={lineHeight}
          fontFamily={fontFamily}
          translationFontSize={translationFontSize}
          transliterationFontSize={transliterationFontSize}
          centerAlignGurbani={centerAlignGurbani}
          transliterationLanguages={transliterationLanguages}
          translationLanguages={translationLanguages}
          englishTranslationLanguages={englishTranslationLanguages}
          hindiTranslationLanguages={hindiTranslationLanguages}
          steekLanguages={steekLanguages}
          visraams={visraams}
          visraamStyle={visraamStyle}
          isScroll={false}
        />
      </div>

      <div
        className={cn(
          'present-overlay__footer',
          controlsVisible && 'present-overlay__footer--visible',
        )}
      >
        <PrimaryButton
          mode="icon"
          shape="circle"
          size="sm"
          variant="ghost"
          aria-label="Previous verse"
          disabled={!hasPrevious}
          onClick={goToPrevious}
        >
          <Icon name="chevron-left" className="sui-icon--base" />
        </PrimaryButton>
        <span className="present-overlay__counter">
          {verseIndex + 1}/{total}
        </span>
        <PrimaryButton
          mode="icon"
          shape="circle"
          size="sm"
          variant="ghost"
          aria-label="Next verse"
          disabled={!hasNext}
          onClick={goToNext}
        >
          <Icon name="chevron-right" className="sui-icon--base" />
        </PrimaryButton>
      </div>
    </div>
  );
};

export default Present;
