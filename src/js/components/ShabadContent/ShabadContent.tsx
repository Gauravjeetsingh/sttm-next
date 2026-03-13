import React, { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useRouter, usePathname } from 'next/navigation';
import { GlobalHotKeys } from 'react-hotkeys';

import Controls, { supportedMedia } from '@/components/Controls';
import FootNav from '@/components/FootNav';
import Meta from '@/components/Meta';
import ProgressBar from '@/components/ProgressBar';
import Baani from '@/components/Baani';
import RelatedShabads from '@/components/RelatedShabads';
import { MultiPageBaani } from './MultiPageBaani';

import {
  getShabadId,
  getSourceId,
  getAng,
  showToast,
  copyToClipboard,
  toAngURL,
  clickEvent,
  ACTIONS,
  errorEvent,
} from '@/util';
import { TEXTS, SHABAD_CONTENT_CLASSNAME, MAX_ANGS } from '@/constants';
import { ViewerShortcuts, ViewerShortcutHanders } from '../../Shortcuts';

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
  hideMeta?: boolean;
  hideControls?: boolean;
  controlProps?: Record<string, any>;
  isLoadingContent?: boolean;
  isMultiPage?: boolean;
  random?: boolean;
  showFullScreen?: boolean;
  isAskQuestion?: boolean;
}

const ShabadContent: React.FC<ShabadContentProps> = ({
  gurbani,
  highlight,
  type,
  hideAddButton = true,
  info,
  nav = {},
  pages,
  hideMeta = false,
  hideControls = false,
  controlProps = {},
  isLoadingContent,
  isMultiPage,
  random = false,
  showFullScreen,
  isAskQuestion,
}) => {
  const router = useRouter();
  const pathname = usePathname();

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
  const showPinSettings = useSelector((state: any) => state.showPinSettings);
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

  const handleCopyAll = useCallback(() =>
    Promise.resolve(
      document.querySelector(`.${SHABAD_CONTENT_CLASSNAME}`)?.children[0]?.textContent
    )
      .then(copyToClipboard)
      .then(() => showToast(TEXTS.GURBAANI_COPIED))
      .then(() => clickEvent({ action: ACTIONS.SHARE, label: 'copy-all' }))
      .catch(({ message: label = '' } = {}) =>
        errorEvent({ action: 'copy-all-failure', label })
      ), []);

  const handleEmbed = useCallback(() => {
    clickEvent({ action: ACTIONS.SHARE, label: 'embed' });

    const attrs = [
      `data-sttm-height="500"`,
      `data-sttm-width="500"`,
      type === 'ang'
        ? `data-sttm-ang="${getAng(
          info.source
        )}" data-sttm-source="${getSourceId(info)}"`
        : `data-sttm-id="${getShabadId(info)}"`,
    ].join(' ');

    Promise.resolve(
      `<div ${attrs}><a href="https://sttm.co/${type === 'ang'
        ? 'ang?ang=' + getAng(info.source) + '&source=' + getSourceId(info)
        : 'shabad?id=' + getShabadId(info)
      }">SikhiToTheMax</a></div><script async src="${window.location.origin
      }/embed.js"></script>`
    )
      .then(copyToClipboard)
      .then(() => showToast(TEXTS.EMBED_COPIED))
      .catch(() => showToast(TEXTS.EMBED_FAILURE));
  }, [type, info]);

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
    router.replace(`/shabad?id=${getShabadId(info)}`);
    return null;
  }

  const isSundarGutkaRoute = pathname.includes('sundar-gutka');
  const isAmritKeertanRoute = pathname.includes('amrit-keertan');
  const isParagraphMode = paragraphMode && isSundarGutkaRoute;
  const isShowFooterNav = hideMeta === false && !isMultiPage && type !== 'shabad';
  const isShowMetaData = hideMeta === false && !fullScreenMode;
  const isShowControls = hideControls === false;
  const isShowRelatedShabads = !isAmritKeertanRoute && !isSundarGutkaRoute && !fullScreenMode;

  return (
    <GlobalHotKeys
      keyMap={ViewerShortcuts}
      handlers={ViewerShortcutHanders}
      root
    >
      <>
        {isShowControls && (
          <>
            <Controls
              media={
                hideAddButton ? supportedMedia.filter(m => (m !== 'addShabad' && m !== 'random'))
                  : ['shabad', 'hukamnama', 'ang'].includes(type)
                    ? supportedMedia
                    : supportedMedia.filter(
                      (m) => [
                        'embed',
                        'copyAll',
                        'copy',
                        'whatsapp',
                        'print',].includes(m) === false
                    )
              }
              onCopyAllClick={handleCopyAll}
              onEmbedClick={handleEmbed}
              type={type}
              shabad={info}
              highlight={isAskQuestion ? undefined : highlight}
              gurbani={gurbani}
              {...controlProps}
            />
          </>
        )}
        {isShowMetaData && (
          <Meta
            isArrowsHidden={isMultiPage || type === 'shabad'}
            isUnicode={unicode}
            info={info}
            nav={nav}
            type={type}
            translationLanguages={translationLanguages}
            transliterationLanguages={transliterationLanguages}
            showPinSettings={showPinSettings}
          />
        )}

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

            {isShowRelatedShabads && (
              <RelatedShabads forShabadID={getShabadId(info)} />
            )}
          </div>
        </div>
        {!isMultiPage && <ProgressBar />}
      </>
    </GlobalHotKeys>
  );
};

export default ShabadContent;
