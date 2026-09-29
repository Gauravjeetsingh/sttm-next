import React, { useEffect, useState } from 'react';
import { PresenterSlide } from '@khalisfoundation/sikhi-ui';
import { PRESENTER_SETTINGS, presenterThemeStyle } from './presenter-defaults';
import { PRESENTER_READY, isPresenterSlide, type PresenterSlideMessage } from './presenter-message';

/** The slide the embedding page posts (see presenter-message). */
const EmbeddedPresenter = () => {
  const [slide, setSlide] = useState<PresenterSlideMessage | null>(null);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (isPresenterSlide(event)) setSlide(event.data);
    };
    window.addEventListener('message', onMessage);
    window.parent.postMessage({ type: PRESENTER_READY }, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <div style={presenterThemeStyle(slide?.theme)}>
      <PresenterSlide
        line={slide?.line}
        announcement={slide?.announcement}
        settings={slide?.settings ?? PRESENTER_SETTINGS}
      />
    </div>
  );
};

export default EmbeddedPresenter;
