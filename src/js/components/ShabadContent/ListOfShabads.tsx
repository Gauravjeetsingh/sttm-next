import React from 'react';
import { useAppSelector } from '@/features/store/hooks';
import { useSelector } from 'react-redux';
import { GlobalHotKeys } from 'react-hotkeys';
import { Divider } from '@sikhi-ui/core';

import Meta from '@/components/Meta';
import ProgressBar from '@/components/ProgressBar';
import Baani from '@/components/Baani';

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

  const isShowMetaData = hideMeta === false;
  const highlightsArray = highlights.split(',');

  return (
    <GlobalHotKeys
      keyMap={ViewerShortcuts}
      handlers={ViewerShortcutHanders}
      root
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
