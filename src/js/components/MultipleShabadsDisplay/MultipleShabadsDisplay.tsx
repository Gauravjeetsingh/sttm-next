/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { ReactSortable } from 'react-sortablejs';
import { PrimaryButton, Icon, Divider } from '@sikhi-ui/core';

import { toMultipleShabadsURL } from '@/util/url/to-multiple-shabad-url';
import { TEXTS } from '@/constants';
import {
  clearMultipleShabads,
  setMultiViewPanel,
  setMultipleShabads,
} from '@/features/actions';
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

  useEffect(() => {
    setSortableState(multipleShabads);
    // Don't update history on delete — keeps it as the source of truth for "undo".
    if (multipleShabads.length > history.length) {
      setHistory(multipleShabads);
    }
  }, [multipleShabads]);

  const canUndo = history.length > multipleShabads.length;
  const canDisplay = sortableState.length > 0;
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
                    <Icon name="hamburger" className="sui-icon--sm" />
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
        </footer>
      </aside>
    </div>
  );
};

export default MultipleShabadsDisplay;
