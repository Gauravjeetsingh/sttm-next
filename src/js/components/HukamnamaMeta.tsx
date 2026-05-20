'use client';

import React from 'react';
import Link from 'next/link';
import { PrimaryButton, Icon } from '@sikhi-ui/core';

import { FIRST_HUKAMNAMA_DATE } from '@/constants';

const TITLE_PRIMARY = 'Daily Hukamnama';
const TITLE_SECONDARY = 'Sri Harmandir Sahib, Amritsar';

interface HukamnamaMetaProps {
  /** Hukamnama date the user is currently viewing, as it arrives from the
   *  upstream nav payload (e.g. "2026/5/21"). */
  currentDate: string | number | undefined;
  /** Shabad id for the "Go to Shabad" link target. */
  shabadId: number | string;
  /** Today's date (rendered without the time portion). Passed in so the
   *  parent owns the clock and tests can pin it. */
  todayDate: Date;
  /** Fires with an ISO YYYY-MM-DD string when the operator picks a date. */
  onDateChange: (dateStr: string) => void;
}

const formatDateForInput = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// 1 → "st", 2 → "nd", 3 → "rd", 4–20 → "th", then repeats. The teens
// (11/12/13) are special-cased back to "th".
const ordinalSuffix = (day: number): string => {
  const j = day % 10;
  const k = day % 100;
  if (j === 1 && k !== 11) return 'st';
  if (j === 2 && k !== 12) return 'nd';
  if (j === 3 && k !== 13) return 'rd';
  return 'th';
};

const formatDateForDisplay = (date: Date): string => {
  if (isNaN(date.getTime())) return '';
  const day = date.getDate();
  const month = date.toLocaleString('en-US', { month: 'long' });
  const year = date.getFullYear();
  return `${day}${ordinalSuffix(day)} ${month}, ${year}`;
};

const HukamnamaMeta: React.FC<HukamnamaMetaProps> = ({
  currentDate,
  shabadId,
  todayDate,
  onDateChange,
}) => {
  const hukamnamaDate = new Date(currentDate as string);
  const isValidDate = !isNaN(hukamnamaDate.getTime());
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Browsers only open the OS picker for <input type="date"> when the
  // input itself receives a real click. An opacity:0 overlay does NOT
  // satisfy this in Chrome/Safari, so call showPicker() explicitly when
  // the formatted display gets clicked. Falls back to focus() on older
  // browsers (e.g. Firefox) that don't expose the API.
  const openPicker = () => {
    const el = inputRef.current;
    if (!el) return;
    if (typeof el.showPicker === 'function') {
      try {
        el.showPicker();
        return;
      } catch {
        /* fall through to focus */
      }
    }
    el.focus();
  };

  const goToPreviousDay = () => {
    if (!isValidDate) return;
    const prev = new Date(hukamnamaDate);
    prev.setDate(prev.getDate() - 1);
    onDateChange(formatDateForInput(prev));
  };

  const hasPrevious = isValidDate &&
    formatDateForInput(hukamnamaDate) > FIRST_HUKAMNAMA_DATE;

  return (
    <div className="hukamnama-meta">
      <div className="hukamnama-meta__main">
        <div className="hukamnama-meta__titles">
          <h4 className="hukamnama-meta__title">{TITLE_PRIMARY}</h4>
          <span className="hukamnama-meta__subtitle">{TITLE_SECONDARY}</span>
        </div>
        <div className="hukamnama-meta__date-picker">
          <button
            type="button"
            className="hukamnama-meta__date-display"
            onClick={openPicker}
            aria-label="Select hukamnama date"
          >
            {isValidDate ? formatDateForDisplay(hukamnamaDate) : 'Select date'}
          </button>
          <input
            ref={inputRef}
            type="date"
            className="hukamnama-meta__date-input"
            value={isValidDate ? formatDateForInput(hukamnamaDate) : ''}
            min={FIRST_HUKAMNAMA_DATE}
            max={formatDateForInput(todayDate)}
            onChange={(e) => onDateChange(e.target.value)}
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>
      </div>
      <div className="hukamnama-meta__nav">
        <div className="hukamnama-meta__nav-item">
          <PrimaryButton
            variant="cloudy"
            shape="circle"
            mode="icon"
            size="sm"
            aria-label="Previous day's hukamnama"
            onClick={goToPreviousDay}
            disabled={!hasPrevious}
          >
            <Icon name="undo" className="sui-icon--sm" />
          </PrimaryButton>
          <span className="hukamnama-meta__nav-label">Previous</span>
        </div>
        <div className="hukamnama-meta__nav-item">
          <Link
            href={`/shabad?id=${shabadId}`}
            className="hukamnama-meta__nav-link"
            aria-label="Go to Shabad"
          >
            <PrimaryButton
              variant="cloudy"
              shape="circle"
              mode="icon"
              size="sm"
            >
              <Icon name="external-link" className="sui-icon--sm" />
            </PrimaryButton>
          </Link>
          <span className="hukamnama-meta__nav-label">Shabad</span>
        </div>
      </div>
    </div>
  );
};

export default HukamnamaMeta;
