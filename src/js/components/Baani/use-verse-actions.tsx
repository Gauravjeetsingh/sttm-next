import { useMemo, useCallback } from 'react';
import { useDispatch } from 'react-redux';
// The verse handed to VerseAction callbacks is the library's GurbaniVerse, so
// we read it with the library's own accessors/maps (identical to the app's
// local copies) — that keeps the whole verse-actions boundary on one verse type
// with no casts.
import {
  type VerseAction,
  type GurbaniVerse,
  transliterationMap,
  translationMap,
  steekMap,
  getAng,
  getSourceId,
} from '@khalisfoundation/sikhi-ui';

import { TEXTS } from '@/constants';
import {
  clickEvent,
  ACTIONS,
  copyToClipboard,
  showToast,
  shortenURL,
  toShabadURL,
  toAngURL,
} from '@/util';
import { setGurbaniVerses, setModalOpen } from '@/features/actions';
import { setStagedBani } from '@/features/pothi/pothiSlice';
import { toDeepDiveURL } from '@/util/deep-dive-handoff';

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
  transliterationLanguages,
  translationLanguages,
  steekLanguages,
  englishTranslationLanguages = [],
}: UseVerseActionsOptions): UseVerseActionsReturn {
  const isAiTranslation = englishTranslationLanguages.includes(
    'sahib singh english'
  );
  // Fired alongside the standard "copied" toast when the AI translation
  // source is active, so the user notices the disclaimer instead of it
  // getting drowned out at the bottom of the screen. Uses the
  // toast-top-right positioning class shared with text-selection share.
  const notifyAiCopyWarning = useCallback(() => {
    if (!isAiTranslation) return;
    showToast(
      TEXTS.SHABAD_REVIEW.AI_TRANSLATION_COPY_WARNING,
      5000,
      'toast-top-right'
    );
  }, [isAiTranslation]);
  const dispatch = useDispatch();

  const getShareLine = useCallback(
    (shabad: GurbaniVerse): string => {
      return [
        shabad.verse.unicode,
        ...transliterationLanguages.map((lang) =>
          transliterationMap[lang](shabad)
        ),
        ...translationLanguages.map((lang) => translationMap[lang](shabad)),
        ...steekLanguages.map((lang) => steekMap[lang](shabad)),
      ].join('\n');
    },
    [transliterationLanguages, translationLanguages, steekLanguages]
  );

  // No inline actions on the verse — the favourite (star) action was removed.
  const actions = useMemo((): VerseAction[] => [], []);

  // Menu actions (shown in dots popup)
  const menuActions = useMemo((): VerseAction[] => {
    const items: VerseAction[] = [];

    items.push({
      icon: 'share',
      label: 'Share',
      onClick: (verse) => {
        clickEvent({ action: ACTIONS.LINE_SHARER, label: 'share' });
        const text = getShareLine(verse) + '\n' + shortenURL();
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
        copyToClipboard(getShareLine(verse))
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

    // Hands the verse over (Gurmukhi, translation, Shabad) so the deep-dive
    // page shows it before its request answers.
    items.push({
      icon: 'sparkles',
      label: 'Explore Gurbani',
      onClick: (verse) => {
        clickEvent({
          action: ACTIONS.DEEP_DIVE_OPENED,
          label: `verse:${verse.verseId}`,
        });
        window.location.href = toDeepDiveURL([verse]);
      },
    });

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
        window.open(
          'https://support.khalisfoundation.org/support/tickets/new',
          '_blank',
          'noopener'
        );
      },
    });

    return items;
  }, [type, getShareLine, dispatch]);

  // Per-line gurbani actions are hidden on both mobile and desktop for now —
  // this is a pending product decision, so the actions/menuActions above are
  // kept intact. Flip `showLineActions` to `true` to restore them.
  const showLineActions = false;
  return showLineActions
    ? { actions, menuActions }
    : { actions: [], menuActions: [] };
}
