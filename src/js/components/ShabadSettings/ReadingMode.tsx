'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { usePathname } from 'next/navigation';
import { Toggle } from '@sikhi-ui/core';

import {
  toggleSplitViewOption,
  toggleCartoonifiedPages,
  toggleReadingMode,
  toggleSehajPaathMode,
  toggleImmersiveReading,
  setReadingMode,
  setSehajPaathMode,
  setSplitView,
} from '@/features/actions';
import { isShowSehajPaathModeRoute } from '@/util';

interface ReadingModeProps {
  className?: string;
}

// "Reading Mode" settings panel: split-view, cartoon-image, and the
// reading / Akhand Paath options.
export const ReadingMode: React.FC<ReadingModeProps> = ({ className }) => {
  const dispatch = useDispatch();
  const pathname = usePathname() ?? '/';
  const isShowSehajPaathMode = isShowSehajPaathModeRoute(pathname);

  const splitView = useSelector((state: { splitView: boolean }) => state.splitView);
  const showCartoonifiedPages = useSelector(
    (state: { showCartoonifiedPages: boolean }) => state.showCartoonifiedPages,
  );
  const readingMode = useSelector((state: { readingMode: boolean }) => state.readingMode);
  const sehajPaathMode = useSelector((state: { sehajPaathMode: boolean }) => state.sehajPaathMode);
  const immersiveReading = useSelector(
    (state: { immersiveReading: boolean }) => state.immersiveReading,
  );

  const handleReading = () => {
    dispatch(toggleReadingMode());
    dispatch(setSplitView(false));
    dispatch(setSehajPaathMode(false));
  };

  const handleAkhandPaath = () => {
    dispatch(toggleSehajPaathMode());
    dispatch(setReadingMode(false));
    dispatch(setSplitView(false));
  };

  return (
    <div className={['reading-mode-settings', className].filter(Boolean).join(' ')}>
      <h4 className="reading-mode-settings__heading">Reading Modes</h4>
      <section className="reading-mode-settings__group">
        <Toggle
          label="Split View"
          labelPosition="left"
          size="md"
          checked={splitView}
          onChange={() => dispatch(toggleSplitViewOption())}
        />
        <Toggle
          label="Cartoon Images"
          labelPosition="left"
          size="md"
          checked={showCartoonifiedPages}
          onChange={() => dispatch(toggleCartoonifiedPages())}
        />
        {isShowSehajPaathMode ? (
          <Toggle
            label="Reading [Akhand Paath]"
            labelPosition="left"
            size="md"
            checked={sehajPaathMode}
            onChange={handleAkhandPaath}
          />
        ) : (
          <Toggle
            label="Reading"
            labelPosition="left"
            size="md"
            checked={readingMode}
            onChange={handleReading}
          />
        )}
        <Toggle
          label="Immersive Mode"
          labelPosition="left"
          size="md"
          checked={immersiveReading}
          onChange={() => dispatch(toggleImmersiveReading())}
        />
      </section>
    </div>
  );
};
