import {
  TRANSLATION_LANGUAGES,
  TRANSLITERATION_LANGUAGES,
  FONT_OPTIONS,
  VISRAAM,
  STEEK_LANGUAGES,
  SG_BAANIS,
  DEFAULT_SG_BAANI_LENGTH
} from '@/constants';

import {
  selectItemInArray,
  toFixedFloat,
  isShowAutoScrollRoute,
  isShowSehajPaathModeRoute,
} from '@/util';

import {
  LarivaarIcon,
  LarivaarAssistIcon,
  PlusIcon,
  MinusIcon,
  SizeControl,
  AlignCenterIcon,
  AlignLeftIcon,
  SplitViewIcon,
  ParagraphIcon,
  GearsIcon,
  DarkModeIcon,
  VishraamIcon,
  AkhandPaathIcon,
  MahaanKoshTooltipIcon,
} from '@/components/Icons/CustomIcons';

export interface SETTING_ACTIONS {
  setTranslationLanguages: (...args: unknown[]) => void,
  setTransliterationLanguages: (...args: unknown[]) => void,
  resetDisplayOptions: (...args: unknown[]) => void,
  resetFontOptions: (...args: unknown[]) => void,
  toggleVisraams: (...args: unknown[]) => void,
  toggleAutoScrollMode: (...args: unknown[]) => void,
  toggleLarivaarOption: (...args: unknown[]) => void,
  toggleLarivaarAssistOption: (...args: unknown[]) => void,
  setFontSize: (...args: unknown[]) => void,
  setTranslationFontSize: (...args: unknown[]) => void,
  setSteekLanguages: (...args: unknown[]) => void,
  setTransliterationFontSize: (...args: unknown[]) => void,
  setLineHeight: (...args: unknown[]) => void,
  toggleCenterAlignOption: (...args: unknown[]) => void,
  toggleSplitViewOption: (...args: unknown[]) => void,
  toggleDarkMode: (...args: unknown[]) => void,
  toggleMahaanKoshTooltip: (...args: unknown[]) => void,
  toggleParagraphMode: (...args: unknown[]) => void,
  toggleReadingMode: (...args: unknown[]) => void,
  toggleSehajPaathMode: (...args: unknown[]) => void,
  setVisraamSource: (...args: unknown[]) => void,
  setVisraamStyle: (...args: unknown[]) => void,
  changeFont: (...args: unknown[]) => void,
  toggleAdvancedOptions: (...args: unknown[]) => void,
  setLarivaarAssistStrength: (...args: unknown[]) => void,
  setSgBaaniLength: (...args: unknown[]) => void,

  location: {
    pathname: string,
  },
  larivaarAssistStrength: number,
  translationLanguages: string[],
  steekLanguages: string[],
  transliterationLanguages: string[],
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
}

