'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { usePathname } from 'next/navigation';
import { Toggle, SimpleSelect } from '@sikhi-ui/core';

import {
  toggleDarkMode,
  toggleParagraphMode,
  toggleReadingMode,
  toggleSehajPaathMode,
  setReadingMode,
  setSehajPaathMode,
  setSplitView,
  setSgBaaniLength,
} from '@/features/actions';
import { isShowSehajPaathModeRoute } from '@/util';
import { SG_BAANIS, DEFAULT_SG_BAANI_LENGTH } from '@/constants';

interface OthersProps {
  className?: string;
}

const baaniOptions = SG_BAANIS.map((b) => ({ value: String(b.value), label: b.name }));

// "Others" settings panel: the remaining options that didn't fit the other
// panels — dark mode, reading modes, and the Sundar Gutka baani-length /
// paragraph options (only on Sundar Gutka routes).
export const Others: React.FC<OthersProps> = ({ className }) => {
  const dispatch = useDispatch();
  const pathname = usePathname() ?? '/';
  const isShowSehajPaathMode = isShowSehajPaathModeRoute(pathname);
  const isSundarGutkaRoute = pathname.includes('sundar-gutka');

  const darkMode = useSelector((state: { darkMode: boolean }) => state.darkMode);
  const paragraphMode = useSelector((state: { paragraphMode: boolean }) => state.paragraphMode);
  const readingMode = useSelector((state: { readingMode: boolean }) => state.readingMode);
  const sehajPaathMode = useSelector((state: { sehajPaathMode: boolean }) => state.sehajPaathMode);
  const sgBaaniLength = useSelector((state: { sgBaaniLength: string }) => state.sgBaaniLength);

  const currentBaani = SG_BAANIS.find((b) => b.length === sgBaaniLength);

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

  const handleBaaniLength = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = SG_BAANIS.find((b) => b.value === parseInt(e.target.value, 10));
    dispatch(setSgBaaniLength(selected ? selected.length : DEFAULT_SG_BAANI_LENGTH));
  };

  return (
    <div className={['others-settings', className].filter(Boolean).join(' ')}>
      <section className="others-settings__group">
        {isSundarGutkaRoute && (
          <div className="others-settings__row">
            <label className="others-settings__label" htmlFor="others-baani-length">
              Baanis Length
            </label>
            <SimpleSelect
              id="others-baani-length"
              variant="bordered"
              options={baaniOptions}
              value={currentBaani ? String(currentBaani.value) : ''}
              onChange={handleBaaniLength}
            />
          </div>
        )}

        {isSundarGutkaRoute && (
          <Toggle
            label="Paragraph"
            checked={paragraphMode}
            onChange={() => dispatch(toggleParagraphMode())}
          />
        )}

        <Toggle
          label="Dark Mode"
          checked={darkMode}
          onChange={() => dispatch(toggleDarkMode())}
        />

        {isShowSehajPaathMode ? (
          <Toggle
            label="Reading [Akhand Paath]"
            checked={sehajPaathMode}
            onChange={handleAkhandPaath}
          />
        ) : (
          <Toggle label="Reading" checked={readingMode} onChange={handleReading} />
        )}
      </section>
    </div>
  );
};
