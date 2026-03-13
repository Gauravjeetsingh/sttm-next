import React, { useRef, useMemo } from 'react';
import { connect, useDispatch } from 'react-redux';
import { Icon, Toolbar } from '@sikhi-ui/core';
import ControlsSettings from '../components/ControlsSettings/ControlsSettings';

import { showToast, copyToClipboard, shortenURL, multiviewFormattedShabad } from '../util';
import { isFalsy } from '../util/misc';
import { TEXTS } from '../constants';
import { clickEvent, ACTIONS } from '../util/analytics';
import { useMultiView, useFavourite, useGetUser, useShabadAudio } from '@/hooks';
import WhatsAppIcon from './Icons/WhatsApp';
import {
  setGurbaniVerses,
  setModalOpen,
  setSgBaaniLength,
  setFontSize,
  setTranslationFontSize,
  setTransliterationFontSize,
  setLineHeight,
  setTranslationLanguages,
  setSteekLanguages,
  setEnglishTranslationLanguages,
  setHindiTranslationLanguages,
  setTransliterationLanguages,
  setLarivaarAssistStrength,
  setSplitView,
  setReadingMode,
  setSehajPaathMode,
  resetDisplayOptions,
  resetFontOptions,
  toggleAdvancedOptions,
  toggleLarivaarAssistOption,
  toggleLarivaarOption,
  toggleTranslationOptions,
  toggleTransliterationOptions,
  toggleSettingsPanel,
  toggleKeyboardShortcutsPanel,
  toggleSplitViewOption,
  toggleDarkMode,
  toggleSehajPaathMode,
  toggleAutoScrollMode,
  toggleParagraphMode,
  toggleReadingMode,
  toggleVisraams,
  toggleMahaanKoshTooltip,
  setVisraamSource,
  setVisraamStyle,
  changeFont,
  toggleCenterAlignOption,
  closeSettingsPanel,
  closeMultiViewPanel,
  closePinSettings,
  toggleCartoonifiedPages,
  toggleShabadAudioPlayer,
  setMultiViewPanel,
} from '@/features/actions';

export const supportedMedia = ['addShabad', 'multiView', 'random', 'settings', 'print', 'copyAll', 'embed', 'copy'];

interface ControlsProps {
  showSettingsPanel: boolean;
  showPinSettings: boolean;
  highlight: string | number;
  gurbani: any[];
  onCopyAllClick: () => void;
  onEmbedClick: () => void;
  toggleTranslationOptions: () => void;
  toggleSettingsPanel: () => void;
  toggleLarivaarOption: () => void;
  toggleVisraams: () => void;
  toggleShabadAudioPlayer: () => void;
  [key: string]: any;
}

