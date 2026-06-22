import React from 'react';
import { useDispatch } from 'react-redux';
import { Icon, PrimaryButton } from '@sikhi-ui/core';

import { toggleSettingsPanel } from '@/features/actions';

// The full action toolbar was replaced by a single "More" button that opens
// the settings panel; every other action now lives inside that panel.
const ShabadToolbar = () => {
  const dispatch = useDispatch();

  return (
    <div className="shabad-toolbar">
      <PrimaryButton
        variant="bordered"
        size="sm"
        className="shabad-toolbar__more"
        leftIcon={<Icon name="cog-four" className="sui-icon--base" />}
        onClick={() => dispatch(toggleSettingsPanel())}
      >
        More
      </PrimaryButton>
    </div>
  );
};

export default ShabadToolbar;
