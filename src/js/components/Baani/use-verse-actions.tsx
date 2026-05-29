import { useMemo, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import type { VerseAction } from '@sikhi-ui/core';

import { TEXTS } from '@/constants';
import {
  clickEvent,
  ACTIONS,
  transliterationMap,
  translationMap,
  steekMap,
  copyToClipboard,
  showToast,
  shortenURL,
  toShabadURL,
  toAngURL,
  getAng,
  getSourceId,
} from '@/util';
import { useFavourite, useGetUser } from '@/hooks';
import { setGurbaniVerses, setModalOpen } from '@/features/actions';
import { setStagedBani } from '@/features/pothi/pothiSlice';

interface GurbaniVerse {
  verse: { unicode: string };
  verseId: number;
  shabadid?: string;
  shabadId?: string;
  pageNo?: number;
  source?: { sourceId: string };
  [key: string]: unknown;
}

interface UseVerseActionsOptions {
  type: string;
  gurbani: GurbaniVerse[];
  highlightedShabad: GurbaniVerse | null;
  transliterationLanguages: string[];
  translationLanguages: string[];
  steekLanguages: string[];
  englishTranslationLanguages?: string[];
}

interface UseVerseActionsReturn {
  actions: VerseAction[];
  menuActions: VerseAction[];
}

export function useVerseActions({
  type,
  gurbani,
  highlightedShabad,
  transliterationLanguages,
  translationLanguages,
  steekLanguages,
  englishTranslationLanguages = [],
}: UseVerseActionsOptions): UseVerseActionsReturn {
  const isAiTranslation = englishTranslationLanguages.includes('sahib singh english');
  // Fired alongside the standard "copied" toast when the AI translation
  // source is active, so the user notices the disclaimer instead of it
  // getting drowned out at the bottom of the screen. Uses the
  // toast-top-right positioning class shared with text-selection share.
  const notifyAiCopyWarning = useCallback(() => {
    if (!isAiTranslation) return;
    showToast(TEXTS.SHABAD_REVIEW.AI_TRANSLATION_COPY_WARNING, 5000, 'toast-top-right');
  }, [isAiTranslation]);
  const dispatch = useDispatch();
  const { user } = useGetUser();
  const { isFavourite, removeFavourite } = useFavourite(
    highlightedShabad ? Number(highlightedShabad.shabadid || highlightedShabad.shabadId) : undefined
  );
  const isUserFavourite = user && isFavourite;

  const handleFavouriteClick = useCallback(() => {
    if (!highlightedShabad) return;
    const shabadId = Number(highlightedShabad.shabadid || highlightedShabad.shabadId);
    if (isUserFavourite) {
      removeFavourite.mutate(shabadId);
    } else {
      dispatch(setGurbaniVerses(gurbani));
      dispatch(setModalOpen('addFavoriteShabad'));
    }
  }, [highlightedShabad, isUserFavourite, removeFavourite, dispatch, gurbani]);

  const getShareLine = useCallback(
    (shabad: GurbaniVerse): string => {
      return [
        shabad.verse.unicode,
        ...transliterationLanguages.map((lang) => transliterationMap[lang](shabad)),
        ...translationLanguages.map((lang) => translationMap[lang](shabad)),
        ...steekLanguages.map((lang) => steekMap[lang](shabad)),
      ].join('\n');
    },
    [transliterationLanguages, translationLanguages, steekLanguages]
  );

  // Inline actions (shown directly on the verse)
  const actions = useMemo((): VerseAction[] => {
    const items: VerseAction[] = [];

    if (user) {
      items.push({
        icon: isUserFavourite ? 'star-solid' : 'star',
        label: isUserFavourite ? 'Remove from favourites' : 'Add to favourites',
        onClick: () => handleFavouriteClick(),
      });
    }

    return items;
  }, [user, isUserFavourite, handleFavouriteClick]);

  // Menu actions (shown in dots popup)
  const menuActions = useMemo((): VerseAction[] => {
    const items: VerseAction[] = [];

    items.push({
      icon: 'share',
      label: 'Share',
      onClick: (verse) => {
        clickEvent({ action: ACTIONS.LINE_SHARER, label: 'share' });
        const text = getShareLine(verse as GurbaniVerse) + '\n' + shortenURL();
        if (navigator.share) {
          navigator.share({ text, url: shortenURL() });
        } else {
          copyToClipboard(text)
            .then(() => showToast(TEXTS.LINK_COPIED))
            .catch(() => showToast(TEXTS.COPY_FAILURE));
        }
      },
    });

    items.push({
      icon: 'copy',
      label: 'Copy to clipboard',
      onClick: (verse) =>
        copyToClipboard(getShareLine(verse as GurbaniVerse))
          .then(() => showToast(TEXTS.GURBAANI_COPIED))
          .then(() => {
            notifyAiCopyWarning();
            clickEvent({ action: ACTIONS.LINE_SHARER, label: 'copy-line' });
          })
          .catch(() => showToast(TEXTS.COPY_FAILURE)),
    });

    if (!['ang', 'hukamnama'].includes(type)) {
      items.push({
        icon: 'arrow-right',
        label: 'Go to Shabad',
        onClick: (verse) => {
          clickEvent({ action: ACTIONS.LINE_SHARER, label: 'open-shabad' });
          window.location.href = toShabadURL({ shabad: verse });
        },
      });
    }

    items.push({
      icon: 'pothi',
      label: 'Add to Pothi',
      onClick: (verse) => {
        // Clear any leftover staged bani (e.g. from a prior session
        // that never confirmed) so the modal opens in shabad mode.
        dispatch(setStagedBani(null));
        dispatch(setGurbaniVerses([verse]));
        dispatch(setModalOpen('addToPothi'));
      },
    });

    items.push({
      icon: 'book-home',
      label: 'Open Ang',
      onClick: (verse) => {
        const ang = getAng(verse);
        const sourceId = getSourceId(verse);
        if (ang) {
          window.location.href = toAngURL({ ang, source: sourceId });
        }
      },
    });

    items.push({
      icon: 'question-circle-solid',
      label: 'Report a Problem',
      onClick: () => {
        window.open('https://support.khalisfoundation.org/support/tickets/new', '_blank', 'noopener');
      },
    });

    return items;
  }, [type, getShareLine, dispatch]);

  return { actions, menuActions };
}
