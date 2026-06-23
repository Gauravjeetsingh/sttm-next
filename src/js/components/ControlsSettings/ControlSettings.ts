import {
  TEXTS,
} from '@/constants';
import { IShabad } from '@/types/shabad';


export interface ISettingActions {
  setTranslationLanguages: () => {},
  setEnglishTranslationLanguages: (attr: string[]) => {},
  setHindiTranslationLanguages: (attr: string[]) => {},
  setTransliterationLanguages: () => {},
  resetDisplayOptions: () => {},
  resetFontOptions: () => {},
  toggleVisraams: () => {},
  toggleAutoScrollMode: () => {},
  toggleLarivaarOption: () => {},
  toggleLarivaarAssistOption: () => {},
  setFontSize: (attr: any) => {},
  setTranslationFontSize: (attr: any) => {},
  setSteekLanguages: (attr: string[]) => {},
  setTransliterationFontSize: () => {},
  setLineHeight: () => {},
  toggleCenterAlignOption: () => {},
  toggleSplitViewOption: () => {},
  toggleDarkMode: () => {},
  toggleMahaanKoshTooltip: () => {},
  toggleCartoonifiedPages: () => {},
  toggleShabadAudioPlayer: () => {},
  toggleParagraphMode: () => {},
  toggleReadingMode: () => {},
  toggleSehajPaathMode: () => {},
  toggleSettingsPanel: () => {},
  toggleKeyboardShortcutsPanel: () => {},
  setVisraamSource: () => {},
  setVisraamStyle: () => {},
  changeFont: () => {},
  toggleAdvancedOptions: () => {},
  setLarivaarAssistStrength: (attr: any) => {},
  setSgBaaniLength: (attr: any) => {},
  setSplitView: (attr: boolean) => {},
  setReadingMode: (attr: boolean) => {},
  setSehajPaathMode: (attr: boolean) => {},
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

export const HEADER_SETTINGS = ({
  toggleSettingsPanel,
  toggleKeyboardShortcutsPanel,
  showSettingsPanel,
  showKeyboardShortcutsPanel
}: ISettingActions) => {
  return [
    {
      type: 'header',
      label: showKeyboardShortcutsPanel ? 'Shortcuts' : 'Settings',
      value: showSettingsPanel,
      action: showKeyboardShortcutsPanel
        ? () => {
            toggleKeyboardShortcutsPanel(), toggleSettingsPanel();
          }
        : () => {
            toggleSettingsPanel();
          },
    },
  ];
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
      shortcut: ['f'],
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

// All quick-settings options moved to the ShabadSettings panels
// (Meanings / Display / ReadingMode / AudioControls / Others) — nothing renders
// under Quick Settings now.
export const QUICK_SETTINGS = (_props?: ISettingActions) => {
  return [];
}

// Font size / line height / translation & transliteration size controls moved
// to the Display settings panel — nothing renders under Advanced now.
export const ADVANCED_SETTINGS = (_props?: ISettingActions) => {
  return [];
}

export const RESET_SETTING = ({
  larivaarAssist,
  larivaar,
  resetDisplayOptions,
  resetFontOptions,
  toggleLarivaarAssistOption,
  toggleLarivaarOption,
}: ISettingActions) => (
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
