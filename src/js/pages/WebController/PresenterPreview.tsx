import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  withDesktopFontSizes,
  type DesktopFontSizes,
} from '@/pages/Presenter/presenter-defaults';
import {
  PRESENTER_SLIDE,
  isPresenterReady,
  type PresenterSlideMessage,
} from '@/pages/Presenter/presenter-message';
import { toPresenterLine } from './presenter-line';

interface PresenterPreviewProps {
  /** The active verse, as the controller holds it. */
  verse?: object | null;
  /** A text slide, shown instead of the verse. */
  announcement?: string | null;
  /** The desktop's font sizes, so the preview is sized like the projector. */
  fontSizes?: DesktopFontSizes;
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * What the desktop projects: the active line on the projector slide. The
 * slide sizes itself in vh, so it runs in its own page (/presenter?embed=1)
 * in an iframe, and this posts it the slide.
 */
const PresenterPreview: React.FC<PresenterPreviewProps> = ({ verse, announcement, fontSizes }) => {
  const frameRef = useRef<HTMLIFrameElement>(null);

  const message = useMemo<PresenterSlideMessage>(
    () => ({
      type: PRESENTER_SLIDE,
      line: verse && !announcement ? toPresenterLine(verse) : null,
      announcement: announcement ? { text: escapeHtml(announcement), isGurmukhi: false } : null,
      settings: withDesktopFontSizes(fontSizes),
    }),
    [verse, announcement, fontSizes],
  );

  const post = useCallback(() => {
    frameRef.current?.contentWindow?.postMessage(message, window.location.origin);
  }, [message]);

  useEffect(post, [post]);

  // The page posts READY once it listens (it may load after the first post).
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source === frameRef.current?.contentWindow && isPresenterReady(event)) post();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [post]);

  return (
    <iframe
      ref={frameRef}
      className="presenter-preview"
      src="/presenter?embed=1"
      title="Projector preview"
    />
  );
};

export default PresenterPreview;
