import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { PrimaryButton, Icon } from '@sikhi-ui/core';
import { setAutoScrolling, setFullScreenMode as setFullScreenModeAction } from '@/features/actions';
import { toggleFullScreenMode } from '@/util';

interface Props {
  isShowAutoScroll?: boolean;
  isShowScrollToTop?: boolean;
  isShowFullScreen?: boolean;
  isShowSettings?: boolean;
  isShowAI?: boolean;
  showPinSettings?: boolean;
  onAIClick?: () => void;
  isAIActive?: boolean;
}

export const FloatingActions: React.FC<Props> = ({
  isShowFullScreen,
  isShowScrollToTop,
  isShowAI,
  onAIClick,
  isAIActive,
}) => {
  const dispatch = useDispatch();
  const fullScreenMode = useSelector((state: any) => state.fullScreenMode);

  const isShowNothing = !isShowFullScreen && !isShowScrollToTop && !isShowAI;
  if (isShowNothing) return null;

  const handleScrollToTop = () => {
    dispatch(setAutoScrolling(false));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFullScreen = () => {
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
      {isShowAI && (
        <PrimaryButton
          variant={isAIActive ? 'default' : 'outline'}
          mode="icon"
          shape="circle"
          size="sm"
          aria-label="Ask AI"
          onClick={onAIClick}
        >
          <Icon name="star-solid" className="sui-icon--base" />
        </PrimaryButton>
      )}
    </div>
  );
};

export default FloatingActions;
