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
  const { addShabadToMultiView, removeShabadFromMultiView, isShabadInMultiView } = useMultiView();
  const multiViewShabad = gurbani[0] ? multiviewFormattedShabad(gurbani[0]) : null;
  const isInMultiView = !!multiViewShabad && isShabadInMultiView(multiViewShabad.verseId);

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

  // Add to Pothi / Add to Multi View / Open Ang all key off a single
  // shabadId/ang, so they're hidden on Sundar Gutka banis (which span
  // multiple angs, with no one shabad to save/jump to).
  const saveActions: { name: IconName; label: string; onClick: () => void }[] = isSundarGutka
    ? []
    : [
        { name: 'pothi', label: 'Add to Pothi', onClick: handleAddToPothi },
        {
          name: isInMultiView ? 'x-circle-solid' : 'plus-circle',
          label: isInMultiView ? 'Remove from Multi View' : 'Add to Multi View',
          onClick: handleMultiView,
        },
      ];
  const openAngAction: { name: IconName; label: string; onClick: () => void }[] = isSundarGutka
    ? []
    : [{ name: 'book-home', label: 'Open Ang', onClick: handleOpenAng }];

  const actions: { name: IconName; label: string; onClick: () => void }[] = [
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
      {actions.map(({ name, label, onClick }) => (
        <PrimaryButton
          key={label}
          variant="light"
          size="sm"
          shape="rounded-md"
          className="settings-actions-bar__btn"
          leftIcon={<Icon name={name} className="sui-icon--sm" />}
          onClick={onClick}
        >
          {label}
        </PrimaryButton>
      ))}
    </ScrollRow>
  );
};
