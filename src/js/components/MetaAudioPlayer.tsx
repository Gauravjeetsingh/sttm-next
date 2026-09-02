import React, { useRef, useState } from 'react';
import { CircularProgress, PrimaryButton, Icon, ProgressBar } from '@khalisfoundation/sikhi-ui';
import { clickEvent, ACTIONS } from '@/util/analytics';

interface MetaAudioPlayerProps {
  /** Audio source URL. */
  src?: string;
  /** First row — e.g. "Sri Guru Granth Sahib Ji, Raag Sorath on Ang: 620". */
  title: React.ReactNode;
  /** Second row — the author's name. */
  author?: React.ReactNode;
  /** Render the play/pause ring + seek bar (the text rows always show). */
  showPlayer?: boolean;
  /** Optional node rendered at the right of the meta info row (e.g. actions). */
  actions?: React.ReactNode;
}

// Compact shabad audio player: a play/pause button ringed by a circular
// progress loop (from the library), two rows of text on the right, and an
// interactable seek bar below (the same library ProgressBar the old player used).
const MetaAudioPlayer: React.FC<MetaAudioPlayerProps> = ({
  src,
  title,
  author,
  showPlayer = false,
  actions,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubValue, setScrubValue] = useState(0);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      clickEvent({ action: ACTIONS.AUDIO_PLAY_TOGGLED, label: 'playing' });
      void audio.play();
    } else {
      clickEvent({ action: ACTIONS.AUDIO_PLAY_TOGGLED, label: 'paused' });
      audio.pause();
    }
  };

  // While scrubbing, show the dragged value so the bar/ring don't jump from
  // timeupdate events fighting the drag.
  const displayedTime = isScrubbing ? scrubValue : currentTime;
  const percent = duration ? (displayedTime / duration) * 100 : 0;

  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLAudioElement>) => {
    if (!isScrubbing) setCurrentTime(e.currentTarget.currentTime);
  };

  const handleScrubStart = (value: number) => {
    setIsScrubbing(true);
    setScrubValue(value);
  };

  const handleScrub = (value: number) => {
    setScrubValue(value);
  };

  const handleScrubEnd = (value: number) => {
    const audio = audioRef.current;
    if (audio && Number.isFinite(audio.duration)) {
      audio.currentTime = Math.min(Math.max(0, value), audio.duration);
    }
    clickEvent({ action: ACTIONS.AUDIO_SEEKED, label: `position:${Math.round(value)}` });
    setCurrentTime(value);
    setIsScrubbing(false);
  };

  return (
    <div className="meta-audio">
      <div className="meta-audio__main">
        {showPlayer && (
          <CircularProgress value={percent} size={36} className="meta-audio__ring">
            <PrimaryButton
              className="meta-audio__btn"
              variant="plain"
              mode="icon"
              size="sm"
              aria-label={isPlaying ? 'Pause' : 'Play'}
              onClick={togglePlay}
            >
              <Icon
                name={isPlaying ? 'pause-solid' : 'play-solid'}
                className="sui-icon--base"
              />
            </PrimaryButton>
          </CircularProgress>
        )}

        <div className="meta-audio__text">
          <span className="meta-audio__title">{title}</span>
          {author != null && <span className="meta-audio__author">{author}</span>}
        </div>

        {actions != null && <div className="meta-audio__actions">{actions}</div>}
      </div>

      {showPlayer && isPlaying && (
        <div className="meta-audio__progress">
          <ProgressBar
            value={displayedTime}
            min={0}
            max={duration || 0}
            step={0.1}
            height={2}
            knobClassName="meta-audio__knob"
            onChange={handleScrub}
            onChangeStart={handleScrubStart}
            onChangeEnd={handleScrubEnd}
            aria-label="Seek"
          />
        </div>
      )}

      {showPlayer && (
        <audio
          ref={audioRef}
          src={src}
          preload="metadata"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            setIsPlaying(false);
            setCurrentTime(0);
          }}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={handleTimeUpdate}
        />
      )}
    </div>
  );
};

export default MetaAudioPlayer;
