import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useRouter, usePathname } from 'next/navigation';
import { GlobalHotKeys } from 'react-hotkeys';

import FootNav from '@/components/FootNav';
import Baani from '@/components/Baani';
import RelatedShabads from '@/components/RelatedShabads';
import { ShabadNavArrowLeft, ShabadNavArrowRight } from '@/components/ShabadNavArrows';
import { MultiPageBaani } from './MultiPageBaani';
import { useShabadContext } from '@/hooks';

import {
  getShabadId,
  toAngURL,
} from '@/util';
import { MAX_ANGS } from '@/constants';
import { ROUTES } from '@/routes';
import { ViewerShortcuts, ViewerShortcutHanders } from '../../Shortcuts';
import { Divider } from '@sikhi-ui/core';

type ShabadContentType = 'shabad' | 'ang' | 'hukamnama' | 'sync';

interface ShabadContentProps {
  gurbani?: any[];
  highlight?: string | number;
  type: ShabadContentType;
  hideAddButton?: boolean;
  info: any;
  nav?: {
    previous?: number | string;
    next?: number | string;
  };
  pages?: any[];
  isLoadingContent?: boolean;
  isMultiPage?: boolean;
  random?: boolean;
  showFullScreen?: boolean;
  isAskQuestion?: boolean;
  navArrows?: {
    hasPrevious: boolean;
    hasNext: boolean;
    onPrevious: () => void;
    onNext: () => void;
    previousLabel?: string;
    nextLabel?: string;
  };
}

const ShabadContent: React.FC<ShabadContentProps> = ({
  gurbani,
  highlight,
  type,
  hideAddButton = true,
  info,
  nav = {},
  pages,
  isLoadingContent,
  isMultiPage,
  random = false,
  showFullScreen,
  isAskQuestion,
  navArrows,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const { setShabadData } = useShabadContext();

  // Provide shabad data to context so toolbar can consume it
  useEffect(() => {
    if (gurbani && info) {
      setShabadData({
        type,
        info,
        gurbani,
        highlight: isAskQuestion ? undefined : highlight,
        hideAddButton,
        nav,
        isMultiPage,
      });
    }
  }, [type, info, gurbani, highlight, isAskQuestion, hideAddButton]);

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
  const paragraphMode = useSelector((state: any) => state.paragraphMode);
  const sgBaaniLength = useSelector((state: any) => state.sgBaaniLength);
  const fullScreenMode = useSelector((state: any) => state.fullScreenMode);
  const readingMode = useSelector((state: any) => state.readingMode);
  const visraams = useSelector((state: any) => state.visraams);
  const visraamStyle = useSelector((state: any) => state.visraamStyle);

  const baniProps = {
    info,
    highlight,
    gurbani,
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
    hideAddButton,
  };

  const getContinueButton = () => {
    if (!pages || pages.length === 0) return null;

    const lastPage = pages[pages.length - 1];
    const lastAng = lastPage.source.pageNo;
    const source = lastPage.source.sourceId;
    const isMaxAngsReached = lastAng === (MAX_ANGS[source] || MAX_ANGS['G']);

    if (isMaxAngsReached) return null;

    const newUrl = toAngURL({
      ang: lastAng + 1,
      source,
      highlight: undefined,
    });

    const loadNextAng = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      router.push(newUrl);
    };

    return (
      <div className="continue">
        <button className="btn btn-primary" onClick={loadNextAng}>
          Load next ang
        </button>
      </div>
    );
  };

  if (random) {
    router.replace(`${ROUTES.SHABAD}?id=${getShabadId(info)}`);
    return null;
  }

  const isSundarGutkaRoute = pathname.includes(ROUTES.SUNDAR_GUTKA);
  const isAmritKeertanRoute = pathname.includes(ROUTES.AMRIT_KEERTAN);
  const isParagraphMode = paragraphMode && isSundarGutkaRoute;
  const isShowFooterNav = !isMultiPage && type !== 'shabad' && type !== 'ang' && type !== 'hukamnama';
  const isShowRelatedShabads = !isAmritKeertanRoute && !isSundarGutkaRoute && !fullScreenMode;

  return (
    <GlobalHotKeys
      keyMap={ViewerShortcuts}
      handlers={ViewerShortcutHanders}
      root
    >
      <>
        <div id="shabad" className={`shabad display display-${type}`}>
          <div className="shabad-container">
            {isMultiPage ? (
              <>
                <MultiPageBaani
                  {...baniProps}
                  pages={pages}
                  isParagraphMode={isParagraphMode}
                  isReadingMode={readingMode}
                />
                {getContinueButton()}
              </>
            ) : (
              <Baani
                {...baniProps}
                sgBaaniLength={sgBaaniLength}
                isSundarGutkaRoute={isSundarGutkaRoute}
                isParagraphMode={isParagraphMode}
                isReadingMode={readingMode}
              />
            )}
            {isLoadingContent && <div className="spinner" />}

            {isShowFooterNav && <FootNav info={info} type={type} nav={nav} />}

            {navArrows && (
              <div className="shabad-content-viewer__nav">
                <ShabadNavArrowLeft
                  hasPrevious={navArrows.hasPrevious}
                  onPrevious={navArrows.onPrevious}
                  previousLabel={navArrows.previousLabel}
                />
                <ShabadNavArrowRight
                  hasNext={navArrows.hasNext}
                  onNext={navArrows.onNext}
                  nextLabel={navArrows.nextLabel}
                />
              </div>
            )}

            <Divider variant="fade" className="related-shabads-divider" />

            {isShowRelatedShabads && (
              <RelatedShabads forShabadID={getShabadId(info)} />
            )}
          </div>
        </div>
      </>
    </GlobalHotKeys>
  );
};

export default ShabadContent;
