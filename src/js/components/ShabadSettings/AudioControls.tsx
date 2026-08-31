'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Toggle } from '@khalisfoundation/sikhi-ui';

import { toggleShabadAudioPlayer } from '@/features/actions';

interface AudioControlsProps {
  className?: string;
}

// "Audio Controls" settings panel: the audio player toggle.
export const AudioControls: React.FC<AudioControlsProps> = ({ className }) => {
  const dispatch = useDispatch();
  const showShabadAudioPlayer = useSelector(
    (state: { showShabadAudioPlayer: boolean }) => state.showShabadAudioPlayer,
  );

  return (
    <div className={['audio-controls-settings', className].filter(Boolean).join(' ')}>
      <section className="audio-controls-settings__group">
        <Toggle
          label="Audio Player"
          labelPosition="left"
          size="md"
          checked={showShabadAudioPlayer}
          onChange={() => dispatch(toggleShabadAudioPlayer())}
        />
      </section>
    </div>
  );
};
