import React, { useState, useEffect, useCallback } from 'react';

const ProgressBar: React.FC = () => {
  const [percent, setPercent] = useState(0);

  const scrollListener = useCallback(() => {
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const maxY =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      setPercent(parseFloat((y / maxY).toPrecision(2)));
    });
  }, []);

  useEffect(() => {
    addEventListener('scroll', scrollListener, { passive: true });
    scrollListener();
    return () => removeEventListener('scroll', scrollListener);
  }, [scrollListener]);

  return (
    <div id="progressbar-root">
      <div
        className="progressbar"
        style={{
          transform: `scaleX(${percent}) translateZ(0)`,
          transformOrigin: '0 0',
        }}
      />
    </div>
  );
};

export default ProgressBar;
