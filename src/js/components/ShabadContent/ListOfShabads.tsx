import React from 'react';
import { useSelector } from 'react-redux';
import { GlobalHotKeys } from 'react-hotkeys';

import Controls, { supportedMedia } from '@/components/Controls';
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
  hideControls?: boolean;
  controlProps?: Record<string, any>;
  showFullScreen?: boolean;
}

const ListOfShabads: React.FC<ListOfShabadsProps> = ({
  shabads,
  highlights,
  type,
  hideMeta = false,
  hideControls = false,
  controlProps = {},
  showFullScreen,
}) => {
  // Display settings from Redux
  const splitView = useSelector((state: any) => state.splitView);
  const translationLanguages = useSelector((state: any) => state.translationLanguages);
  const transliterationLanguages = useSelector((state: any) => state.transliterationLanguages);
  const steekLanguages = useSelector((state: any) => state.steekLanguages);
  const englishTranslationLanguages = useSelector((state: any) => state.englishTranslationLanguages);
  const hindiTranslationLanguages = useSelector((state: any) => state.hindiTranslationLanguages);
  const larivaarAssist = useSelector((state: any) => state.larivaarAssist);
  const larivaar = useSelector((state: any) => state.larivaar);
  const unicode = useSelector((state: any) => state.unicode);
  const fontSize = useSelector((state: any) => state.fontSize);
  const lineHeight = useSelector((state: any) => state.lineHeight);
  const transliterationFontSize = useSelector((state: any) => state.transliterationFontSize);
  const translationFontSize = useSelector((state: any) => state.translationFontSize);
  const fontFamily = useSelector((state: any) => state.fontFamily);
  const centerAlignGurbani = useSelector((state: any) => state.centerAlignGurbani);
  const sgBaaniLength = useSelector((state: any) => state.sgBaaniLength);
  const readingMode = useSelector((state: any) => state.readingMode);
  const visraams = useSelector((state: any) => state.visraams);
  const visraamStyle = useSelector((state: any) => state.visraamStyle);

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
  const isShowControls = hideControls === false;
  const highlightsArray = highlights.split(',');

  return (
    <GlobalHotKeys
      keyMap={ViewerShortcuts}
      handlers={ViewerShortcutHanders}
      root
    >
      <>
        {isShowControls && (
          <Controls
            media={supportedMedia.filter(m => m !== 'addShabad')}
            {...controlProps}
          />
        )}

        {shabads.map(({ shabadInfo: info, navigation: nav, verses: gurbani }, index) => {
          const highlight = parseInt(highlightsArray[index], 10);
          return (
            <React.Fragment key={index}>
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
