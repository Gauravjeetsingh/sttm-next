import React, { useState, useEffect, useCallback } from 'react';
import { ProgressBar as SuiProgressBar } from '@khalisfoundation/sikhi-ui';

const ProgressBar: React.FC = () => {
  const [percent, setPercent] = useState(0);

  const scrollListener = useCallback(() => {
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const maxY =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      setPercent(maxY > 0 ? (y / maxY) * 100 : 0);
    });
  }, []);

  useEffect(() => {
    addEventListener('scroll', scrollListener, { passive: true });
    scrollListener();
    return () => removeEventListener('scroll', scrollListener);
  }, [scrollListener]);

  return (
    <div id="progressbar-root">
      <SuiProgressBar
        value={percent}
        min={0}
        max={100}
        showKnob={false}
        height={3}
        aria-label="Reading progress"
      />
    </div>
  );
};

export default ProgressBar;
