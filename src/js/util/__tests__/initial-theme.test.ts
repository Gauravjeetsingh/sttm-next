import { INITIAL_THEME_SCRIPT } from '../../../../common/constants';

const setSystemDarkMode = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: jest.fn().mockReturnValue({ matches }),
  });
};

const runInitialThemeScript = () => {
  new Function(INITIAL_THEME_SCRIPT)();
};

describe('initial theme script', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.style.removeProperty('--sui-semantic-background-page');
    document.documentElement.style.removeProperty('color-scheme');
  });

  it('uses the dark page background before hydration for a saved dark theme', () => {
    localStorage.setItem('sikhi-ui-theme', 'khalis-blue-dark');
    setSystemDarkMode(false);

    runInitialThemeScript();

    expect(
      document.documentElement.style.getPropertyValue('--sui-semantic-background-page')
    ).toBe('#040A13');
  });

  it('resolves the system theme before hydration', () => {
    localStorage.setItem('sikhi-ui-theme', 'system');
    setSystemDarkMode(true);

    runInitialThemeScript();

    expect(
      document.documentElement.style.getPropertyValue('--sui-semantic-background-page')
    ).toBe('#040A13');
  });

  it('keeps a saved light theme light even when the system is dark', () => {
    localStorage.setItem('sikhi-ui-theme', 'khalis-blue-light');
    setSystemDarkMode(true);

    runInitialThemeScript();

    expect(
      document.documentElement.style.getPropertyValue('--sui-semantic-background-page')
    ).toBe('#ffffff');
  });
});
