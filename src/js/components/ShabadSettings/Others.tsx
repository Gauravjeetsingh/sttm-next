'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { usePathname } from 'next/navigation';
import { Toggle, SimpleSelect, useTheme } from '@khalisfoundation/sikhi-ui';

import {
  toggleParagraphMode,
  toggleCartoonifiedPages,
  setSgBaaniLength,
} from '@/features/actions';
import { SG_BAANIS, DEFAULT_SG_BAANI_LENGTH } from '@/constants';
import { clickEvent, ACTIONS } from '@/util/analytics';

interface OthersProps {
  className?: string;
}

const baaniOptions = SG_BAANIS.map((b) => ({ value: String(b.value), label: b.name }));

// "Others" settings panel: the remaining options that didn't fit the other
// panels — dark mode and the Sundar Gutka baani-length / paragraph options
// (only on Sundar Gutka routes).
export const Others: React.FC<OthersProps> = ({ className }) => {
  const dispatch = useDispatch();
  const pathname = usePathname() ?? '/';
  const isSundarGutkaRoute = pathname.includes('sundar-gutka');

  // Dark mode drives the library theme (same as the header toggle).
  const { resolvedThemeKey, setTheme } = useTheme();
  const isDarkMode = resolvedThemeKey.includes('dark');

  const paragraphMode = useSelector((state: { paragraphMode: boolean }) => state.paragraphMode);
  const sgBaaniLength = useSelector((state: { sgBaaniLength: string }) => state.sgBaaniLength);
  const showCartoonifiedPages = useSelector(
    (state: { showCartoonifiedPages: boolean }) => state.showCartoonifiedPages,
  );

  const currentBaani = SG_BAANIS.find((b) => b.length === sgBaaniLength);

  const handleBaaniLength = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = SG_BAANIS.find((b) => b.value === parseInt(e.target.value, 10));
    const length = selected ? selected.length : DEFAULT_SG_BAANI_LENGTH;
    clickEvent({ action: ACTIONS.SETTINGS_CHANGED, label: `sg_baani_length:${length}` });
    dispatch(setSgBaaniLength(length));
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
            labelPosition="left"
            size="md"
            checked={paragraphMode}
            onChange={() => { clickEvent({ action: ACTIONS.SETTINGS_CHANGED, label: `paragraph_mode:${!paragraphMode ? 'on' : 'off'}` }); dispatch(toggleParagraphMode()); }}
          />
        )}

        <Toggle
          label="Cartoon Images"
          labelPosition="left"
          size="md"
          checked={showCartoonifiedPages}
          onChange={() => { clickEvent({ action: ACTIONS.SETTINGS_CHANGED, label: `cartoon_images:${!showCartoonifiedPages ? 'on' : 'off'}` }); dispatch(toggleCartoonifiedPages()); }}
        />

        <Toggle
          label="Dark Mode"
          labelPosition="left"
          size="md"
          checked={isDarkMode}
          onChange={() => { clickEvent({ action: ACTIONS.SETTINGS_CHANGED, label: `dark_mode:${!isDarkMode ? 'on' : 'off'}` }); setTheme(isDarkMode ? 'khalis-blue-light' : 'khalis-blue-dark'); }}
        />
      </section>
    </div>
  );
};
