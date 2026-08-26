import React, { useState } from 'react';
import { Box, PrimaryButton, CloseButton } from '@sikhi-ui/core';
import { getBooleanFromLocalStorage, saveToLocalStorage } from '@/util/localstorage';
import { openFreshworksWidget } from '@/util/freshworks';
import { clickEvent, ACTIONS } from '@/util/analytics';

const DISMISSED_KEY = 'newDesignBannerDismissed';

export const NewDesignBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(() =>
    getBooleanFromLocalStorage(DISMISSED_KEY, false)
  );

  if (dismissed) return null;

  const handleDismiss = () => {
    clickEvent({ action: ACTIONS.NEW_DESIGN_BANNER_DISMISSED, label: 'home' });
    saveToLocalStorage(DISMISSED_KEY, true);
    setDismissed(true);
  };

  const handleFeedback = () => {
    clickEvent({ action: ACTIONS.NEW_DESIGN_BANNER_FEEDBACK_CLICKED, label: 'home' });
    openFreshworksWidget();
    // Just hide it for this visit — not a real dismissal, so no localStorage
    // write. It should still show again next time the user loads the page.
    setDismissed(true);
  };

  return (
    <Box variant="glass" className="banner-glass new-design-banner">
      <CloseButton
        className="banner-glass-close"
        onClick={handleDismiss}
      />
      <span className="banner-glass-message">
        You&apos;re using our newer design. We&apos;d love to hear your feedback!
      </span>
      <div className="new-design-banner__actions">
        <PrimaryButton variant="default" size="sm" type="button" onClick={handleFeedback}>
          Give Feedback
        </PrimaryButton>
        <a
          className="banner-glass-link"
          href="https://sikhitothemax.org"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => clickEvent({ action: ACTIONS.NEW_DESIGN_BANNER_OLD_VERSION_CLICKED, label: 'home' })}
        >
          Go back to old version
        </a>
      </div>
    </Box>
  );
};
