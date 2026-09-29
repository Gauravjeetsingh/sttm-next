import { PRESENTER_SETTINGS, withDesktopFontSizes } from '../presenter-defaults';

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
