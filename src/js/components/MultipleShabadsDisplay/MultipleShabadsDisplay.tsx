/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { ReactSortable } from 'react-sortablejs';
import { PrimaryButton, Icon, Divider, Dialog } from '@sikhi-ui/core';

import { toMultipleShabadsURL } from '@/util/url/to-multiple-shabad-url';
import { TEXTS } from '@/constants';
import {
  clearMultipleShabads,
  setMultiViewPanel,
  setMultipleShabads,
} from '@/features/actions';
import {
  addPothiFolder,
  addItemToPothiFolder,
} from '@/features/pothi/pothiSlice';
import { IMultipleShabadsProps } from '@/types/multiple-shabads';
import { RemoveShabadButton } from '../RemoveShabadButton';
import { useEscapeKeyEventHandler } from '@/hooks';

const MultipleShabadsDisplay: React.FC = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const multipleShabads = useSelector(
    (state: { multipleShabads: IMultipleShabadsProps[] }) => state.multipleShabads,
  );
  const showMultiViewPanel = useSelector(
    (state: { showMultiViewPanel: boolean }) => state.showMultiViewPanel,
  );

  const [sortableState, setSortableState] = useState<IMultipleShabadsProps[]>(multipleShabads);
  const [history, setHistory] = useState<IMultipleShabadsProps[]>(multipleShabads);
  // Save-as-Pothi flow — small dialog asks for a folder name, then we
  // create the folder and push every shabad in the current view into it.
  const [isSaveOpen, setIsSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState('');

  useEscapeKeyEventHandler(() => dispatch(setMultiViewPanel(false)));

  const handleClose = () => dispatch(setMultiViewPanel(false));

  const handleUndo = () => {
    const setA = new Set(multipleShabads);
    const difference = new Set(history.filter((x) => !setA.has(x)));
    const undoShabad = difference.size ? difference.values().next().value : null;
    if (undoShabad) dispatch(setMultipleShabads(undoShabad));
  };

  const handleClear = () => {
    dispatch(clearMultipleShabads());
    setHistory([]);
  };

  const handleDisplay = () => {
    const shabadData = sortableState.map((shabad) => [shabad.shabadId, shabad.id]);
    router.push(toMultipleShabadsURL({ shabadData }));
  };

  const openSaveAsPothi = () => {
    setSaveName('');
    setIsSaveOpen(true);
  };

  const confirmSaveAsPothi = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = saveName.trim();
    if (!trimmed) return;
    const folderId = crypto.randomUUID();
    dispatch(addPothiFolder({ id: folderId, name: trimmed }));
    sortableState.forEach((shabad) => {
      if (shabad.shabadId == null) return;
      dispatch(
        addItemToPothiFolder({
          folderId,
          item: {
            type: 'shabad',
            shabadId: shabad.shabadId,
            verseId: shabad.id,
            title: shabad.verse ?? `Shabad ${shabad.shabadId}`,
          },
        }),
      );
    });
    setIsSaveOpen(false);
  };

  useEffect(() => {
    setSortableState(multipleShabads);
    // Don't update history on delete — keeps it as the source of truth for "undo".
    if (multipleShabads.length > history.length) {
      setHistory(multipleShabads);
    }
  }, [multipleShabads]);

  const canUndo = history.length > multipleShabads.length;
  const canDisplay = sortableState.length > 0;
  const canSave = sortableState.length > 0;
  const isEmpty = multipleShabads.length === 0;

  return (
    <div
      className="multiple-shabads-display"
      role="dialog"
      aria-modal="true"
      aria-labelledby="multi-view-heading"
      data-testid="multi-view"
    >
      <div
        className={`multiple-shabads-display__overlay ${showMultiViewPanel ? 'is-open' : ''}`}
        onClick={handleClose}
      />
      <aside
        className={`multiple-shabads-display__panel ${showMultiViewPanel ? 'is-open' : ''}`}
      >
        <header className="multiple-shabads-display__header">
          <div className="multiple-shabads-display__header-text">
            <h3
              id="multi-view-heading"
              className="multiple-shabads-display__heading"
            >
              {TEXTS.MULTIPLE_SHABADS_HEADING}
              <span className="multiple-shabads-display__heading-aka">
                {' '}(Previously Multi View)
              </span>
            </h3>
            <p className="multiple-shabads-display__intro">
              {TEXTS.MULTIPLE_SHABADS_INTRO}
            </p>
          </div>
          <PrimaryButton
            variant="plain"
            mode="icon"
            size="sm"
            aria-label="Close"
            onClick={handleClose}
            className="multiple-shabads-display__close"
          >
            <Icon
              name="x-circle-solid"
              className="sui-icon--base"
              fill="var(--sui-semantic-accent-default)"
            />
          </PrimaryButton>
        </header>

        <Divider variant="fade" className="multiple-shabads-display__divider" />

        <div className="multiple-shabads-display__body">
          {isEmpty ? (
            <div className="multiple-shabads-display__empty">
              <p>{TEXTS.MULTIPLE_SHABADS_NOTIFICATION}</p>
            </div>
          ) : (
            <ReactSortable
              tag="ul"
              list={sortableState as any}
              setList={setSortableState as any}
              handle=".multiple-shabads-display__drag-handle"
              animation={180}
              className="multiple-shabads-display__list"
            >
              {sortableState.map(({ verse, id, url }) => (
                <li key={id} className="multiple-shabads-display__item">
                  <span
                    className="multiple-shabads-display__drag-handle"
                    aria-label="Drag to reorder"
                  >
                    <Icon name="drag" className="sui-icon--sm" />
                  </span>
                  <a
                    href={url}
                    title={`Go to shabad: ${verse}`}
                    className="multiple-shabads-display__link"
                  >
                    {verse}
                  </a>
                  <RemoveShabadButton id={id} />
                </li>
              ))}
            </ReactSortable>
          )}
        </div>

        <footer className="multiple-shabads-display__footer">
          <div className="multiple-shabads-display__footer-left">
            <PrimaryButton
              variant="outline"
              size="sm"
              disabled={!canSave}
              onClick={openSaveAsPothi}
              leftIcon={<Icon name="pothi" className="sui-icon--sm" />}
            >
              Save as Pothi
            </PrimaryButton>
          </div>
          <div className="multiple-shabads-display__footer-right">
            {canUndo && (
              <PrimaryButton
                variant="muted"
                size="sm"
                onClick={handleUndo}
                leftIcon={<Icon name="undo" className="sui-icon--sm" />}
              >
                Undo
              </PrimaryButton>
            )}
            <PrimaryButton variant="muted" size="sm" onClick={handleClear}>
              Clear
            </PrimaryButton>
            <PrimaryButton
              variant="default"
              size="sm"
              disabled={!canDisplay}
              onClick={handleDisplay}
            >
              Display
            </PrimaryButton>
          </div>
        </footer>
      </aside>

      <Dialog
        isOpen={isSaveOpen}
        onClose={() => setIsSaveOpen(false)}
        variant="glass"
        className="favourite-modal"
        headerLeft={<h3>Save as Pothi</h3>}
        headerRight={
          <PrimaryButton
            variant="plain"
            mode="icon"
            size="sm"
            aria-label="Close"
            onClick={() => setIsSaveOpen(false)}
          >
            <Icon name="x" size={20} />
          </PrimaryButton>
        }
      >
        <form onSubmit={confirmSaveAsPothi} className="favourite-modal__form">
          <div className="favourite-modal__field">
            <label className="favourite-modal__label" htmlFor="save-pothi-name">
              Pothi name
            </label>
            <input
              id="save-pothi-name"
              type="text"
              className="favourite-modal__textarea"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="e.g. Morning Selection"
              autoFocus
            />
          </div>
          <div className="favourite-modal__actions">
            <PrimaryButton
              variant="outline"
              size="base"
              type="button"
              onClick={() => setIsSaveOpen(false)}
            >
              Cancel
            </PrimaryButton>
            <PrimaryButton
              variant="default"
              size="base"
              type="submit"
              disabled={!saveName.trim()}
            >
              <Icon name="check" size={18} />
              <span>Save</span>
            </PrimaryButton>
          </div>
        </form>
      </Dialog>
    </div>
  );
};

export default MultipleShabadsDisplay;
