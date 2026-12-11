import { MAX_LARIVAAR_ASSIST_STRENGTH } from './maximum';
import { SEARCH_TYPES } from "./search-types";
import { VISRAAM } from './visraam';

export const DEFAULT_SEARCH_TYPE = SEARCH_TYPES.FIRST_LETTERS;
export const DEFAULT_SEARCH_SOURCE = 'all';
export const DEFAULT_SEARCH_WRITER = 'all';
export const DEFAULT_SEARCH_WRITERS = [];
export const DEFAULT_SEARCH_RAAG = 'all';
export const DEFAULT_SEARCH_RAAGS = [];
export const DEFAULT_TRANSLITERATION_LANGUAGES = ['english'];
export const DEFAULT_ENGLISH_TRANSLATION_LANGUAGES = ['BaniDB'];
export const DEFAULT_TRANSLATION_LANGUAGES = ['english'];
export const DEFAULT_STEEK_LANGUAGES = [];
export const DEFAULT_HINDI_TRANSLATION_LANGUAGES = [];
export const DEFAULT_LARIVAAR = false;
export const DEFAULT_LARIVAAR_ASSIST = false;
export const DEFAULT_UNICODE = false;
export const DEFAULT_SPLIT_VIEW = false;
export const DEFAULT_READING_MODE = false;
// Font sizes are now stored in **px** (was em). Defaults below match
// the previous em defaults: 2em → 32px, 1.2em → ~19px. localStorage
// migration in features/store/index.ts upgrades existing em values.
export const DEFAULT_FONT_SIZE = 32;
export const DEFAULT_TRANSLATION_FONT_SIZE = 19;
export const DEFAULT_TRANSLITERATION_FONT_SIZE = 19;
export const DEFAULT_LINE_HEIGHT = 1.2;
export const DEFAULT_LARIVAAR_ASSIST_STRENGTH = MAX_LARIVAAR_ASSIST_STRENGTH;
export const DEFAULT_FONT_FAMILY = 'gurmukhi_heavy';
// Font for search / side-panel result cards. These render Gurbani in a fixed
// Unicode font regardless of the reading-view setting, so the value is a full
// CSS font-family (quoted — 'Baloo Paaji 2' has spaces/a digit).
export const CARD_GURBANI_FONT = "'Baloo Paaji 2', sans-serif";
// The Khalis AI "Related Shabads" cards are a compact list, so they render the
// verse + translation a notch smaller than the full-size result cards (px).
export const AI_RELATED_GURBANI_FONT_SIZE = 22;
export const AI_RELATED_TRANSLATION_FONT_SIZE = 16;
export const DEFAULT_PAGE_TITLE = 'SikhiToTheMax';
export const DEFAULT_DARK_MODE = false;
export const DEFAULT_MAHAAN_KOSH_TOOLTIP = true;
// The people whose shared notes the reader has unticked in Meanings. Kept as
// a "hidden" list so someone who newly shares notes shows by default.
export const DEFAULT_HIDDEN_NOTE_SHARERS: string[] = [];
// Verse notes (your own and shared ones) show under the verses.
export const DEFAULT_SHOW_NOTES = true;
// The reader's own notes, within those.
export const DEFAULT_SHOW_OWN_NOTES = true;
export const DEFAULT_AUTO_SCROLL_MODE = false;
export const DEFAULT_IS_AUTOSCROLLING = false;
export const DEFAULT_PARAGRAPH_MODE = false;
export const DEFAULT_CENTER_ALIGN_GURBANI = false;
export const DEFAULT_RIGHT_ALIGN_GURBANI = false;
export const DEFAULT_VISRAAMS = false;
export const DEFAULT_IMMERSIVE_READING = false;
export const DEFAULT_VISRAAM_SOURCE = 'sttm';
export const DEFAULT_VISRAAM_STYLE = VISRAAM.TYPES['colored-words'];
export const DEFAULT_SEHAJ_PAATH_MODE = false;
export const DEFAULT_CARTOONIFIED_PAGES = false;
export const DEFAULT_SHABAD_AUDIO_PLAYER = true;
export const DEFAULT_SG_BAANI_LENGTH = 's'

// Presenter (fullscreen) view: how many verses are on screen at once. 0 shows
// the whole shabad, which is the default — any other value pages through it.
export const DEFAULT_PRESENT_VERSES_PER_PAGE = 0;

// The range the "Verse by Verse" count can be set to. One verse is the least
// that can be paged through; five is the most that still reads as a slide from
// the back of a hall. Shared by the settings panel that writes the value and
// the presenter that renders it, so a stored value out of range (an older
// setting, or a hand-edited localStorage entry) can't page past the ceiling.
export const MIN_PRESENT_VERSES_PER_PAGE = 1;
export const MAX_PRESENT_VERSES_PER_PAGE = 5;
