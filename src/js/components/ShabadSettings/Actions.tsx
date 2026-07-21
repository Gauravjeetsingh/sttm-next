'use client';

import React from 'react';
import { useDispatch } from 'react-redux';
import { usePathname } from 'next/navigation';
import { PrimaryButton, Icon } from '@sikhi-ui/core';

import { useShabadContext, useFavourite, useGetUser, useMultiView } from '@/hooks';
import {
  setGurbaniVerses,
  setModalOpen,
  setFullScreenMode,
  closeSettingsPanel,
} from '@/features/actions';
import { setStagedBani } from '@/features/pothi/pothiSlice';
import {
  getShabadId,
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

// "Actions" settings panel: one-off actions for the current shabad (as opposed
// to persistent settings) — add to pothi, present, copy, print, share, email…
export const Actions: React.FC<ActionsProps> = ({ className }) => {
  const dispatch = useDispatch();
  const { shabadData, handleCopyAll } = useShabadContext();
  const { user } = useGetUser();

  const pathname = usePathname();
  const isSundarGutka = !!pathname?.startsWith('/sundar-gutka/');
  const info = shabadData?.info;
  const gurbani = shabadData?.gurbani ?? [];
  const shabadId = info ? Number(getShabadId(info)) : undefined;
  const { isFavourite, removeFavourite } = useFavourite(shabadId);
  const isUserFavourite = !!user && isFavourite;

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
        .then(() => showToast(TEXTS.LINK_COPIED))
        .catch(() => showToast(TEXTS.COPY_FAILURE));
    }
  };

  const handleEmail = () => {
    clickEvent({ action: ACTIONS.SHARE, label: 'email' });
    const subject = encodeURIComponent(document.title || 'Gurbani');
    const body = encodeURIComponent(shortenURL());
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const handleFavourite = () => {
    if (!shabadId) return;
    if (isUserFavourite) {
      removeFavourite.mutate(shabadId);
    } else {
      dispatch(setGurbaniVerses(gurbani));
      dispatch(setModalOpen('addFavoriteShabad'));
    }
  };

  const actions: { name: IconName; label: string; onClick: () => void }[] = [
    { name: 'pothi', label: 'Add to Pothi', onClick: handleAddToPothi },
    {
      name: isInMultiView ? 'x-circle-solid' : 'plus-circle',
      label: isInMultiView ? 'Remove from Multi View' : 'Add to Multi View',
      onClick: handleMultiView,
    },
    { name: 'maximize', label: 'Present', onClick: handlePresent },
    // "Open Ang" is omitted on Sundar Gutka banis — they span multiple angs, so
    // there's no single ang to open.
    ...(isSundarGutka
      ? []
      : [{ name: 'book-home' as IconName, label: 'Open Ang', onClick: handleOpenAng }]),
    { name: 'copy', label: 'Copy Text', onClick: handleCopyAll },
    { name: 'printer', label: 'Print', onClick: handlePrint },
    { name: 'share', label: 'Share', onClick: handleShare },
    { name: 'message', label: 'Email', onClick: handleEmail },
    {
      name: isUserFavourite ? 'star-solid' : 'star',
      label: isUserFavourite ? 'Remove from Favourites' : 'Add to Favourites',
      onClick: handleFavourite,
    },
  ];

  return (
    <div className={['actions-settings', className].filter(Boolean).join(' ')}>
      <div className="actions-settings__group">
        {actions.map(({ name, label, onClick }) => (
          <div key={label} className="actions-settings__row">
            <span className="actions-settings__label">{label}</span>
            <PrimaryButton
              variant="light"
              mode="icon"
              size="sm"
              shape="rounded-md"
              aria-label={label}
              onClick={onClick}
            >
              <Icon name={name} className="sui-icon--sm" />
            </PrimaryButton>
          </div>
        ))}
      </div>
    </div>
  );
};