const Controls = (props: ControlsProps) => {
  const { showSettingsPanel, showPinSettings, highlight, gurbani, onCopyAllClick, onEmbedClick, showAdvancedControls = false, type, shabad } = props;
  const { isShabadPlayable } = useShabadAudio(type, shabad);
  const settingsRef = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch();

  const {
    toggleMultiView,
    addShabadToMultiView,
    removeShabadFromMultiView,
    isShabadInMultiView,
  } = useMultiView();

  const formattedShabad = useMemo(() => {
    if (!isFalsy(gurbani) && gurbani.length) {
      const selectedShabad = highlight
        ? (gurbani?.find(({ verseId }: { verseId: string | number }) => verseId === highlight) ?? gurbani[0])
        : gurbani[0];
      return multiviewFormattedShabad(selectedShabad);
    }
    return null;
  }, [highlight, gurbani]);

  const { user } = useGetUser();
  const { isFavourite, removeFavourite } = useFavourite(formattedShabad?.shabadId);
  const isUserFavourite = user && isFavourite;

  const handleFavouriteClick = () => {
    if (!formattedShabad) return;
    if (isUserFavourite) {
      removeFavourite.mutate(formattedShabad.shabadId);
    } else {
      dispatch(setGurbaniVerses(gurbani));
      dispatch(setModalOpen('addFavoriteShabad'));
    }
  };

  const isInMultiView = formattedShabad ? isShabadInMultiView(formattedShabad.verseId) : false;

  const handleToggleMultiViewShabad = () => {
    if (!formattedShabad) return;
    if (isInMultiView) {
      removeShabadFromMultiView(formattedShabad.verseId);
    } else {
      addShabadToMultiView(formattedShabad);
    }
  };

  const canShare = typeof window !== 'undefined' && 'share' in window.navigator;

  const toolbarItems: { icon: React.ReactNode; label: string; onClick: () => void; visible?: boolean }[] = [
    { icon: <Icon name="list" size={24} />, label: "Translations", onClick: () => props.toggleTranslationOptions() },
    { icon: <Icon name="cog" size={24} />, label: "Size & Font", onClick: () => props.toggleSettingsPanel() },
    { icon: <Icon name="repeat" size={24} />, label: "Larivaar", onClick: () => props.toggleLarivaarOption() },
    { icon: <Icon name="star" size={24} />, label: "Vishraam", onClick: () => props.toggleVisraams() },
    { icon: <Icon name="headphones" size={24} />, label: "Audio On", visible: isShabadPlayable, onClick: () => props.toggleShabadAudioPlayer() },
    { icon: <Icon name="printer" size={24} />, label: "Print", onClick: () => window.print() },
    { icon: <Icon name="copy" size={24} />, label: "Copy", onClick: onCopyAllClick },
    {
      icon: <Icon name="share" size={24} />,
      label: "Share",
      visible: canShare,
      onClick: () => {
        clickEvent({ action: ACTIONS.SHARE, label: 'web-share' });
        navigator.share({
          title: document.title,
          url: shortenURL(),
        } as ShareData);
      },
    },
    {
      icon: <WhatsAppIcon width={24} height={24} />,
      label: "WhatsApp",
      visible: canShare && showAdvancedControls,
      onClick: () => {
        clickEvent({ action: ACTIONS.SHARE, label: 'whatsapp' });
        window.open(
          `whatsapp://send?text=${encodeURIComponent(shortenURL())}%20${encodeURIComponent(document.title)}`
        );
      },
    },
    {
      icon: <Icon name="copy" size={24} />,
      label: "URL Copy",
      visible: showAdvancedControls,
      onClick: () =>
        copyToClipboard(shortenURL())
          .then(() => showToast(TEXTS.LINK_COPIED))
          .then(() => clickEvent({ action: ACTIONS.COPY_SHORT_URL, label: shortenURL() }))
          .catch(() => showToast(TEXTS.COPY_FAILURE)),
    },
    { icon: <Icon name="list" size={24} />, label: "Embed", visible: showAdvancedControls, onClick: onEmbedClick },
    {
      icon: <Icon name={isInMultiView ? "x-circle-solid" : "plus-circle"} size={24} />,
      label: isInMultiView ? "Remove Multi" : "Add to Multi",
      visible: showAdvancedControls,
      onClick: handleToggleMultiViewShabad,
    },
    { icon: <Icon name="panel-right-close" size={24} />, label: "Multi View", visible: showAdvancedControls, onClick: toggleMultiView },
    {
      icon: <Icon name="heart-solid" size={24} />,
      label: isUserFavourite ? "Unfavourite" : "Favourite",
      visible: !!user && showAdvancedControls,
      onClick: handleFavouriteClick,
    },
    { icon: <Icon name="random" size={24} />, label: "Random", visible: showAdvancedControls, onClick: () => { window.location.href = '/random'; } },
    { icon: <Icon name="cog-four" size={24} />, label: "All Options", onClick: () => props.toggleSettingsPanel() },
  ];

  return (
    <>
      <Toolbar className='controls-toolbar'>
        {toolbarItems
          .filter((item) => item.visible !== false)
          .map((item) => (
            <Toolbar.Item
              key={item.label}
              icon={item.icon}
              label={item.label}
              onClick={item.onClick}
            />
          ))}
      </Toolbar>
      {/* This is the settings panel */}
      <div
        ref={!showPinSettings ? settingsRef : undefined}
        className={`settings-panel ${showSettingsPanel ? 'settings-show' : ''}`}
      >
        {showSettingsPanel && (
          <ControlsSettings settingsRef={!showPinSettings ? settingsRef : undefined} {...props} />
        )}
      </div>
    </>
  );
};

// TODO: Take exactly what we need.
const mapStateToProps = (state: any) => state;

const mapDispatchToProps = {
  setFontSize,
  setTranslationFontSize,
  setTransliterationFontSize,
  setTranslationLanguages,
  setTransliterationLanguages,
  setSteekLanguages,
  setEnglishTranslationLanguages,
  setHindiTranslationLanguages,
  setLarivaarAssistStrength,
  setSgBaaniLength,
  setSplitView,
  setReadingMode,
  setSehajPaathMode,
  resetDisplayOptions,
  resetFontOptions,
  toggleAdvancedOptions,
  toggleLarivaarAssistOption,
  toggleLarivaarOption,
  toggleTranslationOptions,
  toggleTransliterationOptions,
  toggleSettingsPanel,
  toggleKeyboardShortcutsPanel,
  toggleSplitViewOption,
  toggleParagraphMode,
  toggleReadingMode,
  toggleSehajPaathMode,
  toggleDarkMode,
  toggleAutoScrollMode,
  toggleVisraams,
  toggleMahaanKoshTooltip,
  setLineHeight,
  setVisraamSource,
  setVisraamStyle,
  changeFont,
  toggleCenterAlignOption,
  closeSettingsPanel,
  closeMultiViewPanel,
  closePinSettings,
  toggleCartoonifiedPages,
  toggleShabadAudioPlayer,
  setMultiViewPanel,
};

// TODO: Connect individual components instead of all controls.
export default connect(mapStateToProps, mapDispatchToProps)(Controls);
