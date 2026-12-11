import React, { useEffect } from 'react';
import { useAppSelector } from '@/features/store/hooks';
import { GlobalHotKeys } from 'react-hotkeys';
import { Divider } from '@khalisfoundation/sikhi-ui';

import Meta from '@/components/Meta';
import ProgressBar from '@/components/ProgressBar';
import Baani from '@/components/Baani';
import { useShabadContext } from '@/hooks';

import { ViewerShortcuts, ViewerShortcutHanders } from '../../Shortcuts';

type ShabadContentType = 'shabad' | 'ang' | 'hukamnama' | 'sync';

interface ListOfShabadsProps {
  shabads: any[];
  highlights: string;
  type: ShabadContentType;
  hideMeta?: boolean;
  showFullScreen?: boolean;
}

const ListOfShabads: React.FC<ListOfShabadsProps> = ({
  shabads,
  highlights,
  type,
  hideMeta = false,
  showFullScreen,
}) => {
  // Display settings from Redux
  const splitView = useAppSelector((state) => state.splitView);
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
  const readingMode = useAppSelector((state) => state.readingMode);
  const visraams = useAppSelector((state) => state.visraams);
  const visraamStyle = useAppSelector((state) => state.visraamStyle);

  const baniProps = {
    showVerseNotes: true,
    type,
    splitView,
    translationLanguages,
    transliterationLanguages,
    steekLanguages,
    englishTranslationLanguages,
    hindiTranslationLanguages,
    larivaarAssist,
    larivaar,
    unicode,
    fontSize,
    lineHeight,
    transliterationFontSize,
    translationFontSize,
    fontFamily,
    centerAlignGurbani,
    visraams,
    visraamStyle,
    showFullScreen,
  };

  const { setShabadData } = useShabadContext();

  // Publish the whole Multi View to the shared shabad context so the layout's
  // full-screen (Present) shows every shabad's verses in sequence, and the
  // layout header (ShabadMeta) is suppressed via `isMultiView` — ListOfShabads
  // renders its own per-shabad Meta above. Without this the context kept the
  // previously-viewed single shabad, so full-screen showed one shabad and a
  // stale header stacked on the first shabad (#153). Clear on unmount so the
  // next single shabad isn't shadowed by it.
  useEffect(() => {
    const allVerses = shabads.flatMap((shabad) => shabad?.verses ?? []);
    setShabadData({
      type,
      info: null,
      gurbani: allVerses,
      isMultiView: true,
      // Keep each shabad as its own group so full-screen (Present) can render a
      // header + divider between them, rather than one continuous run of verses.
      multiViewShabads: shabads.map((shabad) => ({
        info: shabad?.shabadInfo,
        nav: shabad?.navigation,
        verses: shabad?.verses ?? [],
      })),
    });
    return () => setShabadData(null);
  }, [shabads, type, setShabadData]);

  const isShowMetaData = hideMeta === false;
  const highlightsArray = highlights.split(',');

  return (
    <GlobalHotKeys
      keyMap={ViewerShortcuts}
      handlers={ViewerShortcutHanders}
    >
      <>
        {shabads.map(({ shabadInfo: info, navigation: nav, verses: gurbani }, index) => {
          const highlight = parseInt(highlightsArray[index], 10);
          return (
            <React.Fragment key={index}>
              {/* Separate consecutive shabads so each is easy to tell apart. */}
              {index > 0 && (
                <Divider variant="fade" className="list-of-shabads__divider" />
              )}
              {isShowMetaData && (
                <Meta
                  isArrowsHidden={true}
                  isUnicode={unicode}
                  info={info}
                  nav={nav}
                  type={type}
                  translationLanguages={translationLanguages}
                  transliterationLanguages={transliterationLanguages}
                />
              )}
              <div id="shabad" className={`shabad display display-${type}`}>
                <div className="shabad-container">
                  <Baani
                    {...baniProps}
                    isScroll={false}
                    gurbani={gurbani}
                    highlight={highlight}
                    sgBaaniLength={sgBaaniLength}
                    isSundarGutkaRoute={false}
                    isParagraphMode={false}
                    isReadingMode={readingMode}
                  />
                </div>
              </div>
            </React.Fragment>
          );
        })}
        <ProgressBar />
      </>
    </GlobalHotKeys>
  );
};

export default ListOfShabads;
