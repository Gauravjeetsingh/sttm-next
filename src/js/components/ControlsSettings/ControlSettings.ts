import {
  TEXTS,
} from '@/constants';
import { IShabad } from '@/types/shabad';


export interface ISettingActions {
  setTranslationLanguages: () => void,
  setEnglishTranslationLanguages: (attr: string[]) => void,
  setHindiTranslationLanguages: (attr: string[]) => void,
  setTransliterationLanguages: () => void,
  resetDisplayOptions: () => void,
  resetFontOptions: () => void,
  toggleVisraams: () => void,
  toggleAutoScrollMode: () => void,
  toggleLarivaarOption: () => void,
  toggleLarivaarAssistOption: () => void,
  setFontSize: (attr: number) => void,
  setTranslationFontSize: (attr: number) => void,
  setSteekLanguages: (attr: string[]) => void,
  setTransliterationFontSize: () => void,
  setLineHeight: () => void,
  toggleCenterAlignOption: () => void,
  toggleSplitViewOption: () => void,
  toggleDarkMode: () => void,
  toggleMahaanKoshTooltip: () => void,
  toggleCartoonifiedPages: () => void,
  toggleShabadAudioPlayer: () => void,
  toggleParagraphMode: () => void,
  toggleReadingMode: () => void,
  toggleSehajPaathMode: () => void,
  toggleSettingsPanel: () => void,
  toggleKeyboardShortcutsPanel: () => void,
  setVisraamSource: () => void,
  setVisraamStyle: () => void,
  changeFont: () => void,
  toggleAdvancedOptions: () => void,
  setLarivaarAssistStrength: (attr: number) => void,
  setSgBaaniLength: (attr: number) => void,
  setSplitView: (attr: boolean) => void,
  setReadingMode: (attr: boolean) => void,
  setSehajPaathMode: (attr: boolean) => void,
  location: {
    pathname?: string,
  },
  larivaarAssistStrength: number,
  translationLanguages: string[],
  englishTranslationLanguages: string[],
  hindiTranslationLanguages: string[],
  steekLanguages: string[],
  transliterationLanguages: string[],
  showSettingsPanel: string,
  showKeyboardShortcutsPanel: string,
  visraams: boolean,
  visraamSource: string,
  visraamStyle: string,
  larivaarAssist: boolean,
  larivaar: boolean,
  fontSize: number,
  translationFontSize: number,
  transliterationFontSize: number,
  paragraphMode: boolean,
  readingMode: boolean,
  sehajPaathMode: boolean,
  autoScrollMode: boolean,
  lineHeight: number,
  centerAlignGurbani: boolean,
  splitView: boolean,
  darkMode: boolean,
  mahaanKoshTooltip: boolean,
  sgBaaniLength: string,
  fontFamily: string,
  showAdvancedOptions: boolean,
  showCartoonifiedPages: boolean,
  showShabadAudioPlayer: boolean,
  gurbani?: Array<IShabad | { shabad: IShabad }>,
}

export const KEYBOARD_SHORTCUTS = () =>{
  return [
    {
      type: 'keyboard-shortcut-options',
      label: 'Larivar',
      shortcut: ['l'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Larivar Assist',
      shortcut: ['shift+l'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Vishraams',
      shortcut: ['v'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'AutoScroll Mode',
      shortcut: ['a'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Dark Mode',
      shortcut: ['o'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Split Mode',
      shortcut: ['/'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'FullScreen Mode',
      shortcut: ['shift+f'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Reading Mode',
      shortcut: ['r'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Unicode',
      shortcut: ['u'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Center Align',
      shortcut: ['(cmd)ctrl+shift+c'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'English Translation',
      shortcut: ['e'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Punjabi Translation',
      shortcut: ['t'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Spanish Translation',
      shortcut: ['s'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'English Transliteration',
      shortcut: ['shift+e'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Shahmukhi Transliteration',
      shortcut: ['shift+s'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Hindi Transliteration',
      shortcut: ['shift+h'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Increase Font Size',
      shortcut: ['+'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Decrease Font Size',
      shortcut: ['-'],
    },
    {
      type: 'keyboard-shortcut-options',
      label: 'Search Bar',
      shortcut: ['(cmd)ctrl+/'],
    },
]
}

// Only the fields this reset actually reads — keeps callers from having to
// satisfy the full ISettingActions shape (e.g. `location`) they don't use.
// Actions are typed `() => void` (bound dispatchers) rather than ISettingActions'
// `() => {}` return, which real action creators don't satisfy.
interface ResetSettingProps {
  larivaarAssist: boolean;
  larivaar: boolean;
  resetDisplayOptions: () => void;
  resetFontOptions: () => void;
  toggleLarivaarAssistOption: () => void;
  toggleLarivaarOption: () => void;
}

export const RESET_SETTING = ({
  larivaarAssist,
  larivaar,
  resetDisplayOptions,
  resetFontOptions,
  toggleLarivaarAssistOption,
  toggleLarivaarOption,
}: ResetSettingProps) => (
  {
    type: 'reset-button',
    label: TEXTS.RESET,
    action: () => {
      resetDisplayOptions();
      resetFontOptions();
      larivaarAssist && toggleLarivaarAssistOption();
      larivaar && toggleLarivaarOption();
    },
  }
)
