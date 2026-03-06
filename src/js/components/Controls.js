import React, { useRef, useMemo } from 'react';
import { connect } from 'react-redux';
import { Icon, Toolbar } from '@sikhi-ui/core';
import ControlsSettings from '../components/ControlsSettings/ControlsSettings';

import ShareButtons, { supportedMedia as _s } from './ShareButtons';
import { showToast, copyToClipboard, shortenURL, multiviewFormattedShabad } from '../util';
import { isFalsy } from '../util/misc';
import { useMultiView } from '@/hooks';
import {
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

export const supportedMedia = _s;

const Controls = (props) => {
  const { showSettingsPanel, showPinSettings, highlight, gurbani, onCopyAllClick, onEmbedClick } = props;
  const settingsRef = useRef(null);

  const {
    showMultiViewPanel,
    toggleMultiView,
    addShabadToMultiView,
    removeShabadFromMultiView,
    isShabadInMultiView,
  } = useMultiView();

  const formattedShabad = useMemo(() => {
    if (!isFalsy(gurbani) && gurbani.length) {
      const selectedShabad = highlight
        ? (gurbani?.find(({ verseId }) => verseId === highlight) ?? gurbani[0])
        : gurbani[0];
      return multiviewFormattedShabad(selectedShabad);
    }
    return null;
  }, [highlight, gurbani]);

  const isInMultiView = formattedShabad ? isShabadInMultiView(formattedShabad.verseId) : false;

  const handleToggleMultiViewShabad = () => {
    if (!formattedShabad) return;
    if (isInMultiView) {
      removeShabadFromMultiView(formattedShabad.verseId);
    } else {
      addShabadToMultiView(formattedShabad);
    }
  };

  return (
    <>
      <Toolbar>
        <Toolbar.Item
          icon={<Icon name="list" size={24} />}
          label="Translations"
          onClick={() => props.toggleTranslationOptions()}
        />
        <Toolbar.Item
          icon={<Icon name="cog" size={24} />}
          label="Size & Font"
          onClick={() => props.toggleSettingsPanel()}
        />
        <Toolbar.Item
          icon={<Icon name="repeat" size={24} />}
          label="Larivaar"
          onClick={() => props.toggleLarivaarOption()}
        />
        <Toolbar.Item
          icon={<Icon name="star" size={24} />}
          label="Vishraam"
          onClick={() => props.toggleVisraams()}
        />
        <Toolbar.Item
          icon={<Icon name="headphones" size={24} />}
          label="Audio On"
          onClick={() => props.toggleShabadAudioPlayer()}
        />
        <Toolbar.Item
          icon={<Icon name="printer" size={24} />}
          label="Print"
          onClick={() => window.print()}
        />
        <Toolbar.Item
          icon={<Icon name="copy" size={24} />}
          label="Copy"
          onClick={onCopyAllClick}
        />
        <Toolbar.Item
          icon={<Icon name="share" size={24} />}
          label="Share"
          onClick={() => ShareButtons.handleShare()}
        />
        <Toolbar.Item
          icon={<Icon name="copy" size={24} />}
          label="URL Copy"
          onClick={() => copyToClipboard(shortenURL()).then(() => showToast('URL copied to clipboard'))}
        />
        <Toolbar.Item
          icon={<Icon name="list" size={24} />}
          label="Embed"
          onClick={onEmbedClick}
        />
        <Toolbar.Item
          icon={<Icon name={isInMultiView ? "x-circle-solid" : "plus-circle"} size={24} />}
          label={isInMultiView ? "Remove Multi" : "Add to Multi"}
          onClick={handleToggleMultiViewShabad}
        />
        <Toolbar.Item
          icon={<Icon name="panel-right-close" size={24} />}
          label="Multi View"
          onClick={toggleMultiView}
        />
        <Toolbar.Item
          icon={<Icon name="random" size={24} />}
          label="Random"
          onClick={() => { window.location.href = '/random'; }}
        />
        <Toolbar.Item
          icon={<Icon name="cog-four" size={24} />}
          label="All Options"
          onClick={() => props.toggleSettingsPanel()}
        />
      </Toolbar>
      <ShareButtons {...props} />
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
const mapStateToProps = (state) => state;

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
