'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Box, Icon, PrimaryButton, ProgressBar } from '@sikhi-ui/core';
import { clickEvent, ACTIONS } from '@/util/analytics';

interface ShabadAudioPlayerProps {
  src: string;
  /** Shown in the player header. */
  title: string;
  /** Optional courtesy / attribution line shown in the footer. */
  footerText?: string;
  className?: string;
  /** When provided, a close (×) button appears in the top-right and
   *  fires this callback. Caller is responsible for unmounting / hiding
   *  the player. */
  onClose?: () => void;
}

const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

const SKIP_SECONDS = 10;

const ShabadAudioPlayer: React.FC<ShabadAudioPlayerProps> = ({
  src,
  title,
  footerText,
  className,
  onClose,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubValue, setScrubValue] = useState(0);

  // Reset state when the source changes.
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setIsScrubbing(false);
  }, [src]);

  // Bind native audio events.
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);
    const onTime = () => {
      if (!isScrubbing) setCurrentTime(a.currentTime);
    };
    const onMeta = () => setDuration(a.duration || 0);

    a.addEventListener('play', onPlay);
    a.addEventListener('pause', onPause);
    a.addEventListener('ended', onEnded);
    a.addEventListener('timeupdate', onTime);
    a.addEventListener('loadedmetadata', onMeta);
    a.addEventListener('durationchange', onMeta);

    return () => {
      a.removeEventListener('play', onPlay);
      a.removeEventListener('pause', onPause);
      a.removeEventListener('ended', onEnded);
      a.removeEventListener('timeupdate', onTime);
      a.removeEventListener('loadedmetadata', onMeta);
      a.removeEventListener('durationchange', onMeta);
    };
  }, [isScrubbing]);

  const togglePlay = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      clickEvent({ action: ACTIONS.AUDIO_PLAY_TOGGLED, label: 'play' });
      void a.play();
    } else {
      clickEvent({ action: ACTIONS.AUDIO_PLAY_TOGGLED, label: 'pause' });
      a.pause();
    }
  }, []);

  const seekBy = useCallback((delta: number) => {
    const a = audioRef.current;
    if (!a || !Number.isFinite(a.duration)) return;
    clickEvent({
      action: ACTIONS.AUDIO_SKIP,
      label: delta > 0 ? 'forward' : 'back',
    });
    a.currentTime = Math.min(Math.max(0, a.currentTime + delta), a.duration);
  }, []);

  // Focus-scoped keyboard shortcuts. Fires only when the player root or
  // one of its descendants is focused (keydown bubbles up from focused
  // children — buttons / ProgressBar — to the root handler).
  //   Space      → toggle play/pause
  //   ArrowLeft  → skip back 10s
  //   ArrowRight → skip forward 10s
  // ProgressBar already handles ArrowLeft/Right for its own seek when
  // focused, so we only act when the event hasn't been handled there.
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.defaultPrevented) return;
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        clickEvent({ action: ACTIONS.AUDIO_KEYBOARD_SHORTCUT, label: 'space' });
        togglePlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        clickEvent({ action: ACTIONS.AUDIO_KEYBOARD_SHORTCUT, label: 'arrow-left' });
        seekBy(-SKIP_SECONDS);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        clickEvent({ action: ACTIONS.AUDIO_KEYBOARD_SHORTCUT, label: 'arrow-right' });
        seekBy(SKIP_SECONDS);
      }
    },
    [togglePlay, seekBy],
  );

  const handleScrubStart = useCallback((value: number) => {
    setIsScrubbing(true);
    setScrubValue(value);
  }, []);

  const handleScrub = useCallback((value: number) => {
    setScrubValue(value);
  }, []);

  const handleScrubEnd = useCallback((value: number) => {
    const a = audioRef.current;
    if (a && Number.isFinite(a.duration)) {
      a.currentTime = Math.min(Math.max(0, value), a.duration);
    }
    clickEvent({ action: ACTIONS.AUDIO_SEEKED, label: String(Math.round(value)) });
    setCurrentTime(value);
    setIsScrubbing(false);
  }, []);

  const displayedTime = isScrubbing ? scrubValue : currentTime;

  return (
    <Box
      variant="glass"
      className={`shabad-audio-player ${className || ''}`.trim()}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio ref={audioRef} src={src} preload="metadata" />

      {onClose && (
        <PrimaryButton
          variant="plain"
          mode="icon"
          size="sm"
          aria-label="Close audio player"
          className="shabad-audio-player__close"
          onClick={onClose}
        >
          <Icon name="x-circle-solid" className="sui-icon--base" />
        </PrimaryButton>
      )}

      <div className="shabad-audio-player__row">
        <h3 className="shabad-audio-player__title">{title}</h3>

        <div className="shabad-audio-player__controls">
          <PrimaryButton
            variant="plain"
            mode="icon"
            size="xs"
            aria-label="Skip back 10 seconds"
            className="shabad-audio-player__skip-btn"
            onClick={() => seekBy(-SKIP_SECONDS)}
          >
            <Icon name="skip-back-solid" className="sui-icon--sm" />
          </PrimaryButton>

          <PrimaryButton
            variant="link"
            shape="circle"
            mode="icon"
            size="xs"
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className={`shabad-audio-player__play-btn shabad-audio-player__play-btn--${isPlaying ? 'pause' : 'play'}`}
            onClick={togglePlay}
          >
            <Icon
              name={isPlaying ? 'pause-solid' : 'play-solid'}
              className="sui-icon--base"
            />
          </PrimaryButton>

          <PrimaryButton
            variant="plain"
            mode="icon"
            size="xs"
            aria-label="Skip forward 10 seconds"
            className="shabad-audio-player__skip-btn"
            onClick={() => seekBy(SKIP_SECONDS)}
          >
            <Icon name="skip-forward-solid" className="sui-icon--sm" />
          </PrimaryButton>
        </div>

        <span className="shabad-audio-player__time">
          {formatTime(displayedTime)} / {formatTime(duration)}
        </span>
      </div>

      <div className="shabad-audio-player__scrubber">
        <ProgressBar
          value={displayedTime}
          min={0}
          max={duration || 0}
          step={0.1}
          onChange={handleScrub}
          onChangeStart={handleScrubStart}
          onChangeEnd={handleScrubEnd}
          aria-label="Seek"
        />
      </div>

      {footerText && (
        <div className="shabad-audio-player__footer">{footerText}</div>
      )}
    </Box>
  );
};

export default ShabadAudioPlayer;
