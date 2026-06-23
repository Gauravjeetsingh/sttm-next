import React, { useRef } from 'react';
import { connect, useSelector } from 'react-redux';
import { Dialog } from '@sikhi-ui/core';
import ControlsSettings from './ControlsSettings/ControlsSettings';
import {
  Meanings,
  Display,
  ReadingMode,
  AudioControls,
  Others,
} from '@/components/ShabadSettings';
import {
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
  setSgBaaniLength,
  setSplitView,
  setReadingMode,
  setSehajPaathMode,
  setVisraamSource,
  setVisraamStyle,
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
  changeFont,
  toggleCenterAlignOption,
  closeSettingsPanel,
  closeMultiViewPanel,
  toggleCartoonifiedPages,
  toggleShabadAudioPlayer,
  setMultiViewPanel,
} from '@/features/actions';

const SettingsPanel = (props: any) => {
  const settingsRef = useRef<HTMLDivElement>(null);
  const showSettingsPanel = useSelector((state: any) => state.showSettingsPanel);

  return (
    <Dialog
      isOpen={showSettingsPanel}
      onClose={() => props.closeSettingsPanel()}
      variant="glass"
      className="settings-panel-dialog"
    >
      <div ref={settingsRef} className="settings-dialog-body">
        <Meanings />
        <Display />
        <ReadingMode />
        <AudioControls />
        <Others />
        <ControlsSettings
          settingsRef={settingsRef}
          {...props}
        />
      </div>
    </Dialog>
  );
};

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
  toggleCartoonifiedPages,
  toggleShabadAudioPlayer,
  setMultiViewPanel,
};

export default connect(mapStateToProps, mapDispatchToProps)(SettingsPanel);
