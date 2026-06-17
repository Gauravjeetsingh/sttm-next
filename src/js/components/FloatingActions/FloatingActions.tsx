import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { usePathname } from 'next/navigation';
import { PrimaryButton, Icon, useFullscreen } from '@sikhi-ui/core';
import {
  setAutoScrolling,
  setFullScreenMode as setFullScreenModeAction,
  setPothiTocOpen,
} from '@/features/actions';
import { clickEvent, ACTIONS } from '@/util/analytics';

interface Props {
  isShowAutoScroll?: boolean;
  isShowScrollToTop?: boolean;
  isShowFullScreen?: boolean;
  isShowSettings?: boolean;
}

export const FloatingActions: React.FC<Props> = ({
  isShowFullScreen,
  isShowScrollToTop,
}) => {
  const dispatch = useDispatch();
  const pathname = usePathname() ?? '';
  const isPothiTocOpen = useSelector(
    (state: { isPothiTocOpen?: boolean }) => state.isPothiTocOpen ?? false,
  );
  // Show the TOC toggle whenever the user is reading a specific Pothi —
  // either their own (`/mypothi/<id>`) or a shared one
  // (`/public/pothi/<ownerId>/<folderId>`). The drawer itself lives on
  // the reader page (MyPothiFolder / PublicPothiFolder) and reacts to
  // `isPothiTocOpen`.
  const isShowPothiToc =
    /^\/mypothi\/[^/]+/.test(pathname) ||
    /^\/public\/pothi\/[^/]+\/[^/]+/.test(pathname);
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen();
  const [footerOffset, setFooterOffset] = useState(0);
  const isFooterVisibleRef = useRef(false);

  useEffect(() => {
    const footer = document.querySelector('.footer') as HTMLElement | null;
    if (!footer) return;

    const updateOffset = () => {
      if (!isFooterVisibleRef.current) return;
      const footerTop = footer.getBoundingClientRect().top;
      setFooterOffset(Math.max(0, window.innerHeight - footerTop + 8));
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isFooterVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          updateOffset();
          window.addEventListener('scroll', updateOffset, { passive: true });
        } else {
          setFooterOffset(0);
          window.removeEventListener('scroll', updateOffset);
        }
      },
      { threshold: 0 }
    );

    observer.observe(footer);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateOffset);
    };
  }, []);

  // Sync Redux and body class with browser fullscreen state
  useEffect(() => {
    dispatch(setFullScreenModeAction(isFullscreen));
    document.body.classList.toggle('fullscreen-view', isFullscreen);
  }, [isFullscreen, dispatch]);

  const isShowNothing = !isShowFullScreen && !isShowScrollToTop && !isShowPothiToc;
  if (isShowNothing) return null;

  const handleScrollToTop = () => {
    clickEvent({ action: ACTIONS.SCROLL_TO_TOP, label: 'floating_action' });
    dispatch(setAutoScrolling(false));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFullScreen = () => {
    clickEvent({ action: ACTIONS.FULLSCREEN_TOGGLED, label: isFullscreen ? 'exit' : 'enter' });
    toggleFullscreen();
  };

  const handleToggleToc = () => {
    clickEvent({ action: ACTIONS.TOP_NAV_CLICKED, label: 'mypothi:toc-toggle' });
    dispatch(setPothiTocOpen(!isPothiTocOpen));
  };

  return (
    <div className="floating-actions" style={footerOffset > 0 ? { bottom: footerOffset } : undefined}>
      {isShowPothiToc && (
        <PrimaryButton
          mode="icon"
          shape="circle"
          size="sm"
          aria-label={isPothiTocOpen ? 'Close Table of Contents' : 'Open Table of Contents'}
          title="Table of Contents"
          onClick={handleToggleToc}
        >
          <Icon name="list" className="sui-icon--base" />
        </PrimaryButton>
      )}
      {isShowScrollToTop && (
        <PrimaryButton
          mode="icon"
          shape="circle"
          size="sm"
          aria-label="Scroll to top"
          onClick={handleScrollToTop}
        >
          <Icon name="chevron-up" className="sui-icon--base" />
        </PrimaryButton>
      )}
      {isShowFullScreen && (
        <PrimaryButton
          mode="icon"
          shape="circle"
          size="sm"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          onClick={handleFullScreen}
        >
          <Icon name={isFullscreen ? 'minimize' : 'maximize'} className="sui-icon--base" />
        </PrimaryButton>
      )}
    </div>
  );
};

export default FloatingActions;
