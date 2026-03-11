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
} from '@/util';
import { useFavourite, useGetUser } from '@/hooks';
import { setGurbaniVerses, setModalOpen } from '@/features/actions';

interface GurbaniVerse {
  verse: { unicode: string };
  verseId: number;
  shabadid?: string;
  shabadId?: string;
  [key: string]: unknown;
}

interface UseVerseActionsOptions {
  type: string;
  gurbani: GurbaniVerse[];
  highlightedShabad: GurbaniVerse | null;
  transliterationLanguages: string[];
  translationLanguages: string[];
  steekLanguages: string[];
}

export function useVerseActions({
  type,
  gurbani,
  highlightedShabad,
  transliterationLanguages,
  translationLanguages,
  steekLanguages,
}: UseVerseActionsOptions): VerseAction[] {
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

  const verseActions = useMemo((): VerseAction[] => {
    const actions: VerseAction[] = [];

    if (user) {
      actions.push({
        icon: isUserFavourite ? 'star-solid' : 'star',
        label: isUserFavourite ? 'Remove from favourites' : 'Add to favourites',
        onClick: () => handleFavouriteClick(),
      });
    }

    if (!['ang', 'hukamnama'].includes(type)) {
      actions.push({
        icon: 'arrow-right',
        label: 'Go to Shabad',
        onClick: (verse) => {
          clickEvent({ action: ACTIONS.LINE_SHARER, label: 'open-shabad' });
          window.location.href = toShabadURL({ shabad: verse });
        },
      });
    }

    actions.push({
      icon: 'copy',
      label: 'Copy to clipboard',
      onClick: (verse) =>
        copyToClipboard(getShareLine(verse as GurbaniVerse))
          .then(() => showToast(TEXTS.GURBAANI_COPIED))
          .then(() => clickEvent({ action: ACTIONS.LINE_SHARER, label: 'copy-line' }))
          .catch(() => showToast(TEXTS.COPY_FAILURE)),
    });

    actions.push({
      icon: 'share',
      label: 'Share on Facebook',
      onClick: (verse) => {
        clickEvent({ action: ACTIONS.LINE_SHARER, label: 'facebook' });
        const text = getShareLine(verse as GurbaniVerse) + '\n#sttm';
        window.open(
          `https://www.facebook.com/sharer/sharer.php?t=${encodeURIComponent(text)}&u=${encodeURIComponent(shortenURL())}`,
          '_blank',
          'noreferrer noopener'
        );
      },
    });

    return actions;
  }, [type, user, isUserFavourite, handleFavouriteClick, getShareLine]);

  return verseActions;
}
