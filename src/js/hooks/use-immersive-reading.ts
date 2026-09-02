import { useEffect } from 'react';
import { useHideOnScroll } from '@khalisfoundation/sikhi-ui';

const READING_CLASS = 'immersive-reading';
const HIDDEN_CLASS = 'immersive-chrome-hidden';

/**
 * Immersive reading mode for the shabad reader. Builds on the library's generic
 * `useHideOnScroll` and translates its direction state into two body classes
 * the SCSS hooks into:
 *  - `immersive-reading`        — the mode is on (adds transitions, makes the
 *                                 desktop settings bar sticky)
 *  - `immersive-chrome-hidden`  — chrome is currently hidden (scrolled down)
 *
 * Body classes (rather than a returned flag) are used so the CSS can reach
 * elements that live in different parts of the tree — the header in Layout, the
 * settings/bottom bars in BaaniPageLayout.
 */
export const useImmersiveReading = (enabled: boolean): void => {
  const { hidden } = useHideOnScroll({ enabled });

  // Toggle the mode class (and clean up both classes when the mode turns off
  // or the reader unmounts).
  useEffect(() => {
    const { body } = document;
    body.classList.toggle(READING_CLASS, enabled);
    return () => body.classList.remove(READING_CLASS, HIDDEN_CLASS);
  }, [enabled]);

  // Reflect the scroll direction onto the chrome-hidden class.
  useEffect(() => {
    document.body.classList.toggle(HIDDEN_CLASS, enabled && hidden);
  }, [enabled, hidden]);
};
