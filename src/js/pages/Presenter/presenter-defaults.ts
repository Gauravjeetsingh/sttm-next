import type { CSSProperties } from 'react';
import type { PresenterSlideSettings } from '@khalisfoundation/sikhi-ui';

/** SikhiToTheMax desktop's default slide settings. */
export const PRESENTER_SETTINGS: PresenterSlideSettings = {
  gurbaniFontSize: 9,
  announcementFontSize: 7,
  content: [
    { type: 'translation-english', visible: true, fontSize: 5 },
    { type: 'teeka-punjabi', visible: true, fontSize: 4 },
    { type: 'transliteration-english', visible: true, fontSize: 4 },
  ],
  visraamSource: 'sttm2',
  translationEnglishSource: 'bdb',
  teekaSource: 'bdb',
};

/** The desktop's Dark theme, in Gurbani Akhar like its viewer. */
export const PRESENTER_THEME = {
  background: '#000',
  color: '#fff',
  width: '100vw',
  height: '100vh',
  overflow: 'hidden',
  '--sui-presenter-gurbani-color': '#c9e7ff',
  '--sui-presenter-translation-color': '#fff',
  '--sui-presenter-teeka-color': '#fff',
  '--sui-presenter-transliteration-color': '#fff',
  '--sui-presenter-gurmukhi-font': 'gurmukhi_thick',
  '--sui-presenter-teeka-font': 'gurmukhi_normal',
} as CSSProperties;

/** Font sizes as the desktop sends them to the controller (null: not shown). */
export interface DesktopFontSizes {
  gurbani?: number | null;
  translation?: number | null;
  teeka?: number | null;
  transliteration?: number | null;
}

/** The default settings with the desktop's font sizes, where it sent them. */
export const withDesktopFontSizes = (
  fontSizes: DesktopFontSizes | undefined,
): PresenterSlideSettings => {
  if (!fontSizes) return PRESENTER_SETTINGS;
  const sizeOf = (type: string) =>
    fontSizes[type.split('-')[0] as keyof DesktopFontSizes];
  return {
    ...PRESENTER_SETTINGS,
    gurbaniFontSize: fontSizes.gurbani ?? PRESENTER_SETTINGS.gurbaniFontSize,
    content: PRESENTER_SETTINGS.content?.map((row) => {
      const size = sizeOf(row.type);
      // null: the desktop isn't showing this row.
      if (size === null) return { ...row, visible: false };
      return { ...row, fontSize: size ?? row.fontSize };
    }),
  };
};
