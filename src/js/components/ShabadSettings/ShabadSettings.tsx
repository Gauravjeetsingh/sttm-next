'use client';

import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { PrimaryButton, Icon, Tooltip, Box, useIsMobile, useStuck } from '@khalisfoundation/sikhi-ui';

import { Meanings } from './Meanings';
import { Display } from './Display';
import { ShabadActions } from './ShabadActions';
import { toggleSettingsPanel } from '@/features/actions';

// Sticky `top` for the bar — keep in sync with `.shabad-settings` in
// _shabad-settings.scss so the stuck detection fires at the right point.
const STICKY_TOP = 24;

interface ShabadSettingsProps {
  className?: string;
}

// Settings bar shown above the shabad: outlined text buttons on the left,
// shabad actions (favourite / print / copy / share) on the right (desktop).
export const ShabadSettings: React.FC<ShabadSettingsProps> = ({ className }) => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  // The bar only carries controls (and sticks) on desktop, so only watch the
  // stuck state there.
  const { sentinelRef, stuck } = useStuck({ enabled: !isMobile, topOffset: STICKY_TOP });
  // Highlight the trigger button while its popup / panel is open.
  const [openPopup, setOpenPopup] = useState<'meanings' | 'display' | null>(null);
  const showSettingsPanel = useSelector((state: { showSettingsPanel: boolean }) => state.showSettingsPanel);

  return (
    <>
      {/* Zero-height marker that leaves the viewport when the bar pins. */}
      <div
        ref={sentinelRef as React.RefObject<HTMLDivElement>}
        className="shabad-settings__sentinel"
        aria-hidden="true"
      />
      <Box
        variant={stuck ? 'glass' : 'default'}
        className={['shabad-settings', stuck && 'shabad-settings--stuck', className]
          .filter(Boolean)
          .join(' ')}
      >
        {/* Left buttons hidden on mobile — moved to the bottom settings bar. */}
        {!isMobile && (
          <div className="shabad-settings__left">
            <Tooltip
              trigger="click"
              position="bottom-start"
              showClose
              showArrow={false}
              maxWidth={720}
              onOpenChange={(o) => setOpenPopup(o ? 'meanings' : null)}
              content={
                <div className="shabad-settings__popup">
                  <Meanings />
                </div>
              }
            >
              <PrimaryButton
                variant="outline"
                size="sm"
                shape="rounded-sm"
                className={openPopup === 'meanings' ? 'shabad-settings__btn--open' : undefined}
                leftIcon={<Icon name="meanings" className="settings-icon--meanings" />}
              >
                Meanings
              </PrimaryButton>
            </Tooltip>

            <Tooltip
              trigger="click"
              position="bottom-start"
              showClose
              showArrow={false}
              maxWidth={560}
              onOpenChange={(o) => setOpenPopup(o ? 'display' : null)}
              content={
                <div className="shabad-settings__popup">
                  <Display />
                </div>
              }
            >
              <PrimaryButton
                variant="outline"
                size="sm"
                shape="rounded-sm"
                className={openPopup === 'display' ? 'shabad-settings__btn--open' : undefined}
                leftIcon={<Icon name="font-size" className="settings-icon--display" />}
              >
                Display
              </PrimaryButton>
            </Tooltip>

            <PrimaryButton
              variant="outline"
              size="sm"
              shape="rounded-sm"
              className={showSettingsPanel ? 'shabad-settings__btn--open' : undefined}
              leftIcon={<Icon name="config" className="sui-icon--base" />}
              onClick={() => dispatch(toggleSettingsPanel())}
            >
              All Options
            </PrimaryButton>
          </div>
        )}

        {/* Desktop: action icons here. Mobile: moved to the right of the meta
          info (rendered as a 3-dot menu in MetaAudioPlayer). */}
        {!isMobile && (
          <div className="shabad-settings__right">
            <ShabadActions mode="icons" />
          </div>
        )}
      </Box>
    </>
  );
};
