import React, { useEffect, useState } from 'react';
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
import { MAX_ANGS, TEXTS } from '@/constants';
import { ROUTES } from '@/routes';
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

  // Original gurbani / pages are augmented with an `ai` translation
  // block once /api/ai-translations resolves. We hold the augmented
  // copies in state so the UI can rerender with the new
  // translation/pad-arth without blocking the initial paint.
  const [processedGurbani, setProcessedGurbani] = useState<any[] | undefined>(gurbani);
  const [processedPages, setProcessedPages] = useState<any[] | undefined>(pages);
  // Review-translations banner gating. Default closed; opens once we
  // confirm the AI translation actually returned text. If none of the
  // verses came back with translation text, the review CTA is hidden.
  const [reviewEligibility, setReviewEligibility] = useState({
    isEligible: false,
    alreadyReviewed: false,
    newVersionAvailable: false,
    scholarReviewed: false,
  });

  const mergeAiTranslations = (verses: any[], data: any) => {
    let scholarStatus = false;
    const processed = verses.map((verse) => {
      const aiTranslation = data.verses?.[verse.verseId];
      if (!aiTranslation) return verse;

      if (aiTranslation.text?.length > 0) {
        scholarStatus = aiTranslation.text[0]?.is_scholar_reviewed ?? scholarStatus;
      }

      let padArth = '';
      let text = '';
      const padArthArray = aiTranslation.padArth
        ? [...aiTranslation.padArth].sort(
            (a: any, b: any) => a.translation_id - b.translation_id,
          )
        : [];
      padArthArray.forEach((item: any) => {
        try {
          const parsed = JSON.parse(item.translation_text);
          padArth += `${parsed.word.unicode} - ${parsed.english_meaning},  `;
        } catch {
          // Ignore malformed pad-arth entries.
        }
      });
      (aiTranslation.text || []).forEach((item: any) => {
        text += item.translation_text + ' ';
      });

      return {
        ...verse,
        translation: {
          ...verse.translation,
          ai: { pss: padArth || '', ss: text || '' },
        },
      };
    });
    return { processed, scholarStatus };
  };

  useEffect(() => {
    // Multi-page (ang) mode resolves verses inside pages[*].page; single
    // shabad / hukamnama mode resolves directly from gurbani.
    setProcessedGurbani(gurbani);
    setProcessedPages(pages);

    const verseIds = isMultiPage
      ? (pages || []).flatMap(({ page }: any) => page.map((verse: any) => verse.verseId))
      : (gurbani || []).map((verse) => verse.verseId);
    if (!verseIds.length) return;

    let cancelled = false;
    fetch('/api/ai-translations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verse_id: verseIds }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || !data?.verses) return;
        const fullTranslation = Object.values(data.verses).filter(
          (obj: any) => obj?.text?.length > 0,
        );

        let scholarStatus = false;
        if (isMultiPage && pages) {
          const augmentedPages = pages.map((pageData: any) => {
            const { processed, scholarStatus: pageScholarStatus } = mergeAiTranslations(
              pageData.page,
              data,
            );
            scholarStatus = pageScholarStatus || scholarStatus;
            return { ...pageData, page: processed };
          });
          setProcessedPages(augmentedPages);
        } else if (gurbani) {
          const { processed, scholarStatus: gurbaniScholar } = mergeAiTranslations(gurbani, data);
          scholarStatus = gurbaniScholar;
          setProcessedGurbani(processed);
        }

        setReviewEligibility({
          isEligible: fullTranslation.length > 0,
          alreadyReviewed: false,
          newVersionAvailable: false,
          scholarReviewed: scholarStatus,
        });
      })
      .catch((error) => {
        console.error('Error fetching AI translations:', error);
      });

    return () => {
      cancelled = true;
    };
  }, [gurbani, pages, isMultiPage]);

  // Provide shabad data to context so toolbar can consume it
  useEffect(() => {
    if (processedGurbani && info) {
      setShabadData({
        type,
        info,
        gurbani: processedGurbani,
        highlight: isAskQuestion ? undefined : highlight,
        hideAddButton,
        nav,
        isMultiPage,
      });
    }
  }, [type, info, processedGurbani, highlight, isAskQuestion, hideAddButton]);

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
    gurbani: processedGurbani,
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
        {reviewEligibility.isEligible &&
          englishTranslationLanguages.includes('sahib singh english') && (
            <div className="review-translations-banner">
              <h4>
                <a
                  className="review-translations-link"
                  href={`/review-shabad/${info.shabadId}`}
                >
                  {TEXTS.SHABAD_REVIEW.BANNER_HEADING}
                </a>
              </h4>
              <p className="review-translations-description">
                {reviewEligibility.scholarReviewed
                  ? TEXTS.SHABAD_REVIEW.BANNER_BODY_REVIEWED
                  : TEXTS.SHABAD_REVIEW.BANNER_BODY_NOT_REVIEWED}
                <a
                  className="review-translations-process-text review-translations-link"
                  href={TEXTS.SHABAD_REVIEW.LEARN_ABOUT_PROCESS_URL}
                >
                  {TEXTS.SHABAD_REVIEW.LEARN_ABOUT_PROCESS}
                </a>
              </p>
            </div>
          )}
        <div id="shabad" className={`shabad display display-${type}`}>
          <div className="shabad-container">
            {isMultiPage ? (
              <>
                <MultiPageBaani
                  {...baniProps}
                  pages={processedPages && processedPages.length > 0 ? processedPages : pages}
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
