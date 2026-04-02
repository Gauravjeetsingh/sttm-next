import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { Icon, LabeledButton, ShortcutTray, Dialog, PrimaryButton, IconProps, SortableList } from '@sikhi-ui/core';
import { Adorner, Divider } from '@sikhi-ui/core';
import { useShortcutTray } from './use-shortcut-tray';
import { ShortcutDefinition, CustomShabadData, CustomBaaniData } from './shortcut-types';
import { ShabadSearchPanel } from './ShabadSearchPanel';
import { BaaniSearchPanel } from './BaaniSearchPanel';
import { clickEvent, ACTIONS } from '@/util/analytics';
import { useShortcutSync } from '@/hooks';

type DialogView = 'browse' | 'search-shabad' | 'search-bani';

export const Shortcuts = () => {
  useShortcutSync();
  const router = useRouter();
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
    reorderShortcuts,
  } = useShortcutTray();

  const sortableItems = useMemo(
    () => enabledShortcuts.map((s) => ({ ...s, id: s.id })),
    [enabledShortcuts]
  );

  useEffect(() => {
    clickEvent({ action: ACTIONS.SHORTCUT_TRAY_LOADED, label: `count:${trayShortcuts.length}` });
  }, []);

  const runAction = (shortcut: ShortcutDefinition) => {
    clickEvent({ action: ACTIONS.SHORTCUT_CLICKED, label: `id:${shortcut.id}` });
    shortcut.getAction(router, { dispatch, showMultiViewPanel });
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
    clickEvent({ action: ACTIONS.SHORTCUT_ADDED, label: `id:${data.shabadId},type:custom-shabad` });
    setDialogView('browse');
  };

  const handleAddBaani = (data: CustomBaaniData) => {
    addCustomBaani(data);
    clickEvent({ action: ACTIONS.SHORTCUT_ADDED, label: `id:${data.baaniId},type:custom-baani` });
    setDialogView('browse');
  };

  return (
    <>
      <ShortcutTray variant="default" className='shortcut-tray' title='SHORTCUTS' onAdd={() => {
        clickEvent({ action: ACTIONS.SHORTCUT_ADD_MODAL_OPENED });
        setIsAddDialogOpen(true);
      }}>
        {trayShortcuts.map((shortcut) => {
          return (
            <LabeledButton
              key={shortcut.id}
              title={shortcut.getTitle()}
              icon={<Icon name={shortcut.icon as IconProps["name"]} className="sui-icon--base" />}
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
            <PrimaryButton variant="muted" size="sm" aria-label="Back" shape='circle' onClick={handleBack}>
              <Icon name="left-arrow" className="sui-icon--base" />
              Back to shortcuts
            </PrimaryButton>
          ) : undefined
        }
        headerRight={
          <PrimaryButton variant="plain" mode="icon" size="sm" aria-label="Close" onClick={handleClose}>
            <Icon name="x-circle-solid" className="sui-icon--base" fill="var(--sui-semantic-accent-default)" />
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
              <SortableList
                items={sortableItems}
                onReorder={(reordered) => reorderShortcuts(reordered.map((s) => s.id))}
                renderItem={(shortcut, _index, dragProps) => (
                  <Adorner
                    revealOn="hover"
                    topRight={
                      <PrimaryButton
                        variant="plain"
                        mode="icon"
                        size="xs"
                        shape="circle"
                        onClick={() => {
                          clickEvent({ action: ACTIONS.SHORTCUT_REMOVED, label: `id:${shortcut.id}` });
                          removeShortcut(shortcut.id as string);
                        }}
                      >
                        <Icon name="x-circle-solid" className="sui-icon--base" fill="var(--sui-semantic-accent-default)" />
                      </PrimaryButton>
                    }
                    {...dragProps}
                  >
                    <LabeledButton
                      title={shortcut.getTitle()}
                      icon={<Icon name={shortcut.icon as IconProps["name"]} className="sui-icon--base" />}
                      aria-label={shortcut.getTitle()}
                      onClick={() => {
                        clickEvent({ action: ACTIONS.SHORTCUT_REMOVED, label: `id:${shortcut.id}` });
                        removeShortcut(shortcut.id as string);
                      }}
                    />
                  </Adorner>
                )}
              />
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
                      onClick={() => {
                        clickEvent({ action: ACTIONS.SHORTCUT_ADD_MODAL_OPTION_SELECTED, label: `id:${shortcut.id}` });
                        addShortcut(shortcut.id);
                        clickEvent({ action: ACTIONS.SHORTCUT_ADDED, label: `id:${shortcut.id},type:predefined` });
                      }}
                    >
                      <Icon name="plus-circle-solid" className="sui-icon--base" fill="var(--sui-semantic-accent-default)" />
                    </PrimaryButton>
                  }
                >
                  <LabeledButton
                    title={shortcut.getTitle()}
                    icon={<Icon name={shortcut.icon as IconProps["name"]} className="sui-icon--base" />}
                    aria-label={shortcut.getTitle()}
                    onClick={() => {
                      clickEvent({ action: ACTIONS.SHORTCUT_ADD_MODAL_OPTION_SELECTED, label: `id:${shortcut.id}` });
                      addShortcut(shortcut.id);
                      clickEvent({ action: ACTIONS.SHORTCUT_ADDED, label: `id:${shortcut.id},type:predefined` });
                    }}
                  />
                </Adorner>
              ))}
              <LabeledButton
                title="Add Shabad"
                icon={<Icon name="plus" className="sui-icon--base" />}
                aria-label="Add Shabad"
                onClick={() => {
                  clickEvent({ action: ACTIONS.ADD_SHABAD_MODAL_OPENED });
                  setDialogView('search-shabad');
                }}
              />
              <LabeledButton
                title="Add Bani"
                icon={<Icon name="plus" className="sui-icon--base" />}
                aria-label="Add Bani"
                onClick={() => {
                  clickEvent({ action: ACTIONS.ADD_BANI_MODAL_OPENED });
                  setDialogView('search-bani');
                }}
              />
            </ShortcutTray>
          </>
        )}
      </Dialog>
    </>
  );
};
