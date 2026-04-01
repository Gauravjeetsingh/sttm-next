import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { PrimaryButton, Icon } from '@sikhi-ui/core';
import { setAutoScrolling, setFullScreenMode as setFullScreenModeAction } from '@/features/actions';
import { toggleFullScreenMode } from '@/util';
import { clickEvent, ACTIONS } from '@/util/analytics';

interface Props {
  isShowAutoScroll?: boolean;
  isShowScrollToTop?: boolean;
  isShowFullScreen?: boolean;
  isShowSettings?: boolean;
  showPinSettings?: boolean;
}

export const FloatingActions: React.FC<Props> = ({
  isShowFullScreen,
  isShowScrollToTop,
}) => {
  const dispatch = useDispatch();
  const fullScreenMode = useSelector((state: any) => state.fullScreenMode);

  const isShowNothing = !isShowFullScreen && !isShowScrollToTop;
  if (isShowNothing) return null;

  const handleScrollToTop = () => {
    clickEvent({ action: ACTIONS.SCROLL_TO_TOP, label: 'floating_action' });
    dispatch(setAutoScrolling(false));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFullScreen = () => {
    clickEvent({ action: ACTIONS.FULLSCREEN_TOGGLED, label: fullScreenMode ? 'exit' : 'enter' });
    try {
      toggleFullScreenMode(!fullScreenMode);
    } catch (err: any) {
      console.error(err.message);
    }
    dispatch(setFullScreenModeAction(!fullScreenMode));
  };

  return (
    <div className="floating-actions">
      {isShowScrollToTop && (
        <PrimaryButton
          mode="icon"
          shape="circle"
          size="sm"
          aria-label="Scroll to top"
          onClick={handleScrollToTop}
        >
          <Icon name="chevron-up-circle-solid" className="sui-icon--base" />
        </PrimaryButton>
      )}
      {isShowFullScreen && (
        <PrimaryButton
          mode="icon"
          shape="circle"
          size="sm"
          aria-label={fullScreenMode ? 'Exit fullscreen' : 'Enter fullscreen'}
          onClick={handleFullScreen}
        >
          <Icon name={fullScreenMode ? 'x-circle-solid' : 'cog-four'} className="sui-icon--base" />
        </PrimaryButton>
      )}
    </div>
  );
};

export default FloatingActions;
