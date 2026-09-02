'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import { PrimaryButton, Icon, Box } from '@khalisfoundation/sikhi-ui';

interface SettingsBottomBarProps {
  /** Open the panel scrolled to a section (Meanings / Display). */
  onOpenSection: (section: string) => void;
  /** Toggle the panel open/closed (All Options). */
  onToggle: () => void;
}

// Fixed glass bar at the bottom of the screen with quick access to the
// Meanings / Display sections and an All Options toggle for the settings drawer.
export const SettingsBottomBar: React.FC<SettingsBottomBarProps> = ({
  onOpenSection,
  onToggle,
}) => {
  // Hidden in fullscreen (Present) reading mode for a distraction-free screen —
  // the same redux signal the Header hides itself on.
  const fullScreenMode = useSelector((state: { fullScreenMode: boolean }) => state.fullScreenMode);
  if (fullScreenMode) return null;

  return (
    <Box variant="glass" className="settings-bottom-bar">
      <PrimaryButton
        variant="plain"
        size="sm"
        shape="rounded-sm"
        leftIcon={<Icon name="meanings" className="sui-icon--lg" size={24} />}
        onClick={() => onOpenSection('meanings')}
      >
        Meanings
      </PrimaryButton>
      <PrimaryButton
        variant="plain"
        size="sm"
        shape="rounded-sm"
        leftIcon={<Icon name="font-size" className="settings-icon--display" size={24} />}
        onClick={() => onOpenSection('display')}
      >
        Display
      </PrimaryButton>
      <div className="settings-bottom-bar__divider" aria-hidden="true" />
      <PrimaryButton
        variant="plain"
        size="sm"
        shape="rounded-sm"
        leftIcon={<Icon name="config" size={24} />}
        onClick={onToggle}
      >
        All Options
      </PrimaryButton>
    </Box>
  );
};
