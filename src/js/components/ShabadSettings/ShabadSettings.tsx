'use client';

import React from 'react';
import { useDispatch } from 'react-redux';
import { PrimaryButton, Icon, Tooltip, PopupMenu, useIsMobile } from '@sikhi-ui/core';

import { Meanings } from './Meanings';
import { Display } from './Display';
import { useShabadContext, useFavourite, useGetUser } from '@/hooks';
import { toggleSettingsPanel, setGurbaniVerses, setModalOpen } from '@/features/actions';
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

interface ShabadSettingsProps {
  className?: string;
}

// Settings bar shown above the shabad: outlined text buttons on the left,
// icon action buttons (favourite / print / copy / share) on the right.
export const ShabadSettings: React.FC<ShabadSettingsProps> = ({ className }) => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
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

  const iconButtons: { name: IconName; label: string; onClick: () => void }[] = [
    {
      name: isUserFavourite ? 'star-solid' : 'star',
      label: isUserFavourite ? 'Remove from favourites' : 'Add to favourites',
      onClick: handleFavourite,
    },
    { name: 'printer', label: 'Print', onClick: handlePrint },
    { name: 'copy', label: 'Copy', onClick: handleCopyAll },
    { name: 'share', label: 'Share', onClick: handleShare },
  ];

  return (
    <div className={['shabad-settings', className].filter(Boolean).join(' ')}>
      <div className="shabad-settings__left">
        <Tooltip
          trigger="click"
          position="bottom"
          showClose
          maxWidth={560}
          content={
            <div className="shabad-settings__popup">
              <Meanings />
            </div>
          }
        >
          <PrimaryButton
            variant="light"
            size="sm"
            shape="rounded-sm"
            leftIcon={<Icon name="meanings" size={24} />}
          >
            Meanings
          </PrimaryButton>
        </Tooltip>

        <Tooltip
          trigger="click"
          position="bottom"
          showClose
          maxWidth={560}
          content={
            <div className="shabad-settings__popup">
              <Display />
            </div>
          }
        >
          <PrimaryButton
            variant="light"
            size="sm"
            shape="rounded-sm"
            leftIcon={<Icon name="font-style" size={24} />}
          >
            Display
          </PrimaryButton>
        </Tooltip>

        <PrimaryButton
          variant="light"
          size="sm"
          shape="rounded-sm"
          leftIcon={<Icon name="config" size={24} />}
          onClick={() => dispatch(toggleSettingsPanel())}
        >
          All Options
        </PrimaryButton>
      </div>

      <div className="shabad-settings__right">
        {isMobile ? (
          <PopupMenu
            placement="bottom-end"
            items={iconButtons.map(({ name, label, onClick }) => ({
              key: label,
              label,
              icon: <Icon name={name} className="sui-icon--sm" />,
              onClick,
            }))}
          >
            <PrimaryButton
              variant="light"
              mode="icon"
              size="sm"
              shape="circle"
              aria-label="More actions"
            >
              <Icon name="dots-vertical" className="sui-icon--sm" />
            </PrimaryButton>
          </PopupMenu>
        ) : (
          iconButtons.map(({ name, label, onClick }) => (
            <PrimaryButton
              key={label}
              variant="light"
              mode="icon"
              size="sm"
              shape="rounded-md"
              aria-label={label}
              onClick={onClick}
            >
              <Icon name={name} className="sui-icon--sm" />
            </PrimaryButton>
          ))
        )}
      </div>
    </div>
  );
};
