'use client';

import React, { useEffect } from 'react';
import { PrimaryButton, Icon } from '@khalisfoundation/sikhi-ui';

import { useShabadContext } from '@/hooks';
import { clickEvent, ACTIONS } from '@/util/analytics';

/**
 * Frames the shabad while deep dive mode is on: a border around the lines
 * with "Explore Gurbani mode is on" and a Cancel button set into its top edge, so
 * the whole shabad reads as the thing to choose from. Once "Explore Gurbani" is
 * picked from the shabad actions the frame stays until a line is clicked
 * (Baani opens its deep dive), Cancel, or Escape. Off, it renders only its
 * children.
 */
export const DeepDiveFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isDeepDivePicking, setDeepDivePicking } = useShabadContext();

  useEffect(() => {
    if (!isDeepDivePicking) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      clickEvent({ action: ACTIONS.DEEP_DIVE_MODE_TOGGLED, label: 'off:escape' });
      setDeepDivePicking(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isDeepDivePicking, setDeepDivePicking]);

  if (!isDeepDivePicking) return <>{children}</>;

  return (
    <section className="deep-dive-frame" aria-labelledby="deep-dive-frame-heading">
      <div className="deep-dive-frame__legend">
        <h4 id="deep-dive-frame-heading" className="deep-dive-frame__heading" role="status">
          <Icon name="sparkles" className="deep-dive-frame__icon" size={16} />
          <span>
            <span className="deep-dive-frame__mode">Explore Gurbani</span> mode is on
            <span className="deep-dive-frame__hint"> — choose a verse</span>
          </span>
        </h4>
        <PrimaryButton
          className="deep-dive-frame__cancel"
          variant="outline"
          size="sm"
          onClick={() => {
            clickEvent({ action: ACTIONS.DEEP_DIVE_MODE_TOGGLED, label: 'off:cancel' });
            setDeepDivePicking(false);
          }}
        >
          Cancel
        </PrimaryButton>
      </div>
      {children}
    </section>
  );
};

export default DeepDiveFrame;
