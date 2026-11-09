'use client';

// The pieces a related Shabad's card and its expanded reader share.

import React from 'react';
import { UnicodeText } from '@khalisfoundation/sikhi-ui';

import type {
  DeepDiveRelatedShabad,
  DeepDiveRelation,
} from '@/util/deep-dive-api';
import type { GurmukhiByVerse } from '@/util/deep-dive-gurmukhi';
import type { DeepDiveSourceVerse } from '@/util/deep-dive-handoff';
import type { SelectedLine } from '@/util/deep-dive-selection';

// How each relation is flagged on its card — the reader sees the label, not
// the scores (the backend's ADR 0040).
export const RELATION_LABELS: Record<DeepDiveRelation, string> = {
  supports: 'Reinforces',
  deepens: 'Takes it further',
  related: 'Related',
};

/**
 * One line: its Gurmukhi (when banidb had it) over its translation. A line
 * with neither yet (the feed had no text for it) shows a skeleton; ids are
 * never shown.
 */
export const VerseLines: React.FC<{
  verse: SelectedLine;
  gurmukhi: GurmukhiByVerse;
}> = ({ verse, gurmukhi }) => {
  const line = gurmukhi.get(verse.verseId);
  return (
    <div className="deep-dive-graph__verse">
      {line && (
        <p className="deep-dive-graph__gurmukhi" lang="pa">
          <UnicodeText>{line}</UnicodeText>
        </p>
      )}
      {verse.text ? (
        <p className="deep-dive-graph__translation">{verse.text}</p>
      ) : (
        !line && <SkeletonLines widths={['100%', '72%']} />
      )}
    </div>
  );
};

/** Grey bars where text will be, pulsing, for a card that is still to come. */
export const SkeletonLines: React.FC<{ widths: string[] }> = ({ widths }) => (
  <div className="deep-dive-graph__skeleton" aria-hidden="true">
    {widths.map((width, index) => (
      <span
        key={index}
        className="deep-dive-graph__skeleton-line"
        style={{ width }}
      />
    ))}
  </div>
);

// The mark beside each relation's label: reinforcing is two lines running
// together, taking further is an arrow onward, related (unjudged) a dot.
export const RelationMark: React.FC<{ relation: DeepDiveRelation }> = ({
  relation,
}) => (
  <svg
    className="deep-dive-graph__relation-mark"
    viewBox="0 0 12 12"
    width="12"
    height="12"
    aria-hidden="true"
  >
    {relation === 'supports' && (
      <path
        d="M2 4.5h8M2 7.5h8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    )}
    {relation === 'deepens' && (
      <path
        d="M2.5 9.5 9.5 2.5M4.5 2.5h5v5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    )}
    {relation === 'related' && (
      <circle cx="6" cy="6" r="2.2" fill="currentColor" />
    )}
  </svg>
);

// A related card's line in the shape the handoff takes.
export function asSource(
  target: DeepDiveRelatedShabad,
  banidbId: number,
  gurmukhi: GurmukhiByVerse
): DeepDiveSourceVerse {
  const { verseId, text } = target.matchedVerse;
  return {
    verseId,
    shabadId: banidbId,
    verse: { unicode: gurmukhi.get(verseId) ?? '' },
    translation: { ai: { ss: text } },
  };
}

// The reason the reranker gave for the relation the card is flagged with.
export function relationReason(shabad: DeepDiveRelatedShabad): string {
  const judgement =
    shabad.relation === 'deepens' ? shabad.deepens : shabad.supports;
  return judgement?.reason ?? '';
}
