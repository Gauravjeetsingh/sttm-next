import {
  PRESENTER_SETTINGS,
  PRESENTER_THEME,
  presenterThemeStyle,
  settingsFromDisplay,
  withDesktopFontSizes,
} from '../presenter-defaults';

describe('withDesktopFontSizes', () => {
  it('keeps the defaults without desktop sizes', () => {
    expect(withDesktopFontSizes(undefined)).toBe(PRESENTER_SETTINGS);
  });

  it("uses the desktop's sizes and hides the rows it isn't showing", () => {
    const settings = withDesktopFontSizes({
      gurbani: 11,
      translation: 6,
      teeka: null,
      transliteration: 3,
    });
    expect(settings.gurbaniFontSize).toBe(11);
    expect(settings.content).toEqual([
      { type: 'translation-english', visible: true, fontSize: 6 },
      { type: 'teeka-punjabi', visible: false, fontSize: 4 },
      { type: 'transliteration-english', visible: true, fontSize: 3 },
    ]);
  });
});

describe('settingsFromDisplay', () => {
  it("takes the desktop's slide settings over the defaults, without its theme", () => {
    const settings = settingsFromDisplay({
      theme: { key: 'dark-theme' },
      larivaar: true,
      content: [{ type: 'teeka-punjabi', visible: true, fontSize: 6 }],
    });
    expect(settings).not.toHaveProperty('theme');
    expect(settings.larivaar).toBe(true);
    expect(settings.content).toEqual([{ type: 'teeka-punjabi', visible: true, fontSize: 6 }]);
    expect(settings.gurbaniFontSize).toBe(PRESENTER_SETTINGS.gurbaniFontSize);
  });
});

describe('presenterThemeStyle', () => {
  it("keeps the site's theme without the desktop's", () => {
    expect(presenterThemeStyle(undefined)).toBe(PRESENTER_THEME);
  });

  it("uses the desktop theme's colours where it sent them", () => {
    const style = presenterThemeStyle({
      backgroundColor: '#000',
      gurbaniColor: '#c9e7ff',
      teekaColor: '',
    }) as Record<string, string>;
    expect(style.background).toBe('#000');
    expect(style['--sui-presenter-gurbani-color']).toBe('#c9e7ff');
    expect(style).not.toHaveProperty('--sui-presenter-teeka-color');
    expect(style['--sui-presenter-gurmukhi-font']).toBe('gurmukhi_thick');
  });
});
