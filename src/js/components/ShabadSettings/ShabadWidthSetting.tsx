'use client';

import React from 'react';
import { useDispatch } from 'react-redux';
import { PrimaryButton, useIsMobile } from '@khalisfoundation/sikhi-ui';

import { setShabadWidth } from '@/features/actions';
import { useAppSelector } from '@/features/store/hooks';
import { SHABAD_WIDTHS, SHABAD_WIDTH_LABELS } from '@/constants';

// Where a button sits in the segmented group (rounds the outer corners only).
const positionOf = (index: number, count: number) =>
  index === 0 ? 'left' : index === count - 1 ? 'right' : 'middle';

// "Width" row of the Display settings: how wide the shabad page's reading
// column is. Segmented like the Align row. Not offered on phones, where the
// column already spans the screen whichever width is chosen.
export const ShabadWidthSetting: React.FC = () => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const shabadWidth = useAppSelector((state) => state.shabadWidth);

  if (isMobile) return null;

  return (
    <div className="display-settings__row">
      <span className="display-settings__label">Width</span>
      <div className="display-settings__width" role="group" aria-label="Shabad width">
        {SHABAD_WIDTHS.map((width, i) => (
          <PrimaryButton
            key={width}
            variant={shabadWidth === width ? 'light' : 'plain'}
            position={positionOf(i, SHABAD_WIDTHS.length)}
            size="sm"
            aria-pressed={shabadWidth === width}
            onClick={() => dispatch(setShabadWidth(width))}
          >
            {SHABAD_WIDTH_LABELS[width]}
          </PrimaryButton>
        ))}
      </div>
    </div>
  );
};
