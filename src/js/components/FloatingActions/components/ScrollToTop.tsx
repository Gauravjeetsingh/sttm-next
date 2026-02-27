import React, { useCallback } from 'react';
import { connect } from 'react-redux';

import { setAutoScrolling } from '../../../features/actions';
import Chevron from '../../Icons/Chevron';

interface ScrollToTopProps {
  disableSmoothScrollingAt?: number;
  setAutoScrolling: (value: boolean) => void;
}

const ScrollToTop: React.FC<ScrollToTopProps> = React.memo(({
  setAutoScrolling,
  disableSmoothScrollingAt = 6000,
}) => {
  const handleClick = useCallback(() => {
    const prevValue = document.body.style.scrollBehavior;

    // Stop the autoscrolling when we are doing scroll to top
    setAutoScrolling(false);

    // If user has scrolled for 4000 pixels, smooth scrolling would take a lot of time
    if (window.scrollY > disableSmoothScrollingAt) {
      document.body.style.scrollBehavior = document.documentElement.style.scrollBehavior =
        'auto';
    }

    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      requestAnimationFrame(() => {
        document.body.style.scrollBehavior = document.documentElement.style.scrollBehavior = prevValue;
      });
    });
  }, [setAutoScrolling, disableSmoothScrollingAt]);

  return (
    <div className="fab scroll-to-top" onClick={handleClick}>
      <Chevron direction={Chevron.DIRECTIONS.TOP} />
    </div>
  );
});

ScrollToTop.displayName = 'ScrollToTop';

// TODO: Take exactly what we need.
const stateToProps = () => ({});

const dispatchToProps = {
  setAutoScrolling,
};


export default connect(stateToProps, dispatchToProps)(ScrollToTop)
