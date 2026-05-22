'use client';

import React, { useEffect, useState, useCallback } from 'react';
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
  /** Reserved for the upcoming library compact variant. Currently only
   *  surfaces a debug class so we can see when it would trigger. */
  compact?: boolean;
}

const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

const SKIP_SECONDS = 10;

// Module-level singleton audio element. The player UI can mount in
// multiple places at once (standalone floating host + a copy inside the
// merged FatehTabs panel), and the merged copy unmounts when the user
// switches to the Auto Scroll tab. If the <audio> lived in JSX, playback
// would die with the unmount. Keeping a single element appended to
// document.body lets any number of UI instances drive the same playback.
// We never tear the element down — React StrictMode (dev) double-invokes
// mount effects, and any ref-counted destroy would kill playback during
// the phantom unmount.
let sharedAudio: HTMLAudioElement | null = null;

const getSharedAudio = (): HTMLAudioElement => {
  if (!sharedAudio) {
    sharedAudio = document.createElement('audio');
    sharedAudio.preload = 'metadata';
    sharedAudio.style.display = 'none';
    document.body.appendChild(sharedAudio);
  }
  return sharedAudio;
};

// Test-only escape hatch: the singleton survives across tests in Jest
// just like it would across page navigation, so test setups need a way
// to reset it to a clean state.
export const __resetSharedAudioForTests = () => {
  if (sharedAudio) {
    sharedAudio.pause();
    sharedAudio.removeAttribute('src');
    sharedAudio.remove();
    sharedAudio = null;
  }
};

const ShabadAudioPlayer: React.FC<ShabadAudioPlayerProps> = ({
  src,
  title,
  footerText,
  className,
  onClose,
  compact = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(
    () => !!sharedAudio && !sharedAudio.paused,
  );
  const [currentTime, setCurrentTime] = useState(
    () => sharedAudio?.currentTime ?? 0,
  );
  const [duration, setDuration] = useState(
    () => sharedAudio?.duration || 0,
  );
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubValue, setScrubValue] = useState(0);

  // Sync the singleton's src with this instance's src prop. Only swap
  // when actually different so we don't restart playback unnecessarily.
  // Ignore empty/falsy src — a sibling instance (e.g. the merged copy
  // mounting alongside the standalone one) starts with an empty URL
  // before its useShabadAudio resolves, and we don't want that initial
  // empty value to clobber an already-playing source.
  useEffect(() => {
    if (!src) return;
    const a = getSharedAudio();
    // Compare against the literal string we previously assigned. Reading
    // a.src normalizes to an absolute URL, which would mismatch a
    // relative src prop and trigger a needless reload.
    if (a.dataset.boundSrc !== src) {
      a.dataset.boundSrc = src;
      a.src = src;
      a.load();
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setIsScrubbing(false);
    }
  }, [src]);

  // Bind native audio events.
  useEffect(() => {
    const a = getSharedAudio();
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);
    const onTime = () => {
      if (!isScrubbing) setCurrentTime(a.currentTime);
    };
    const onMeta = () => setDuration(a.duration || 0);

    // Reflect the current state at attach time (the singleton may have
    // already been mid-playback before this instance mounted).
    setIsPlaying(!a.paused);
    if (Number.isFinite(a.duration)) setDuration(a.duration || 0);
    if (!isScrubbing) setCurrentTime(a.currentTime);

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
    const a = sharedAudio;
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
    const a = sharedAudio;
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
    const a = sharedAudio;
    if (a && Number.isFinite(a.duration)) {
      a.currentTime = Math.min(Math.max(0, value), a.duration);
    }
    clickEvent({ action: ACTIONS.AUDIO_SEEKED, label: String(Math.round(value)) });
    setCurrentTime(value);
    setIsScrubbing(false);
  }, []);

  const displayedTime = isScrubbing ? scrubValue : currentTime;

  // Closing should stop playback and rewind, since the singleton would
  // otherwise keep the audio element warm and resume from the same spot
  // the next time the player is opened.
  const handleClose = useCallback(() => {
    if (sharedAudio) {
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    }
    onClose?.();
  }, [onClose]);

  return (
    <Box
      variant="glass"
      className={`shabad-audio-player ${compact ? 'shabad-audio-player--compact' : ''} ${className || ''}`.trim()}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      {onClose && (
        <PrimaryButton
          variant="plain"
          mode="icon"
          size="sm"
          aria-label="Close audio player"
          className="shabad-audio-player__close"
          onClick={handleClose}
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