export const QUICK_SETTINGS = ({
  setTranslationLanguages,
  setTransliterationLanguages,
  resetDisplayOptions,
  resetFontOptions,
  toggleVisraams,
  toggleLarivaarOption,
  toggleLarivaarAssistOption,
  setFontSize,
  toggleCenterAlignOption,
  toggleSplitViewOption,
  toggleAdvancedOptions,
  toggleParagraphMode,
  toggleReadingMode,
  toggleDarkMode,
  toggleMahaanKoshTooltip,
  setSteekLanguages,
  translationLanguages,
  transliterationLanguages,
  visraams,
  larivaarAssist,
  larivaar,
  fontSize,
  paragraphMode,
  readingMode,
  centerAlignGurbani,
  splitView,
  showAdvancedOptions,
  darkMode,
  mahaanKoshTooltip,
  location,
  steekLanguages,
}: SETTING_ACTIONS) => {

  const isSundarGutkaRoute = location.pathname.includes('sundar-gutka');
  return [
    {
      type: 'multiselect_checkbox',
      label: 'Display',
      collections: [{
          label: 'Transliteration',
          options: TRANSLITERATION_LANGUAGES,
          checked: transliterationLanguages,
          action: (lang: string) => {
            setTransliterationLanguages(
              selectItemInArray(lang, transliterationLanguages)
          )
        }
        },
        {
          label: 'Translation',
          options: TRANSLATION_LANGUAGES,
          checked: translationLanguages,
          action: (lang: string) => {
            setTranslationLanguages(
              selectItemInArray(lang, translationLanguages)
          )
        }
        },
        {
          label: 'Steek',
          options: STEEK_LANGUAGES,
          checked: steekLanguages,
          action: (lang: string) => {
          setSteekLanguages(
            selectItemInArray(lang, steekLanguages)
          )
        }
      }],
    },
    {
      type: 'icon-toggle',
      label: 'Font Size',
      controlsList: [
        {
          icon: MinusIcon,
          // Floor: 14px.
          action: () => fontSize > 14 && setFontSize(Math.max(fontSize - 4, 14)),
        },
        {
          control: SizeControl,
          actionType: 'change',
          action: (size: string | number) => { setFontSize(Number(size)); },
          value: fontSize,
        },
        {
          icon: PlusIcon,
          // Ceiling: 48px.
          action: () => fontSize < 48 && setFontSize(Math.min(fontSize + 4, 48)),
        },
      ],
    },
    { type: 'separator' },
    {
      type: 'icon-toggle',
      label: 'Text Align',
      controlsList: [
        {
          icon: AlignLeftIcon,
          action: () => {
            centerAlignGurbani && toggleCenterAlignOption();
          },
          value: !centerAlignGurbani,
        },
        {
          icon: AlignCenterIcon,
          action: () => {
            !centerAlignGurbani && toggleCenterAlignOption();
          },
          value: centerAlignGurbani,
        },
      ],
    },
    {
      type: 'icon-toggle',
      label: 'Split',
      controlsList: [
        {
          icon: SplitViewIcon,
          action: toggleSplitViewOption,
          value: splitView,
        },
      ],
    },
    {
      type: 'icon-toggle',
      label: 'Reading',
      controlsList: [
        {
          icon: AkhandPaathIcon,
          action: toggleReadingMode,
          value: readingMode,
        },
      ],
    },
    isSundarGutkaRoute ? {
          type: 'icon-toggle',
          label: "Paragraph",
          controlsList: [
            {
              icon: ParagraphIcon,
              action: toggleParagraphMode,
              value: paragraphMode,
        }
      ]
    } : {},
    {
      type: 'icon-toggle',
      label: 'Larivaar',
      controlsList: [
        {
          icon: LarivaarIcon,
          action: () => {
            toggleLarivaarOption();
          },
          value: larivaar,
        },
        {
          icon: LarivaarAssistIcon,
          action: () => {
            toggleLarivaarAssistOption();
          },
          value: larivaarAssist
        }
      ],
    },
    { type: 'separator' },
    {
      type: 'toggle-option',
      icon: DarkModeIcon,
      label: 'Dark Mode',
      checked: darkMode,
      action: toggleDarkMode,
    },
    {
      type: 'icon-toggle',
      label: 'Mahaan Kosh Tooltip',
      controlsList: [
        {
          icon: MahaanKoshTooltipIcon,
          action: toggleMahaanKoshTooltip,
          value: mahaanKoshTooltip,
        },
      ],
    },
    {
      type: 'toggle-option',
      icon: VishraamIcon,
      label: 'Vishraams',
      checked: visraams,
      action: toggleVisraams,
    },
    { type: 'separator' },
    {
      type: 'text-option',
      label: 'Reset',
      action: () => {
        resetDisplayOptions();
        resetFontOptions();
        larivaarAssist && toggleLarivaarAssistOption();
        larivaar && toggleLarivaarOption();
      },
    },
    {
      type: 'icon-text-toggle',
      icon: GearsIcon,
      label: 'Advanced',
      value: showAdvancedOptions,
      action: toggleAdvancedOptions,
    },
  ];
}

