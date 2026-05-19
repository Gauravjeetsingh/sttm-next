import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Icon, PrimaryButton, ProgressBar } from '@sikhi-ui/core';

import { toFixedFloat } from '../util/numbers';
import { setAutoScrolling } from '@/features/actions';
import { clickEvent, ACTIONS } from '@/util/analytics';

type HideSliderScreenSize = 'never' | 'mobile' | 'tablet' | 'desktop';

interface AutoScrollControlProps {
  hideSliderScreenSize?: HideSliderScreenSize;
  isControlsAlwaysVisible?: boolean;
}

const MAX_SPEED = 100;
const MIN_SPEED = 1;
const SCROLL_THRESHOLD = 3.33;

const AutoScrollControl: React.FC<AutoScrollControlProps> = ({
  hideSliderScreenSize = 'never',
  isControlsAlwaysVisible = true,
}) => {
  const dispatch = useDispatch();
  const isAutoScrolling = useSelector(
    (state: { isAutoScrolling?: boolean }) => Boolean(state.isAutoScrolling),
  );
  const isLoadingAng = useSelector(
    (state: { isLoadingAng?: boolean }) => Boolean(state.isLoadingAng),
  );

  const [scrollingSpeed, setScrollingSpeed] = useState(30);
  const [autoScrollLoopMode, setAutoScrollLoopMode] = useState(false);

  // Refs that don't drive renders. Held in refs so handlers attached
  // once on mount can read the latest values without re-binding.
  const maxScrollPossibleRef = useRef(0);
  const nextScrollPositionRef = useRef(0);
  const slidingRef = useRef(false);
  const rafRef = useRef(0);
  const isAutoScrollingRef = useRef(isAutoScrolling);
  const scrollingSpeedRef = useRef(scrollingSpeed);
  const autoScrollLoopModeRef = useRef(autoScrollLoopMode);
  const isLoadingAngRef = useRef(isLoadingAng);

  useEffect(() => { isAutoScrollingRef.current = isAutoScrolling; }, [isAutoScrolling]);
  useEffect(() => { scrollingSpeedRef.current = scrollingSpeed; }, [scrollingSpeed]);
  useEffect(() => { autoScrollLoopModeRef.current = autoScrollLoopMode; }, [autoScrollLoopMode]);
  useEffect(() => { isLoadingAngRef.current = isLoadingAng; }, [isLoadingAng]);

  const setMaxScrollPossible = useCallback(() => {
    maxScrollPossibleRef.current =
      document.documentElement.scrollHeight - window.innerHeight;
  }, []);

  const clearScrollInterval = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
  }, []);

  const removeScroll = useCallback(() => {
    dispatch(setAutoScrolling(false));
    clearScrollInterval();
  }, [dispatch, clearScrollInterval]);

  // Held in a ref to break the circular dependency between
  // handleAutoScroll (which re-enters via setTimeout on loop) and
  // startScroll (which schedules handleAutoScroll).
  const startScrollRef = useRef<() => void>(() => {});

  const handleAutoScroll = useCallback(() => {
    if (!isAutoScrollingRef.current) return;

    const scrollY = window.pageYOffset || document.documentElement.scrollTop;

    if (scrollY >= maxScrollPossibleRef.current && !isLoadingAngRef.current) {
      setMaxScrollPossible();
      const isMaxScrollCrossed = maxScrollPossibleRef.current >= scrollY;
      if (isMaxScrollCrossed) {
        removeScroll();
        if (autoScrollLoopModeRef.current) {
          window.scrollTo(0, 0);
          setTimeout(() => {
            startScrollRef.current();
          }, 1000);
        }
      }
    }

    const movement = toFixedFloat(
      0.1 + (scrollingSpeedRef.current / 100) * SCROLL_THRESHOLD,
      2,
    );

    // Accumulate sub-pixel movement across frames. Math.round can only
    // step by 1px, so without this the loop floors back to the same
    // position every frame at low speeds and never advances (the old
    // code stopped moving at speed ≤ 11). Resync whenever the user
    // (or some other source) has scrolled away from our accumulator.
    if (Math.abs(nextScrollPositionRef.current - scrollY) > 2) {
      nextScrollPositionRef.current = scrollY;
    }
    nextScrollPositionRef.current += movement;
    window.scrollTo(0, Math.round(nextScrollPositionRef.current));

    rafRef.current = requestAnimationFrame(handleAutoScroll);
  }, [removeScroll, setMaxScrollPossible]);

  const startScroll = useCallback(() => {
    dispatch(setAutoScrolling(true));
    nextScrollPositionRef.current =
      window.pageYOffset || document.documentElement.scrollTop;
    setMaxScrollPossible();
    rafRef.current = requestAnimationFrame(handleAutoScroll);
  }, [dispatch, handleAutoScroll, setMaxScrollPossible]);

  useEffect(() => {
    startScrollRef.current = startScroll;
  }, [startScroll]);

  const toggleAutoScrollState = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (isAutoScrollingRef.current) {
        clickEvent({ action: ACTIONS.AUTOSCROLL_TOGGLED, label: 'off' });
        removeScroll();
      } else {
        clickEvent({ action: ACTIONS.AUTOSCROLL_TOGGLED, label: 'on' });
        startScroll();
      }
    },
    [removeScroll, startScroll],
  );

  const handleScrollSpeedChange = useCallback((newSpeed: number) => {
    if (!slidingRef.current) {
      requestAnimationFrame(() => {
        setScrollingSpeed(newSpeed);
        slidingRef.current = false;
      });
      slidingRef.current = true;
    }
  }, []);

  const setSpeed = useCallback(
    (operation: 'increment' | 'decrement') => () => {
      const current = scrollingSpeedRef.current;
      const next =
        operation === 'increment'
          ? Math.min(current + 10, MAX_SPEED)
          : Math.max(current - 10, MIN_SPEED);
      clickEvent({ action: ACTIONS.AUTOSCROLL_SPEED_CHANGED, label: String(next) });
      handleScrollSpeedChange(next);
    },
    [handleScrollSpeedChange],
  );

  const toggleLoopMode = useCallback(() => {
    setAutoScrollLoopMode((v) => {
      clickEvent({ action: ACTIONS.AUTOSCROLL_LOOP_TOGGLED, label: v ? 'off' : 'on' });
      return !v;
    });
  }, []);

  // Mount: attach global listeners, add the body class. Cleanup on unmount.
  useEffect(() => {
    const handleScrollbarClick = (e: MouseEvent) => {
      const isScrollbarClicked =
        window.innerWidth >= e.pageX && e.pageX >= document.body.scrollWidth;
      if (isScrollbarClicked) {
        e.preventDefault();
        e.stopPropagation();
        removeScroll();
      }
    };
    const onUserScroll = () => removeScroll();

    window.addEventListener('mousedown', handleScrollbarClick);
    window.addEventListener('touchmove', onUserScroll);
    window.addEventListener('wheel', onUserScroll);
    document.body.classList.add('autoscroll-mode');

    return () => {
      clearScrollInterval();
      window.removeEventListener('mousedown', handleScrollbarClick);
      window.removeEventListener('touchmove', onUserScroll);
      window.removeEventListener('wheel', onUserScroll);
      document.body.classList.remove('autoscroll-mode');
    };
  }, [removeScroll, clearScrollInterval]);

  const hideSliderClass =
    hideSliderScreenSize === 'never'
      ? ''
      : `auto-scroll-control__track--hide-${hideSliderScreenSize}`;
  const isShowControls = isControlsAlwaysVisible || isAutoScrolling;

  return (
    <Box variant="glass" className="auto-scroll-control">
      <label className="auto-scroll-control__label">
        Speed {`(${scrollingSpeed})`}
      </label>
      <div className="auto-scroll-control__row">
        <div
          className={`auto-scroll-control__panel auto-scroll-control__panel--${
            isShowControls ? 'visible' : 'hidden'
          }`}
        >
          <div className="auto-scroll-control__slider">
            <PrimaryButton
              variant="plain"
              mode="icon"
              size="xs"
              aria-label="Toggle loop"
              aria-pressed={autoScrollLoopMode}
              className={`auto-scroll-control__loop-btn${
                autoScrollLoopMode ? ' auto-scroll-control__loop-btn--on' : ''
              }`}
              onClick={toggleLoopMode}
            >
              <Icon name="refresh" className="sui-icon--sm" />
            </PrimaryButton>
            <PrimaryButton
              variant="plain"
              mode="icon"
              size="xs"
              aria-label="Decrease speed"
              className="auto-scroll-control__speed-btn"
              onClick={setSpeed('decrement')}
            >
              <Icon name="minus" className="sui-icon--sm" />
            </PrimaryButton>
            <div className={`auto-scroll-control__track ${hideSliderClass}`.trim()}>
              <ProgressBar
                value={scrollingSpeed}
                min={MIN_SPEED}
                max={MAX_SPEED}
                step={1}
                onChange={handleScrollSpeedChange}
                aria-label="Auto-scroll speed"
              />
            </div>
            <PrimaryButton
              variant="plain"
              mode="icon"
              size="xs"
              aria-label="Increase speed"
              className="auto-scroll-control__speed-btn"
              onClick={setSpeed('increment')}
            >
              <Icon name="plus" className="sui-icon--sm" />
            </PrimaryButton>
          </div>
        </div>
        <PrimaryButton
          variant="link"
          shape="circle"
          mode="icon"
          size="sm"
          aria-label={isAutoScrolling ? 'Pause auto-scroll' : 'Start auto-scroll'}
          className={`auto-scroll-control__play-btn auto-scroll-control__play-btn--${
            isAutoScrolling ? 'pause' : 'play'
          }`}
          onClick={toggleAutoScrollState}
        >
          <Icon
            name={isAutoScrolling ? 'pause-solid' : 'play-solid'}
            className="sui-icon--base"
          />
        </PrimaryButton>
      </div>
    </Box>
  );
};

export default AutoScrollControl;
