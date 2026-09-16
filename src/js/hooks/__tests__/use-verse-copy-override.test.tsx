import React, { useRef } from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { useVerseCopyOverride } from '../use-verse-copy-override';

// Two verses in the mixed view's markup, so a selection can be mapped back
// to them the way findSelectedVerses does.
const VERSES = [
  { verseId: 1, shabadId: 10, verse: { unicode: 'ਇਕ' }, translation: { ai: { ss: 'One' } } },
  { verseId: 2, shabadId: 10, verse: { unicode: 'ਦੋ' }, translation: { ai: { ss: 'Two' } } },
];

let latest: ReturnType<typeof useVerseCopyOverride<(typeof VERSES)[number]>> | null = null;

function Harness() {
  const ref = useRef<HTMLDivElement>(null);
  latest = useVerseCopyOverride({
    containerRef: ref,
    verses: VERSES,
    displayPrefs: {
      translationLanguages: [],
      transliterationLanguages: [],
      englishTranslationLanguages: [],
      hindiTranslationLanguages: [],
      steekLanguages: [],
    },
  });
  return (
    <div ref={ref}>
      {VERSES.map((verse) => (
        <div key={verse.verseId} className="sui-mixed-view-baani-wrapper">
          <div className="sui-mixed-view-baani-paragraph">
            <div className="sui-gurbani-line" data-testid={`line-${verse.verseId}`}>
              {verse.verse.unicode}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const select = (element: Element | null) => {
  const selection = window.getSelection()!;
  selection.removeAllRanges();
  if (!element) return;
  const range = document.createRange();
  range.selectNodeContents(element);
  selection.addRange(range);
};

describe('useVerseCopyOverride.selectedVerses', () => {
  beforeEach(() => {
    latest = null;
    // jsdom has no Range.intersectsNode; the matcher treats a throw as "no".
    if (!Range.prototype.intersectsNode) {
      Range.prototype.intersectsNode = function intersectsNode(node: Node) {
        const range = this as Range;
        return range.commonAncestorContainer === node || node.contains(range.commonAncestorContainer);
      };
    }
  });

  it('is empty with nothing selected', () => {
    render(<Harness />);
    select(null);
    expect(latest!.selectedVerses()).toEqual([]);
  });

  it('returns the source verses a selection touches', () => {
    render(<Harness />);
    select(screen.getByTestId('line-2'));
    expect(latest!.selectedVerses()).toEqual([VERSES[1]]);
  });
});
