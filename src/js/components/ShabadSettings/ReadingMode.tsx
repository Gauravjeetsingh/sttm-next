'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Toggle } from '@sikhi-ui/core';

import { toggleSplitViewOption, toggleCartoonifiedPages } from '@/features/actions';

interface ReadingModeProps {
  className?: string;
}

// "Reading Mode" settings panel: split-view and cartoon-image options.
export const ReadingMode: React.FC<ReadingModeProps> = ({ className }) => {
  const dispatch = useDispatch();
  const splitView = useSelector((state: { splitView: boolean }) => state.splitView);
  const showCartoonifiedPages = useSelector(
    (state: { showCartoonifiedPages: boolean }) => state.showCartoonifiedPages,
  );

  return (
    <div className={['reading-mode-settings', className].filter(Boolean).join(' ')}>
      <section className="reading-mode-settings__group">
        <Toggle
          label="Split View"
          checked={splitView}
          onChange={() => dispatch(toggleSplitViewOption())}
        />
        <Toggle
          label="Cartoon Images"
          checked={showCartoonifiedPages}
          onChange={() => dispatch(toggleCartoonifiedPages())}
        />
      </section>
    </div>
  );
};
