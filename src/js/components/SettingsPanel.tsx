import React, { useRef, useState, useEffect, useCallback } from 'react';
import { connect, useSelector } from 'react-redux';
import { Dialog, PrimaryButton, Icon, SectionNav, SectionNavToggle } from '@sikhi-ui/core';
import { RESET_SETTING } from './ControlsSettings/ControlSettings';
import {
  Meanings,
  Display,
  ReadingMode,
  AudioControls,
  Others,
  KeyboardShortcuts,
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

type IconName = React.ComponentProps<typeof Icon>['name'];

interface SettingsSection {
  key: string;
  label: string;
  icon: IconName;
  Component: React.FC<{ className?: string }>;
}

const SECTIONS: SettingsSection[] = [
  { key: 'meanings', label: 'Meanings', icon: 'meanings', Component: Meanings },
  { key: 'display', label: 'Display', icon: 'font-style', Component: Display },
  { key: 'reading-modes', label: 'Reading Modes', icon: 'book-home', Component: ReadingMode },
  { key: 'audio-controls', label: 'Audio Controls', icon: 'headphones', Component: AudioControls },
  { key: 'other-settings', label: 'Other Settings', icon: 'config', Component: Others },
  { key: 'keyboard-shortcuts', label: 'Keyboard Shortcuts', icon: 'keyboard', Component: KeyboardShortcuts },
];

const SettingsPanel = (props: any) => {
  const showSettingsPanel = useSelector((state: any) => state.showSettingsPanel);
  const resetSetting = RESET_SETTING(props);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [activeKey, setActiveKey] = useState<string>(SECTIONS[0].key);
  const [collapsed, setCollapsed] = useState(false);

  // Scroll-spy: highlight the section whose top has reached the top of the
  // scroll container.
  useEffect(() => {
    if (!showSettingsPanel) return;
    const root = bodyRef.current;
    if (!root) return;

    let raf = 0;
    const update = () => {
      const scrollTop = root.scrollTop;
      let current = SECTIONS[0].key;
      for (const section of SECTIONS) {
        const el = root.querySelector<HTMLElement>(`#section-${section.key}`);
        if (el && el.offsetTop <= scrollTop + 24) current = section.key;
      }
      setActiveKey(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    root.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      root.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [showSettingsPanel]);

  const handleSelect = useCallback((key: string) => {
    const root = bodyRef.current;
    const el = root?.querySelector<HTMLElement>(`#section-${key}`);
    if (root && el) {
      root.scrollTo({ top: el.offsetTop, behavior: 'smooth' });
    }
    setActiveKey(key);
  }, []);

  const navItems = SECTIONS.map((section) => ({
    key: section.key,
    label: section.label,
    icon: <Icon name={section.icon} size={24} />,
  }));

  return (
    <Dialog
      isOpen={showSettingsPanel}
      onClose={() => props.closeSettingsPanel()}
      variant="glass"
      className="settings-panel-dialog"
      headerLeft={
        <div className="settings-panel-dialog__heading">
          <SectionNavToggle
            collapsed={collapsed}
            onToggle={() => setCollapsed((c) => !c)}
          />
          <h3 className="settings-panel-dialog__title">Settings</h3>
        </div>
      }
      headerRight={
        <PrimaryButton
          variant="plain"
          mode="icon"
          size="sm"
          aria-label="Close settings"
          onClick={() => props.closeSettingsPanel()}
        >
          <Icon name="x" size={20} />
        </PrimaryButton>
      }
    >
      <div className="settings-dialog-layout">
        <SectionNav
          className="settings-dialog-nav"
          items={navItems}
          activeKey={activeKey}
          collapsed={collapsed}
          onSelect={handleSelect}
        />
        <div ref={bodyRef} className="settings-dialog-body">
          {SECTIONS.map(({ key, Component }) => (
            <section key={key} id={`section-${key}`} className="settings-dialog-section">
              <Component />
            </section>
          ))}
        </div>
      </div>
      <div className="settings-dialog-footer">
        <button className="settings-reset-button" onClick={resetSetting.action}>
          {resetSetting.label}
        </button>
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
