'use client';

import React from 'react';
import { useDispatch } from 'react-redux';
import { PrimaryButton, Icon, PopupMenu } from '@sikhi-ui/core';

import { useShabadContext, useFavourite, useGetUser } from '@/hooks';
import { setGurbaniVerses, setModalOpen } from '@/features/actions';
import {
  getShabadId,
  shortenURL,
  copyToClipboard,
  showToast,
  clickEvent,
  ACTIONS,
} from '@/util';
import { TEXTS } from '@/constants';

type IconName = React.ComponentProps<typeof Icon>['name'];

interface ShabadActionsProps {
  /** `icons` = a row of icon buttons; `menu` = a single 3-dot overflow menu. */
  mode?: 'icons' | 'menu';
  className?: string;
}

// Favourite / Print / Copy / Share actions for the current shabad. Rendered as
// a row of icon buttons (desktop) or a 3-dot overflow menu (mobile).
export const ShabadActions: React.FC<ShabadActionsProps> = ({ mode = 'icons', className }) => {
  const dispatch = useDispatch();
  const { shabadData, handleCopyAll } = useShabadContext();
  const { user } = useGetUser();

  const info = shabadData?.info;
  const gurbani = shabadData?.gurbani ?? [];
  const shabadId = info ? Number(getShabadId(info)) : undefined;
  const { isFavourite, removeFavourite } = useFavourite(shabadId);
  const isUserFavourite = !!user && isFavourite;

  const handleFavourite = () => {
    if (!shabadId) return;
    if (isUserFavourite) {
      removeFavourite.mutate(shabadId);
    } else {
      dispatch(setGurbaniVerses(gurbani));
      dispatch(setModalOpen('addFavoriteShabad'));
    }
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

  const actions: { name: IconName; label: string; onClick: () => void }[] = [
    {
      name: isUserFavourite ? 'star-solid' : 'star',
      label: isUserFavourite ? 'Remove from favourites' : 'Add to favourites',
      onClick: handleFavourite,
    },
    { name: 'printer', label: 'Print', onClick: handlePrint },
    { name: 'copy', label: 'Copy', onClick: handleCopyAll },
    { name: 'share', label: 'Share', onClick: handleShare },
  ];

  if (mode === 'menu') {
    return (
      <PopupMenu
        placement="bottom-end"
        items={actions.map(({ name, label, onClick }) => ({
          key: label,
          label,
          icon: <Icon name={name} className="sui-icon--sm" />,
          onClick,
        }))}
      >
        <PrimaryButton
          className={className}
          variant="light"
          mode="icon"
          size="sm"
          shape="circle"
          aria-label="More actions"
        >
          <Icon name="dots-vertical" className="sui-icon--sm" />
        </PrimaryButton>
      </PopupMenu>
    );
  }

  return (
    <div className={['shabad-actions', className].filter(Boolean).join(' ')}>
      {actions.map(({ name, label, onClick }) => (
        <PrimaryButton
          key={label}
          variant="outline"
          mode="icon"
          size="sm"
          shape="rounded-md"
          aria-label={label}
          onClick={onClick}
        >
          <Icon name={name} className="sui-icon--sm" />
        </PrimaryButton>
      ))}
    </div>
  );
};
