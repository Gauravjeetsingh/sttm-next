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

/**
 * The site's light / dark theme (sikhi-ui's tokens; the slide's Gurbani takes
 * the Gurbani verse colour), in Gurbani Akhar like the desktop's viewer.
 */
export const PRESENTER_THEME = {
  background: 'var(--sui-semantic-background-page)',
  color: 'var(--sui-semantic-foreground-default)',
  width: '100vw',
  height: '100vh',
  overflow: 'hidden',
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

/** A desktop viewer theme's colours, as the desktop sends them. */
export interface DesktopTheme {
  key?: string;
  backgroundColor?: string;
  gurbaniColor?: string;
  translationColor?: string;
  teekaColor?: string;
  transliterationColor?: string;
}

/** How the desktop's viewer shows a slide, as it sends it to the controller. */
export interface DesktopDisplay extends PresenterSlideSettings {
  theme?: DesktopTheme;
}

/** The slide settings from the desktop's display (everything but its theme). */
export const settingsFromDisplay = (display: DesktopDisplay): PresenterSlideSettings => {
  const settings: DesktopDisplay = { ...PRESENTER_SETTINGS, ...display };
  delete settings.theme;
  return settings;
};

/**
 * The page's style: the site's theme, or the desktop's theme colours where it
 * sent them.
 */
export const presenterThemeStyle = (theme?: DesktopTheme): CSSProperties => {
  if (!theme) return PRESENTER_THEME;
  const colors: Record<string, string | undefined> = {
    background: theme.backgroundColor,
    color: theme.translationColor,
    '--sui-presenter-gurbani-color': theme.gurbaniColor,
    '--sui-presenter-translation-color': theme.translationColor,
    '--sui-presenter-teeka-color': theme.teekaColor,
    '--sui-presenter-transliteration-color': theme.transliterationColor,
  };
  const set = Object.fromEntries(Object.entries(colors).filter(([, value]) => value));
  return { ...PRESENTER_THEME, ...set } as CSSProperties;
};
