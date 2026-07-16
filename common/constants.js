import API_URLS_CONSTANTS from './api-urls-constants';
const isProduction = process.env.NODE_ENV === 'production';
export const DARK_MODE_COOKIE = 'darkmode';
export const DARK_MODE_CLASS_NAME = 'dark-mode';
export const LANGUAGE_COOKIE = 'lang';
export const DEFAULT_LANGUAGE = 'en';

export const ONLINE_COLOR = '#01669b';
export const OFFLINE_COLOR = '#333333';

// Runs in <head> before React hydrates so the first paint uses the same page
// background that ThemeProvider will apply after it reads localStorage.
export const INITIAL_THEME_SCRIPT = `(function () {
  var storedTheme = 'system';

  try {
    storedTheme = localStorage.getItem('sikhi-ui-theme') || 'system';
  } catch (error) {
    // localStorage can be unavailable in privacy-restricted contexts.
  }

  var prefersDark = false;

  try {
    prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch (error) {
    // Fall back to the light theme when matchMedia is unavailable.
  }

  var isKnownTheme = storedTheme === 'system' ||
    storedTheme === 'khalis-blue-light' ||
    storedTheme === 'khalis-blue-dark';
  var isDark = storedTheme === 'khalis-blue-dark' ||
    ((storedTheme === 'system' || !isKnownTheme) && prefersDark);

  document.documentElement.style.setProperty(
    '--sui-semantic-background-page',
    isDark ? '#040A13' : '#ffffff'
  );
})();`;

export const BASIC_META_DESCRIPTION = `Search Sri Guru Granth Sahib Jee, Sri Dasam Granth Sahib, Bhai Gurdas Vaar, Bhai Nandlal Vaar, Bhai Gurdas Singh Vaar, Tankhanaama, Zafarnaama, Amrit Kirtan.`;

export const API_URL = isProduction
  ? API_URLS_CONSTANTS.PRODUCTION
  : API_URLS_CONSTANTS.DEVELOPMENT;
