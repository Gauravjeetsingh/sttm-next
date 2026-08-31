import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { Icon, LabeledButton, ShortcutTray, Dialog, PrimaryButton, IconProps, DraggableGroup, useInteractionMode, CloseButton, useTheme } from '@khalisfoundation/sikhi-ui';
import type { DraggableGroupRef } from '@khalisfoundation/sikhi-ui';
import { Adorner, Divider } from '@khalisfoundation/sikhi-ui';
import { useShortcutTray } from './use-shortcut-tray';
import { ShortcutDefinition, CustomShabadData, CustomBaaniData } from './shortcut-types';
import type { HomepageBackgroundState } from '@/features/homepageBackground/homepageBackgroundSlice';
import { ShabadSearchPanel } from './ShabadSearchPanel';
import { BaaniSearchPanel } from './BaaniSearchPanel';
import { trackEvent, useFlow, ACTIONS } from '@/util/analytics';

type DialogView = 'browse' | 'search-shabad' | 'search-bani';

export const Shortcuts = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const interactionMode = useInteractionMode();
  const adornerReveal = interactionMode === 'touch' ? 'always' : 'hover';
  const showMultiViewPanel = useSelector((state: { showMultiViewPanel: boolean }) => state.showMultiViewPanel);
  // When a homepage background image is active, the tray buttons sit
  // on top of the photo and need the library's frosted treatment to
  // stay legible. Otherwise we keep the default secondary look.
  const isHomeBgActive = useSelector(
    (state: { homepageBackground?: HomepageBackgroundState }) => {
      const bg = state.homepageBackground;
      return !!bg && bg.type !== 'default' && !!bg.value;
    },
  );
  // Photo background → frost (legibility over the image). Otherwise: muted in
  // dark mode, secondary in light.
  const { resolvedThemeKey } = useTheme();
  const isDark = resolvedThemeKey.includes('dark');
  const trayButtonVariant = isHomeBgActive
    ? 'frost'
    : isDark
      ? 'light'
      : 'secondary';
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [dialogView, setDialogView] = useState<DialogView>('browse');
  const draggableGroupRef = useRef<DraggableGroupRef>(null);

  // Analytics: the edit dialog is one "flow" (open -> add/remove/reorder -> close).
  // flow.start() mints a fresh flow_id per open; editCounts feeds the close summary.
  const flow = useFlow('shortcut_tray');
  const editCounts = useRef({ added: 0, removed: 0, reordered: 0 });

  const {
    trayShortcuts,
    enabledShortcuts,
    addableShortcuts,
    addCustomShabad,
    addCustomBaani,
    reorderShortcuts,
  } = useShortcutTray();

  const sortableItems = useMemo(
    () => enabledShortcuts.map((s) => ({ ...s, id: s.id })),
    [enabledShortcuts]
  );

  const addableItems = useMemo(
    () => addableShortcuts.map((s) => ({ ...s, id: s.id })),
    [addableShortcuts]
  );

  const [containerMap, setContainerMap] = useState<Record<string, any[]>>({
    enabled: sortableItems,
    addable: addableItems,
  });

  // Sync local state when Redux state changes (e.g. from custom shabad/bani additions)
  useEffect(() => {
    setContainerMap({ enabled: sortableItems, addable: addableItems });
  }, [sortableItems, addableItems]);

  useEffect(() => {
    trackEvent(ACTIONS.SHORTCUT_TRAY_LOADED, { count: trayShortcuts.length });
  }, []);

  // Label used inside the edit dialog — some shortcuts read differently there
  // than on the tray (e.g. last-ang is "Sehaj Path" here, "Ang N" on the tray).
  const dialogTitle = (shortcut: ShortcutDefinition) =>
    shortcut.getEditTitle?.() ?? shortcut.getTitle();

  const runAction = (shortcut: ShortcutDefinition) => {
    trackEvent(ACTIONS.SHORTCUT_CLICKED, { shortcut_id: shortcut.id });
    shortcut.getAction(router, { dispatch, showMultiViewPanel });
  };

  // Opens the edit dialog — the start of a shortcut-tray flow.
  const openEditDialog = (source: string) => {
    editCounts.current = { added: 0, removed: 0, reordered: 0 };
    flow.start();
    flow.track(ACTIONS.SHORTCUT_ADD_MODAL_OPENED, { source });
    setIsAddDialogOpen(true);
  };

  const handleClose = () => {
    flow.end(ACTIONS.SHORTCUT_EDIT_COMPLETED, {
      added_count: editCounts.current.added,
      removed_count: editCounts.current.removed,
      reordered_count: editCounts.current.reordered,
    });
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
    editCounts.current.added += 1;
    flow.track(ACTIONS.SHORTCUT_ADDED, { item_type: 'shabad', item_id: data.shabadId, kind: 'custom' });
    setDialogView('browse');
  };

  const handleAddBaani = (data: CustomBaaniData) => {
    addCustomBaani(data);
    editCounts.current.added += 1;
    flow.track(ACTIONS.SHORTCUT_ADDED, { item_type: 'bani', item_id: data.baaniId, kind: 'custom' });
    setDialogView('browse');
  };

  return (
    <>
      <ShortcutTray
        variant="default"
        className='shortcut-tray'
        title='SHORTCUTS'
        onAdd={() => openEditDialog('home_tray')}
        onEdit={() => openEditDialog('home_tray_edit')}
      >
        {trayShortcuts.map((shortcut) => {
          return (
            <LabeledButton
              key={shortcut.id}
              variant={trayButtonVariant}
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
        headerRight={<CloseButton label="Close" onClick={handleClose} />}
      >
        {dialogView === 'search-shabad' && (
          <ShabadSearchPanel onAddShabad={handleAddShabad} />
        )}

        {dialogView === 'search-bani' && (
          <BaaniSearchPanel onAddBaani={handleAddBaani} />
        )}

        {dialogView === 'browse' && (
          <>
            <DraggableGroup
              ref={draggableGroupRef}
              containers={[
                { id: 'addable', items: containerMap.addable, label: 'ADD TO SHORTCUT TRAY:' },
                { id: 'enabled', items: containerMap.enabled, label: 'EDIT CURRENT SHORTCUTS' },
              ]}
              onReorder={(result) => {
                setContainerMap(result as Record<string, any[]>);
                reorderShortcuts(result.enabled.map((s: any) => s.id as string));
                editCounts.current.reordered += 1;
                flow.track(ACTIONS.SHORTCUT_REORDERED, { count: result.enabled?.length ?? 0 });
              }}
              renderContainer={(children, container, droppableProps) => (
                <>
                  {container.id === 'enabled' && <Divider variant="dashed" />}
                  <ShortcutTray
                    className="shortcut-tray"
                    titleVariant="accent"
                    variant="default"
                    title={container.label || ''}
                    showAdd={false}
                    ref={droppableProps.ref}
                  >
                    {children}
                    {container.id === 'addable' && (
                      <>
                        <LabeledButton
                          title="Add Shabad"
                          icon={<Icon name="plus" className="sui-icon--base" />}
                          aria-label="Add Shabad"
                          onClick={() => {
                            flow.track(ACTIONS.SHORTCUT_ADD_MODAL_OPTION_SELECTED, { item_type: 'shabad' });
                            flow.track(ACTIONS.ADD_SHABAD_MODAL_OPENED, { item_type: 'shabad' });
                            setDialogView('search-shabad');
                          }}
                        />
                        <LabeledButton
                          title="Add Bani"
                          icon={<Icon name="plus" className="sui-icon--base" />}
                          aria-label="Add Bani"
                          onClick={() => {
                            flow.track(ACTIONS.SHORTCUT_ADD_MODAL_OPTION_SELECTED, { item_type: 'bani' });
                            flow.track(ACTIONS.ADD_BANI_MODAL_OPENED, { item_type: 'bani' });
                            setDialogView('search-bani');
                          }}
                        />
                      </>
                    )}
                  </ShortcutTray>
                </>
              )}
              renderItem={(shortcut: any, _index, dragProps, containerId) => {
                const isEnabled = containerId === 'enabled';
                return (
                  <Adorner
                    revealOn={adornerReveal}
                    topRight={
                      <PrimaryButton
                        variant="plain"
                        mode="icon"
                        size="xs"
                        shape="circle"
                        onClick={() => {
                          if (isEnabled) {
                            editCounts.current.removed += 1;
                            flow.track(ACTIONS.SHORTCUT_REMOVED, { shortcut_id: shortcut.id });
                            draggableGroupRef.current?.transferItem(shortcut.id, 'addable');
                          } else {
                            editCounts.current.added += 1;
                            flow.track(ACTIONS.SHORTCUT_ADDED, { item_id: shortcut.id, kind: 'predefined' });
                            draggableGroupRef.current?.transferItem(shortcut.id, 'enabled');
                          }
                        }}
                      >
                        <Icon
                          name={isEnabled ? 'minus-circle-solid' : 'plus-circle-solid'}
                          className="sui-icon--base"
                          fill={isEnabled ? 'var(--sui-colors-error)' : 'var(--sui-semantic-accent-default)'}
                        />
                      </PrimaryButton>
                    }
                    {...dragProps}
                  >
                    <LabeledButton
                      title={dialogTitle(shortcut)}
                      icon={<Icon name={shortcut.icon as IconProps["name"]} className="sui-icon--base" />}
                      aria-label={dialogTitle(shortcut)}
                      onClick={() => {
                        if (isEnabled) {
                          editCounts.current.removed += 1;
                          flow.track(ACTIONS.SHORTCUT_REMOVED, { shortcut_id: shortcut.id });
                          draggableGroupRef.current?.transferItem(shortcut.id, 'addable');
                        } else {
                          editCounts.current.added += 1;
                          flow.track(ACTIONS.SHORTCUT_ADDED, { item_id: shortcut.id, kind: 'predefined' });
                          draggableGroupRef.current?.transferItem(shortcut.id, 'enabled');
                        }
                      }}
                    />
                  </Adorner>
                );
              }}
              renderOverlay={(shortcut: any) => (
                <LabeledButton
                  title={dialogTitle(shortcut)}
                  icon={<Icon name={shortcut.icon as IconProps["name"]} className="sui-icon--base" />}
                  aria-label={dialogTitle(shortcut)}
                />
              )}
            />
          </>
        )}
      </Dialog>
    </>
  );
};