export const ADVANCED_SETTINGS = ({
  setVisraamSource,
  setVisraamStyle,
  setLineHeight,
  larivaarAssistStrength,
  lineHeight,
  changeFont,
  sehajPaathMode,
  toggleSehajPaathMode,
  larivaarAssist,
  setSgBaaniLength,

  setLarivaarAssistStrength,
  toggleAutoScrollMode,
  autoScrollMode,
  visraamSource,
  visraamStyle,
  fontFamily,
  setTranslationFontSize,
  setTransliterationFontSize,
  translationFontSize,
  transliterationFontSize,
  location,
  sgBaaniLength
}: SETTING_ACTIONS) => {
  const isShowAutoScroll = isShowAutoScrollRoute(location.pathname);
  const isSundarGutkaRoute = location.pathname.includes('sundar-gutka');
  const isShowSehajPaathMode = isShowSehajPaathModeRoute(location.pathname);

  return [
    isShowAutoScroll ? {
      type: 'toggle-option',
      label: 'Auto Scroll',
      checked: autoScrollMode,
      action: toggleAutoScrollMode,
    } : {},
    isShowSehajPaathMode ? {
      type: 'icon-toggle',
      icon: AkhandPaathIcon,
      label: 'Sehaj Paath Mode',
      checked: sehajPaathMode,
      stage: 'beta',
      action: toggleSehajPaathMode,
    } : {},
    {
      type: 'icon-toggle',
      label: 'Line Height',
      controlsList: [
        {
          icon: MinusIcon,
          action: () => setLineHeight(Math.max(toFixedFloat(lineHeight - 0.2), 1.2)),
        },
        {
          control: SizeControl,
          controlOptions: [1.2, 1.4, 1.6, 1.8, 2],
          actionType: 'change',
          action: (val: number) => setLineHeight(toFixedFloat(val)),
          value: lineHeight
        },
        {
          icon: PlusIcon,
          action: () => setLineHeight(Math.min(toFixedFloat(lineHeight + 0.2), 2)),
        },
      ],
    },
    {
      type: 'icon-toggle',
      label: 'Translation',
      controlsList: [
        {
          // Floor: 12px.
          icon: MinusIcon,
          action: () => setTranslationFontSize(Math.max(translationFontSize - 4, 12)),
        },
        {
          control: SizeControl,
          controlOptions: [12, 16, 20, 24, 28, 32, 36],
          actionType: 'change',
          action: (size: number) => setTranslationFontSize(Number(size)),
          value: translationFontSize,
        },
        {
          // Ceiling: 36px.
          icon: PlusIcon,
          action: () => setTranslationFontSize(Math.min(translationFontSize + 4, 36)),
        },
      ],
    },
    {
      type: 'icon-toggle',
      label: 'Transliteration',
      controlsList: [
        {
          // Floor: 12px.
          icon: MinusIcon,
          action: () => setTransliterationFontSize(Math.max(transliterationFontSize - 4, 12)),
        },
        {
          control: SizeControl,
          actionType: 'change',
          action: (size: number) => setTransliterationFontSize(Number(size)),
          value: transliterationFontSize,
        },
        {
          // Ceiling: 36px.
          icon: PlusIcon,
          action: () => setTransliterationFontSize(Math.min(transliterationFontSize + 4, 36)),
        },
      ],
    },
    larivaarAssist ? {
      type: 'icon-toggle',
      label: 'Larivaar contrast',
      controlsList: [
        {
          icon: MinusIcon,
          action: () => setLarivaarAssistStrength(Math.max(larivaarAssistStrength - 1, 1))
        },
        {
          control: SizeControl,
          controlOptions: [1, 2, 3, 4, 5],
          actionType: 'change',
          action: (strength: number) => setLarivaarAssistStrength(Number(strength)),
          value: larivaarAssistStrength,
        },
        {
          icon: PlusIcon,
          action: () => setLarivaarAssistStrength(Math.min(larivaarAssistStrength + 1, 5))
        },
      ],
    } : {},
    isSundarGutkaRoute ? {
      type: 'dropdown',
      label: 'Sundar Gutka Baanis Length',
      value: SG_BAANIS.find(({ length }) => sgBaaniLength == length)?.value,
      action: (selectedSgBaaniValue: string) => {
        const { length } = SG_BAANIS.find(({ value }) => String(value) === selectedSgBaaniValue) ?? { length: DEFAULT_SG_BAANI_LENGTH }
        setSgBaaniLength(length ? length : DEFAULT_SG_BAANI_LENGTH);
      },
      options: SG_BAANIS.map(({ name }) => name),
    } : {},
    {
      type: 'dropdown',
      label: 'Visraam Source',
      value: visraamSource,
      action: setVisraamSource,
      options: VISRAAM.SOURCES,
    },
    {
      type: 'dropdown',
      label: 'Visraam Style',
      value: visraamStyle,
      action: setVisraamStyle,
      options: VISRAAM.TYPES,
    },
    {
      type: 'dropdown',
      label: 'Font Family',
      value: fontFamily,
      action: changeFont,
      options: FONT_OPTIONS,
    },
  ]
}
