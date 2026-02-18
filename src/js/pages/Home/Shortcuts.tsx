import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Icon, LabeledButton, ShortcutTray, Dialog, PrimaryButton, IconProps } from '@sikhi-ui/core';
import { Adorner, Divider } from '@sikhi-ui/components';
import { useShortcutTray } from './use-shortcut-tray';
import { ShortcutDefinition, CustomShabadData, CustomBaaniData } from './shortcut-types';
import { ShabadSearchPanel } from './ShabadSearchPanel';
import { BaaniSearchPanel } from './BaaniSearchPanel';

type DialogView = 'browse' | 'search-shabad' | 'search-bani';

export const Shortcuts = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const showMultiViewPanel = useSelector((state: { showMultiViewPanel: boolean }) => state.showMultiViewPanel);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [dialogView, setDialogView] = useState<DialogView>('browse');

  const {
    trayShortcuts,
    enabledShortcuts,
    addableShortcuts,
    addShortcut,
    removeShortcut,
    addCustomShabad,
    addCustomBaani,
  } = useShortcutTray();

  const runAction = (shortcut: ShortcutDefinition) => {
    shortcut.getAction(history, { dispatch, showMultiViewPanel });
  };

  const handleClose = () => {
    setIsAddDialogOpen(false);
    setDialogView('browse');
  };

  const handleBack = () => {
    if (dialogView !== 'browse') {
      setDialogView('browse');
    } else {
      handleClose();
    }
  };

  const handleAddShabad = (data: CustomShabadData) => {
    addCustomShabad(data);
    setDialogView('browse');
  };

  const handleAddBaani = (data: CustomBaaniData) => {
    addCustomBaani(data);
    setDialogView('browse');
  };

  return (
    <>
      <ShortcutTray className='shortcut-tray' title='SHORTCUTS' onAdd={() => setIsAddDialogOpen(true)}>
        {trayShortcuts.map((shortcut) => {
          const isGurmukhi = shortcut.category === 'custom-shabad';
          return (
            <LabeledButton
              key={shortcut.id}
              titleClassName={isGurmukhi ? 'gurbani-font' : undefined}
              title={shortcut.getTitle()}
              icon={<Icon name={shortcut.icon as IconProps["name"]} size={24} />}
              aria-label={shortcut.getTitle()}
              onClick={() => runAction(shortcut)}
            />
          );
        })}
      </ShortcutTray>

      <Dialog
        className="shortcut-edit-dialog"
        isOpen={isAddDialogOpen}
        onClose={handleClose}
        variant='dashed'
        headerLeft={
          dialogView !== 'browse' ? (
            <PrimaryButton variant="plain" size="xs" aria-label="Back" onClick={handleBack}>
              <Icon name="left-arrow" size={20} />
              Back to shortcuts
            </PrimaryButton>
          ) : undefined
        }
        headerRight={
          <PrimaryButton variant="plain" mode="icon" size="xs" aria-label="Close" onClick={handleClose}>
            <Icon name="x-circle-solid" size={24} fill="var(--sui-semantic-accent-default)" />
          </PrimaryButton>
        }
      >
        {dialogView === 'search-shabad' && (
          <ShabadSearchPanel onAddShabad={handleAddShabad} />
        )}

        {dialogView === 'search-bani' && (
          <BaaniSearchPanel onAddBaani={handleAddBaani} />
        )}

        {dialogView === 'browse' && (
          <>
            <ShortcutTray
              className="shortcut-tray"
              titleVariant="accent"
              variant="default"
              title="CURRENT SHORTCUT TRAY:"
              showAdd={false}
            >
              {enabledShortcuts.map((shortcut) => {
                const isGurmukhi = shortcut.category === 'custom-shabad';
                return (
                  <Adorner
                    revealOn="hover"
                    key={`current-${shortcut.id}`}
                    topRight={
                      <PrimaryButton
                        variant="plain"
                        mode="icon"
                        size="xs"
                        shape="circle"
                        onClick={() => removeShortcut(shortcut.id)}
                      >
                        <Icon name="x-circle-solid" size={24} fill="var(--sui-semantic-accent-default)" />
                      </PrimaryButton>
                    }
                  >
                    <LabeledButton
                      titleClassName={isGurmukhi ? 'gurbani-font' : undefined}
                      title={shortcut.getTitle()}
                      icon={<Icon name={shortcut.icon as IconProps["name"]} size={24} />}
                      aria-label={shortcut.getTitle()}
                    />
                  </Adorner>
                );
              })}
            </ShortcutTray>

            <Divider variant="dashed" />

            <ShortcutTray
              className="shortcut-tray"
              titleVariant="accent"
              variant="default"
              title="ADD TO SHORTCUT TRAY:"
              showAdd={false}
            >
              {addableShortcuts.map((shortcut) => (
                <Adorner
                  revealOn="hover"
                  key={`add-${shortcut.id}`}
                  topRight={
                    <PrimaryButton
                      variant="plain"
                      mode="icon"
                      size="xs"
                      shape="circle"
                      onClick={() => addShortcut(shortcut.id)}
                    >
                      <Icon name="plus-circle-solid" size={24} fill="var(--sui-semantic-accent-default)" />
                    </PrimaryButton>
                  }
                >
                  <LabeledButton
                    title={shortcut.getTitle()}
                    icon={<Icon name={shortcut.icon as IconProps["name"]} size={24} />}
                    aria-label={shortcut.getTitle()}
                  />
                </Adorner>
              ))}
              <LabeledButton
                title="Add Shabad"
                icon={<Icon name="plus" size={24} />}
                aria-label="Add Shabad"
                onClick={() => setDialogView('search-shabad')}
              />
              <LabeledButton
                title="Add Bani"
                icon={<Icon name="plus" size={24} />}
                aria-label="Add Bani"
                onClick={() => setDialogView('search-bani')}
              />
            </ShortcutTray>
          </>
        )}
      </Dialog>
    </>
  );
};
