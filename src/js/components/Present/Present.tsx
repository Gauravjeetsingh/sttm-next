'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useAppSelector } from '@/features/store/hooks';
import { usePathname, useSearchParams } from 'next/navigation';
import { PrimaryButton, Icon, Tooltip, cn } from '@khalisfoundation/sikhi-ui';

import Baani from '@/components/Baani';
import { Meanings, Display } from '@/components/ShabadSettings';
import { ShabadNavArrowLeft, ShabadNavArrowRight } from '@/components/ShabadNavArrows';
import { useShabadContext, useShabadNavigation } from '@/hooks';
import { toggleSettingsPanel, setFullScreenMode } from '@/features/actions';
import { toggleFullScreenMode } from '@/util';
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

// Fullscreen "present" mode: the whole shabad at once (not one verse at a
// time), arrow-key/footer navigation between adjacent shabads, and an
// auto-hiding top bar (Meanings/Display/All Options). Mounted by
// BaaniPageLayout whenever `fullScreenMode` is on — entering fullscreen (via
// the Actions "Present" button or the floating maximize button) shows the
// shabad currently open.
export const Present: React.FC = () => {
  const dispatch = useDispatch();
  const pathname = usePathname() ?? '';
  const searchParams = useSearchParams();
  const shabadId = searchParams.get('id') ?? '';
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

  const total = verses.length;
  // Previous/next SHABAD (not verse) — fullScreenMode is plain redux state,
  // untouched by route changes, so goToPrevious/goToNext (a router.push to
  // the adjacent shabad's id) keeps Present mounted and open across the nav.
  const { hasPrevious, hasNext, goToPrevious, goToNext } = useShabadNavigation(shabadId);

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

  // Mirrors the Actions "Present" button's enter path (see
  // ShabadSettings/Actions.tsx) in reverse: drop the redux flag and exit the
  // native Fullscreen API / body class together.
  const handleExit = () => {
    dispatch(setFullScreenMode(false));
    toggleFullScreenMode(false);
  };

  if (!shabadData || total === 0) return null;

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

      {/* Outside the topbar (which fades on idle) and pinned to the page's own
          top-right corner, so it's reachable at all times, not just while the
          rest of the controls are visible. */}
      <PrimaryButton
        className="present-overlay__exit"
        variant="secondary"
        mode="icon"
        shape="circle"
        size="sm"
        aria-label="Exit presentation"
        onClick={handleExit}
      >
        <Icon name="x" className="sui-icon--base" />
      </PrimaryButton>

      <div className="present-overlay__stage">
        <Baani
          gurbani={verses}
          type={shabadData.type}
          highlight={undefined}
          splitView={false}
          showFullScreen={false}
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
        />

        {/* Inline at the end of the shabad's own content (scrolls with it),
            not a floating/fixed bar — reached naturally once you've read to
            the end, rather than hovering over the reading area at all times. */}
        <div className="present-overlay__nav">
          <ShabadNavArrowLeft
            hasPrevious={hasPrevious}
            onPrevious={goToPrevious}
            previousLabel="Previous Shabad"
          />
          <ShabadNavArrowRight
            hasNext={hasNext}
            onNext={goToNext}
            nextLabel="Next Shabad"
          />
        </div>
      </div>
    </div>
  );
};

export default Present;
