import React, { useRef, useState, useEffect, useCallback } from 'react';
import { connect, useSelector } from 'react-redux';
import {
  Dialog,
  BottomSheet,
  PrimaryButton,
  Icon,
  SectionNav,
  SectionNavToggle,
  useIsMobile,
} from '@sikhi-ui/core';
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
  const isMobile = useIsMobile();
  const resetSetting = RESET_SETTING(props);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [activeKey, setActiveKey] = useState<string>(SECTIONS[0].key);
  const [collapsed, setCollapsed] = useState(false);

  const close = () => props.closeSettingsPanel();

  // Scroll-spy: highlight the section whose top has reached the top of the
  // scroll container (the right column on desktop, the sheet body on mobile).
  useEffect(() => {
    if (!showSettingsPanel) return undefined;
    const root = bodyRef.current;
    if (!root) return undefined;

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
  }, [showSettingsPanel, isMobile]);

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

  const sections = SECTIONS.map(({ key, Component }) => (
    <section key={key} id={`section-${key}`} className="settings-dialog-section">
      <Component />
    </section>
  ));

  const resetFooter = (
    <div className="settings-dialog-footer">
      <button className="settings-reset-button" onClick={resetSetting.action}>
        {resetSetting.label}
      </button>
    </div>
  );

  // Mobile: a bottom sheet with a sticky pills nav on top (pills sit outside
  // the scroll area, so they don't scroll with the body).
  if (isMobile) {
    return (
      <BottomSheet
        open={showSettingsPanel}
        onOpenChange={(next) => {
          if (!next) close();
        }}
        className="settings-bottom-sheet"
      >
        <div className="settings-sheet">
          <div className="settings-sheet__pills">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                className={[
                  'settings-sheet__pill',
                  activeKey === item.key ? 'settings-sheet__pill--active' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-current={activeKey === item.key ? 'true' : undefined}
                onClick={() => handleSelect(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div ref={bodyRef} className="settings-sheet__scroll">
            {sections}
          </div>
          {resetFooter}
        </div>
      </BottomSheet>
    );
  }

  // Desktop: a dialog with the SectionNav rail on the left.
  return (
    <Dialog
      isOpen={showSettingsPanel}
      onClose={close}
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
          onClick={close}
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
          {sections}
        </div>
      </div>
      {resetFooter}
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
