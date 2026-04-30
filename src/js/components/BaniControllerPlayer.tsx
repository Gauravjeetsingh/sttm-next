import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Icon, PrimaryButton } from '@sikhi-ui/core';
import { clickEvent, ACTIONS } from '@/util/analytics';
import {
  requestControllerDisconnect,
  setControllerPaused,
} from '@/features/controller/controllerSlice';

interface BaniControllerPlayerProps {
  namespaceString?: string;
  onStop?: () => void;
}

export const BaniControllerPlayer: React.FC<BaniControllerPlayerProps> = ({
  namespaceString,
  onStop,
}) => {
  const dispatch = useDispatch();
  const isPaused = useSelector(
    (state: { controller?: { isPaused?: boolean } }) => Boolean(state.controller?.isPaused)
  );

  const displayCode = namespaceString || '—';

  const handleTogglePause = () => {
    const next = !isPaused;
    dispatch(setControllerPaused(next));
    clickEvent({
      action: ACTIONS.TOP_NAV_CLICKED,
      label: `bani_controller_${next ? 'paused' : 'resumed'}:${displayCode}`,
    });
  };

  const handleStop = () => {
    clickEvent({
      action: ACTIONS.TOP_NAV_CLICKED,
      label: `bani_controller_stopped:${displayCode}`,
    });
    dispatch(requestControllerDisconnect());
    onStop?.();
  };

  return (
    <Box variant="cool" className="bani-controller-player">
      <div className="bani-controller-player__text">
        <span className="bani-controller-player__title-strong bani-controller-player__title-label">Bani Controller:</span> Presenting to{' '}
        <span className="bani-controller-player__title-strong">{displayCode}</span>
      </div>
      <div className="bani-controller-player__controls">
        <PrimaryButton
          variant="link"
          shape="circle"
          mode="icon"
          size="xs"
          aria-label={isPaused ? 'Resume' : 'Pause'}
          className="bani-controller-player__icon-pause"
          onClick={handleTogglePause}
        >
          <Icon name={isPaused ? 'play-solid' : 'pause-solid'} className="sui-icon--base" />
        </PrimaryButton>
        <PrimaryButton
          variant="link"
          shape="circle"
          mode="icon"
          size="xs"
          aria-label="Stop"
          className="bani-controller-player__icon-stop"
          onClick={handleStop}
        >
          <Icon name="stop-solid" className="sui-icon--base" />
        </PrimaryButton>
      </div>
    </Box>
  );
};

export default BaniControllerPlayer;
