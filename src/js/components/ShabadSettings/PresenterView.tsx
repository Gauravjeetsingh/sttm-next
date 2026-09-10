'use client';

import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Toggle, PrimaryInput } from '@khalisfoundation/sikhi-ui';

import { setPresentVersesPerPage } from '@/features/actions';
import { MIN_PRESENT_VERSES_PER_PAGE, MAX_PRESENT_VERSES_PER_PAGE } from '@/constants';

interface PresenterViewProps {
  className?: string;
}

// "Presenter View" settings panel: how much of the shabad is on screen at a
// time. These do nothing outside fullscreen, so only Present's topbar offers
// them — the normal settings bar and the All Options panel leave them out.
//
// The stored setting counts verses per page, where 0 means the whole shabad.
// The panel puts that the other way round: paging is the opt-in ("Verse by
// Verse", off by default), and the count only appears once it is switched on.
export const PresenterView: React.FC<PresenterViewProps> = ({ className }) => {
  const dispatch = useDispatch();
  // 0 is the whole shabad; any other count pages the presenter view.
  const presentVersesPerPage = useSelector(
    (state: { presentVersesPerPage: number }) => state.presentVersesPerPage ?? 0,
  );
  const isVerseByVerse = presentVersesPerPage > 0;

  // The number field is typed into, so it holds the half-finished value (an
  // empty box on the way from 12 to 4) instead of snapping back on each key.
  // Only a usable count is dispatched; the setting stays put until then.
  const [versesDraft, setVersesDraft] = useState(String(presentVersesPerPage || MIN_PRESENT_VERSES_PER_PAGE));
  useEffect(() => {
    if (presentVersesPerPage > 0) setVersesDraft(String(presentVersesPerPage));
  }, [presentVersesPerPage]);

  return (
    <div className={['presenter-view-settings', className].filter(Boolean).join(' ')}>
      {/* No visible heading: the trigger button that opens this panel already
          reads "Presenter View", so a heading here just repeats it. The label
          stays on the section for screen readers. */}
      <section className="presenter-view-settings__section" aria-label="Presenter View">
        <div className="presenter-view-settings__row">
          <span className="presenter-view-settings__label">Verse by Verse</span>
          <Toggle
            checked={isVerseByVerse}
            size="md"
            aria-label="Verse by Verse"
            // On starts at a single verse — the least that can be paged
            // through; off (0) puts the whole shabad back on screen.
            onChange={() => dispatch(setPresentVersesPerPage(isVerseByVerse ? 0 : MIN_PRESENT_VERSES_PER_PAGE))}
          />
        </div>

        {/* Only meaningful once paging is on — showing the whole shabad has
            no page size to set. */}
        {isVerseByVerse && (
          <div className="presenter-view-settings__row">
            <label className="presenter-view-settings__label" htmlFor="present-verses-per-page">
              Verses on screen
            </label>
            <PrimaryInput
              id="present-verses-per-page"
              className="presenter-view-settings__number-input"
              type="number"
              inputMode="numeric"
              min={MIN_PRESENT_VERSES_PER_PAGE}
              max={MAX_PRESENT_VERSES_PER_PAGE}
              step={1}
              value={versesDraft}
              onChange={(e) => {
                setVersesDraft(e.target.value);
                const next = Number(e.target.value);
                if (Number.isInteger(next) && next >= MIN_PRESENT_VERSES_PER_PAGE && next <= MAX_PRESENT_VERSES_PER_PAGE) {
                  dispatch(setPresentVersesPerPage(next));
                }
              }}
              // An empty or out-of-range box on blur goes back to the
              // count that is actually in force, rather than sitting there
              // showing something the presenter isn't getting.
              onBlur={() => setVersesDraft(String(presentVersesPerPage || MIN_PRESENT_VERSES_PER_PAGE))}
            />
          </div>
        )}
      </section>
    </div>
  );
};
