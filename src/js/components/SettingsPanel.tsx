import React, { useState, useEffect, useCallback } from 'react';
import { connect, useSelector } from 'react-redux';
import {
  Dialog,
  BottomSheet,
  PrimaryButton,
  CloseButton,
  Icon,
  Divider,
  SectionNav,
  SectionNavToggle,
  ScrollRow,
  useIsMobile,
  useScrollSpy,
} from '@sikhi-ui/core';
import { RESET_SETTING } from './ControlsSettings/ControlSettings';
import {
  Meanings,
  Display,
  ReadingMode,
  AudioControls,
  Others,
  Actions,
  SettingsBottomBar,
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
  iconClassName?: string;
  Component: React.FC<{ className?: string }>;
}

const SECTIONS: SettingsSection[] = [
  { key: 'meanings', label: 'Meanings', icon: 'meanings', iconClassName: 'sui-icon--lg', Component: Meanings },
  { key: 'display', label: 'Display', icon: 'font-style', iconClassName: 'sui-icon--sm', Component: Display },
  { key: 'reading-modes', label: 'Reading Modes', icon: 'book-home', Component: ReadingMode },
  { key: 'audio-controls', label: 'Audio Controls', icon: 'headphones', Component: AudioControls },
  { key: 'other-settings', label: 'Other Settings', icon: 'config', Component: Others },
  { key: 'actions', label: 'Actions', icon: 'mouse-pointer-click', Component: Actions },
];

const SECTION_KEYS = SECTIONS.map((s) => s.key);

const SettingsPanel = (props: any) => {
  const showSettingsPanel = useSelector((state: any) => state.showSettingsPanel);
  const isMobile = useIsMobile();
  const resetSetting = RESET_SETTING(props);
  const [collapsed, setCollapsed] = useState(false);
  // Section to scroll to when the panel opens (set by the bottom bar buttons).
  const [targetSection, setTargetSection] = useState<string | null>(null);

  // Active-section tracking: highlights the section at the top of the scroll
  // container, keeps the mobile pill in view, and scrolls to a section on tap
  // (without the spy fighting the smooth scroll). `scrollRef` → the scroll
  // container; `navRef` → the mobile pills strip (active pill via aria-current).
  const { activeKey, scrollRef, navRef, scrollToKey } = useScrollSpy({
    keys: SECTION_KEYS,
    enabled: showSettingsPanel,
  });

  const close = () => props.closeSettingsPanel();

  // Bottom bar: open the panel scrolled to a section (Meanings / Display).
  const openSection = useCallback(
    (section: string) => {
      setTargetSection(section);
      if (!showSettingsPanel) props.toggleSettingsPanel();
    },
    [showSettingsPanel, props],
  );

  // Bottom bar: All Options just toggles the panel, regardless of section.
  const toggleAll = useCallback(() => {
    setTargetSection(null);
    props.toggleSettingsPanel();
  }, [props]);

  // When the panel opens with a target section, scroll to it.
  useEffect(() => {
    if (!showSettingsPanel || !targetSection) return undefined;
    const id = requestAnimationFrame(() => scrollToKey(targetSection));
    return () => cancelAnimationFrame(id);
  }, [showSettingsPanel, targetSection, scrollToKey]);


  const navItems = SECTIONS.map((section) => ({
    key: section.key,
    label: section.label,
    icon: <Icon name={section.icon} className={section.iconClassName} />,
  }));

  const sections = SECTIONS.flatMap(({ key, label, Component }, i) => {
    const node = (
      <section key={key} id={`section-${key}`} className="settings-dialog-section">
        <h3 className="settings-dialog-section__title">{label}</h3>
        <Component />
      </section>
    );
    // Divider between consecutive sections (not before the first).
    return i === 0
      ? [node]
      : [
        <Divider key={`divider-${key}`} className="settings-dialog-divider" />,
        node,
      ];
  });

  const resetFooter = (
    <div className="settings-dialog-footer">
      <PrimaryButton
        variant="cloudy"
        size="sm"
        className="settings-reset-button"
        leftIcon={<Icon name="redo" className="sui-icon--sm" />}
        onClick={resetSetting.action}
      >
        Reset
      </PrimaryButton>
    </div>
  );

  // Mobile: a bottom sheet with a sticky pills nav on top (pills sit outside
  // the scroll area, so they don't scroll with the body).
  if (isMobile) {
    return (
      <>
        <SettingsBottomBar onOpenSection={openSection} onToggle={toggleAll} />
        <BottomSheet
          open={showSettingsPanel}
          onOpenChange={(next) => {
            if (!next) close();
          }}
          maxHeight="66vh"
          className="settings-bottom-sheet"
        >
          <div className="settings-sheet">
            <ScrollRow
              className="settings-sheet__pills"
              wrapperClassName="settings-sheet__pills-wrap"
              scrollRef={navRef}
              scrollLeftLabel="Scroll sections left"
              scrollRightLabel="Scroll sections right"
            >
              {navItems.map((item) => {
                const active = activeKey === item.key;
                return (
                  <PrimaryButton
                    key={item.key}
                    variant={active ? 'cloudy' : 'plain'}
                    size="sm"
                    className="settings-sheet__pill"
                    leftIcon={item.icon}
                    aria-current={active ? 'true' : undefined}
                    onClick={() => scrollToKey(item.key)}
                  >
                    {item.label}
                  </PrimaryButton>
                );
              })}
            </ScrollRow>
            <div ref={scrollRef} className="settings-sheet__scroll">
              {sections}
            </div>
            {resetFooter}
          </div>
        </BottomSheet>
      </>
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
            icon={<Icon name="hamburger-right" />}
          />
          <h3 className="settings-panel-dialog__title">Settings</h3>
        </div>
      }
      headerRight={<CloseButton label="Close settings" onClick={close} />}
    >
      <div className="settings-dialog-layout">
        <SectionNav
          className="settings-dialog-nav"
          items={navItems}
          activeKey={activeKey}
          collapsed={collapsed}
          onSelect={scrollToKey}
        />
        <div ref={scrollRef} className="settings-dialog-body">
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
