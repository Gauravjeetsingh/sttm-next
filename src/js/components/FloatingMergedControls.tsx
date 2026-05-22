'use client';

import React from 'react';
import { useDispatch } from 'react-redux';
import { FatehTab, FatehTabList, FatehTabPanel, FatehTabs } from '@sikhi-ui/core';
import ShabadAudioPlayer from '@/components/ShabadAudioPlayer';
import AutoScrollControl from '@/components/AutoScrollControl';
import { useShabadAudio, useShabadContext } from '@/hooks';
import { toggleShabadAudioPlayer } from '@/features/actions';

// Rendered inside ShabadProvider so we can pull the active shabad off
// the context. Both the audio player and auto-scroll control are
// mounted fresh here when the floating UIs merge — the originals stay
// in the DOM (visibility: hidden) so their rects keep useOverlap stable.
const FloatingMergedControls: React.FC = () => {
  const dispatch = useDispatch();
  const { shabadData } = useShabadContext();
  const type = shabadData?.type ?? 'shabad';
  const info = shabadData?.info ?? {};
  const { isShabadPlayable, shabadURL } = useShabadAudio(type, info);

  return (
    <div className="floating-controls-merged">
      <FatehTabs defaultIndex={0}>
        <FatehTabList variant="glass">
          <FatehTab>Audio</FatehTab>
          <FatehTab>Auto Scroll</FatehTab>
        </FatehTabList>
        <FatehTabPanel>
          {isShabadPlayable ? (
            <ShabadAudioPlayer
              src={shabadURL}
              title={type === 'hukamnama' ? 'Listen to Hukamnama' : 'Shabad player'}
              onClose={() => dispatch(toggleShabadAudioPlayer())}
            />
          ) : (
            <p className="floating-controls-merged__empty">No audio available.</p>
          )}
        </FatehTabPanel>
        <FatehTabPanel>
          <AutoScrollControl isControlsAlwaysVisible hideSliderScreenSize="never" />
        </FatehTabPanel>
      </FatehTabs>
    </div>
  );
};

export default FloatingMergedControls;
