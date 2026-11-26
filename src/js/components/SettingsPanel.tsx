import React, { useState, useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '@/features/store';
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
  useKeyboardShortcut,
  useScrollSpy,
} from '@khalisfoundation/sikhi-ui';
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
  resetDisplayOptions,
  resetFontOptions,
  toggleLarivaarAssistOption,
  toggleLarivaarOption,
  toggleSettingsPanel,
  closeSettingsPanel,
} from '@/features/actions';

type IconName = React.ComponentProps<typeof Icon>['name'];

interface SettingsSection {
  key: string;
  label: string;
  icon: IconName;
  iconClassName?: string;
  Component: React.FC<{ className?: string }>;
}

const SettingsPanel = () => {
  const dispatch = useDispatch();
  const showSettingsPanel = useSelector((state: RootState) => state.showSettingsPanel);
  const larivaar = useSelector((state: RootState) => state.larivaar);
  const larivaarAssist = useSelector((state: RootState) => state.larivaarAssist);
  const isMobile = useIsMobile();
  // Assemble the shape RESET_SETTING expects: two state flags plus the bound
  // reset dispatchers (previously provided by connect's mapDispatchToProps).
  const resetSetting = RESET_SETTING({
    larivaar,
    larivaarAssist,
    resetDisplayOptions: () => dispatch(resetDisplayOptions()),
    resetFontOptions: () => dispatch(resetFontOptions()),
    toggleLarivaarAssistOption: () => dispatch(toggleLarivaarAssistOption()),
    toggleLarivaarOption: () => dispatch(toggleLarivaarOption()),
  });
  const [collapsed, setCollapsed] = useState(false);
  // Section to scroll to when the panel opens (set by the bottom bar buttons).
  const [targetSection, setTargetSection] = useState<string | null>(null);


  const SECTIONS: SettingsSection[] = [
    { key: 'meanings', label: 'Meanings', icon: 'meanings', iconClassName: !isMobile ? 'sui-icon--lg' : 'sui-icon--base', Component: Meanings },
    { key: 'display', label: 'Display', icon: 'font-size', iconClassName: 'settings-icon--display', Component: Display },
    { key: 'reading-modes', label: 'Reading Modes', icon: 'book-home', Component: ReadingMode },
    { key: 'audio-controls', label: 'Audio Controls', icon: 'headphones', Component: AudioControls },
    { key: 'other-settings', label: 'Other Settings', icon: 'config', Component: Others },
  ];

  const SECTION_KEYS = SECTIONS.map((s) => s.key);

  // Active-section tracking: highlights a section as soon as it starts
  // entering view at the *bottom* of the scroll container (edge: 'bottom'),
  // rather than waiting for it to become the topmost section — so the nav
  // switches as soon as the next section peeks in, not only once the whole
  // previous one has scrolled out. Also keeps the mobile pill in view, and
  // scrolls to a section on tap (without the spy fighting the smooth
  // scroll). `scrollRef` → the scroll container; `navRef` → the mobile pills
  // strip (active pill via aria-current).
  const { activeKey, scrollRef, navRef, scrollToKey } = useScrollSpy({
    keys: SECTION_KEYS,
    edge: 'bottom',
    enabled: showSettingsPanel,
  });

  const close = () => dispatch(closeSettingsPanel());

  // Escape closes the panel, as it does the Meanings and Display popups (the
  // library Dialog doesn't listen for it itself).
  useKeyboardShortcut('escape', close, { enabled: showSettingsPanel });

  // Bottom bar: open the panel scrolled to a section (Meanings / Display).
  const openSection = useCallback(
    (section: string) => {
      setTargetSection(section);
      if (!showSettingsPanel) dispatch(toggleSettingsPanel());
    },
    [showSettingsPanel, dispatch],
  );

  // Bottom bar: All Options just toggles the panel, regardless of section.
  const toggleAll = useCallback(() => {
    setTargetSection(null);
    dispatch(toggleSettingsPanel());
  }, [dispatch]);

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

  // Actions (Add to Pothi, Present, Copy, Print, Share…) sit in this same
  // persistent footer, alongside Reset — always visible regardless of which
  // settings section is scrolled into view, rather than a section of their
  // own that has to be scrolled/navigated to.
  const footer = (
    <div className="settings-dialog-footer">
      <Actions />
      <PrimaryButton
        variant="default"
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
            {footer}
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
      variant="mist"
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
      {footer}
    </Dialog>
  );
};

export default SettingsPanel;
