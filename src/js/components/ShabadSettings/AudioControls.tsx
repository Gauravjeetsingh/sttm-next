'use client';

import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Toggle, Range } from '@sikhi-ui/core';

import { toggleShabadAudioPlayer, toggleAutoScrollMode } from '@/features/actions';
import { getAutoScrollSpeed, setAutoScrollSpeed } from '@/components/AutoScrollControl';

interface AudioControlsProps {
  className?: string;
}

const MIN_SPEED = 1;
const MAX_SPEED = 100;

// "Audio Controls" settings panel: audio player + auto-scroll toggles and the
// auto-scroll speed slider.
export const AudioControls: React.FC<AudioControlsProps> = ({ className }) => {
  const dispatch = useDispatch();
  const showShabadAudioPlayer = useSelector(
    (state: { showShabadAudioPlayer: boolean }) => state.showShabadAudioPlayer,
  );
  const autoScrollMode = useSelector((state: { autoScrollMode: boolean }) => state.autoScrollMode);
  const [speed, setSpeed] = useState(getAutoScrollSpeed());

  const handleSpeedChange = (value: number) => {
    setSpeed(value);
    setAutoScrollSpeed(value);
  };

  return (
    <div className={['audio-controls-settings', className].filter(Boolean).join(' ')}>
      <h4 className="audio-controls-settings__heading">Audio Controls</h4>
      <section className="audio-controls-settings__group">
        <Toggle
          label="Audio Player"
          labelPosition="left"
          size="md"
          checked={showShabadAudioPlayer}
          onChange={() => dispatch(toggleShabadAudioPlayer())}
        />
        <Toggle
          label="Auto Scroll"
          labelPosition="left"
          size="md"
          checked={autoScrollMode}
          onChange={() => dispatch(toggleAutoScrollMode())}
        />
        <div className="audio-controls-settings__row">
          <span className="audio-controls-settings__label">Auto Scroll Speed</span>
          <Range
            value={speed}
            min={MIN_SPEED}
            max={MAX_SPEED}
            step={1}
            visualStep={20}
            onChange={handleSpeedChange}
            aria-label="Auto scroll speed"
          />
        </div>
      </section>
    </div>
  );
};
