'use client';

import React from 'react';
import { useDispatch } from 'react-redux';
import { usePathname } from 'next/navigation';
import { PrimaryButton, Icon, ScrollRow } from '@khalisfoundation/sikhi-ui';

import { useShabadContext, useShabadFavouriteAction, useMultiView } from '@/hooks';
import {
  setGurbaniVerses,
  setModalOpen,
  setFullScreenMode,
  closeSettingsPanel,
} from '@/features/actions';
import { setStagedBani } from '@/features/pothi/pothiSlice';
import {
  getAng,
  getSourceId,
  getShabadId,
  toAngURL,
  shortenURL,
  copyToClipboard,
  showToast,
  clickEvent,
  ACTIONS,
  toggleFullScreenMode,
  multiviewFormattedShabad,
} from '@/util';
import { TEXTS } from '@/constants';

type IconName = React.ComponentProps<typeof Icon>['name'];

type ActionItem = {
  label: string;
  onClick: () => void;
  /** Design-system icon name. */
  name?: IconName;
};

const actionIcon = ({ name }: ActionItem): React.ReactNode =>
  name ? <Icon name={name} className="sui-icon--sm" /> : null;

interface ActionsProps {
  className?: string;
}

// One-off actions for the current shabad (as opposed to persistent settings)
// — add to pothi, present, copy, print, share, email… Rendered as a
// persistent icon-button bar in the settings dialog's footer (always visible,
// regardless of which settings section is scrolled into view), not as a
// section of its own.
export const Actions: React.FC<ActionsProps> = ({ className }) => {
  const dispatch = useDispatch();
  const { shabadData, handleCopyAll } = useShabadContext();

  const pathname = usePathname();
  const isSundarGutka = !!pathname?.startsWith('/sundar-gutka/');
  const info = shabadData?.info;
  const gurbani = shabadData?.gurbani ?? [];
  const { isUserFavourite, handleFavourite } = useShabadFavouriteAction();

  // Multi View: add/remove the current shabad, keyed off its first verse.
  const {
    addShabadToMultiView,
    removeShabadFromMultiView,
    isShabadInMultiView,
    addBaniToMultiView,
    removeBaniFromMultiView,
    isBaniInMultiView,
  } = useMultiView();
  const multiViewShabad = gurbani[0] ? multiviewFormattedShabad(gurbani[0]) : null;
  const isInMultiView = !!multiViewShabad && isShabadInMultiView(multiViewShabad.verseId);

  // On a Sundar Gutka bani page the shabad-based save actions don't apply (a
  // bani spans multiple angs, with no single shabadId), but Add to Pothi /
  // Multi View still work in their bani-based form. On a bani `getShabadId`
  // resolves to the baniId (baniInfo.baniID) — the same identity path
  // useShabadFavouriteAction uses; the title comes off the same baniInfo.
  const sgBaaniId =
    isSundarGutka && info ? Number(getShabadId(info)) || undefined : undefined;
  // Use the unicode Gurmukhi title (baniInfo.unicode). `baniInfo.gurmukhi` is
  // the legacy ASCII form (e.g. "Sbd hzwry") and renders as latin text, so it's
  // only a last-resort fallback.
  const sgTitle: string =
    info?.unicode || info?.gurmukhiUni || info?.baniName || info?.gurmukhi || '';
  const isSgBaniInMultiView = sgBaaniId != null && isBaniInMultiView(sgBaaniId);

  const handleAddBaaniToPothi = () => {
    if (sgBaaniId == null) return;
    dispatch(setStagedBani({ baaniId: sgBaaniId, title: sgTitle }));
    clickEvent({ action: ACTIONS.ADD_TO_POTHI_CLICKED, label: `sundar-gutka-actions:bani:${sgBaaniId}` });
    dispatch(setModalOpen('addToPothi'));
  };

  const handleBaaniMultiView = () => {
    if (sgBaaniId == null) return;
    if (isSgBaniInMultiView) {
      removeBaniFromMultiView(sgBaaniId);
    } else {
      addBaniToMultiView({ baaniId: sgBaaniId, title: sgTitle, url: pathname ?? '' });
    }
  };

  const handleMultiView = () => {
    if (!multiViewShabad) return;
    if (isInMultiView) {
      removeShabadFromMultiView(multiViewShabad.verseId);
    } else {
      addShabadToMultiView(multiViewShabad);
    }
  };

  const handleAddToPothi = () => {
    // Clear any leftover staged bani so the modal opens in shabad mode.
    dispatch(setStagedBani(null));
    dispatch(setGurbaniVerses(gurbani));
    dispatch(setModalOpen('addToPothi'));
  };

  const handleOpenAng = () => {
    if (!info) return;
    // Ang from the first verse (info.source.pageNo is null for multi-ang banis);
    // source from the shabad info (the verse has no `source`).
    const ang = gurbani[0] ? getAng(gurbani[0]) : getAng(info.source);
    const sourceId = getSourceId(info);
    if (ang) window.location.href = toAngURL({ ang, source: sourceId });
  };

  const handlePresent = () => {
    // Close the settings dialog before entering fullscreen.
    dispatch(closeSettingsPanel());
    dispatch(setFullScreenMode(true));
    toggleFullScreenMode(true);
  };

  const handlePrint = () => {
    clickEvent({ action: ACTIONS.SHARE, label: 'print' });
    window.print();
  };

  const handleShare = () => {
    clickEvent({ action: ACTIONS.SHARE, label: 'shabad-share' });
    const url = shortenURL();
    if (navigator.share) {
      navigator.share({ url });
    } else {
      copyToClipboard(url)
        .then(() => { clickEvent({ action: ACTIONS.COPY_SHORT_URL, label: 'shabad-share' }); showToast(TEXTS.LINK_COPIED); })
        .catch(() => showToast(TEXTS.COPY_FAILURE));
    }
  };

  // Add to Pothi / Multi View: shabad-based on a regular shabad; bani-based on
  // Sundar Gutka (see above). Open Ang stays hidden on Sundar Gutka — a bani
  // spans multiple angs, with no single ang to jump to.
  let saveActions: ActionItem[] = [
    { name: 'pothi', label: 'Add to Pothi', onClick: handleAddToPothi },
    {
      name: isInMultiView ? 'x-circle-solid' : 'plus-circle',
      label: isInMultiView ? 'Remove from Multi View' : 'Add to Multi View',
      onClick: handleMultiView,
    },
  ];
  if (isSundarGutka) {
    saveActions =
      sgBaaniId != null
        ? [
            { name: 'pothi', label: 'Add to Pothi', onClick: handleAddBaaniToPothi },
            {
              name: isSgBaniInMultiView ? 'x-circle-solid' : 'plus-circle',
              label: isSgBaniInMultiView ? 'Remove from Multi View' : 'Add to Multi View',
              onClick: handleBaaniMultiView,
            },
          ]
        : [];
  }
  const openAngAction: ActionItem[] = isSundarGutka
    ? []
    : [{ name: 'book-home', label: 'Open Ang', onClick: handleOpenAng }];


  const actions: ActionItem[] = [
    {
      name: isUserFavourite ? 'star-solid' : 'star',
      label: isUserFavourite ? 'Remove from Favourites' : 'Add to Favourites',
      onClick: handleFavourite,
    },
    { name: 'copy', label: 'Copy Text', onClick: handleCopyAll },
    { name: 'printer', label: 'Print', onClick: handlePrint },
    { name: 'share', label: 'Share', onClick: handleShare },
    ...saveActions,
    { name: 'maximize', label: 'Present', onClick: handlePresent },
    ...openAngAction,
  ];

  return (
    <ScrollRow
      wrapperClassName={['settings-actions-bar', className].filter(Boolean).join(' ')}
      className="settings-actions-bar__strip"
      scrollLeftLabel="Scroll actions left"
      scrollRightLabel="Scroll actions right"
    >
      {actions.map((action) => (
        <PrimaryButton
          key={action.label}
          variant="light"
          size="sm"
          shape="rounded-md"
          className="settings-actions-bar__btn"
          leftIcon={actionIcon(action)}
          onClick={action.onClick}
        >
          {action.label}
        </PrimaryButton>
      ))}
    </ScrollRow>
  );
};
