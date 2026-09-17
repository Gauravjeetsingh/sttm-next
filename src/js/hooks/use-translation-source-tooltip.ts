import { useCallback, useEffect, useState } from 'react';

// With several sources of one language on, every translation ends in its
// source's initials — "— MS" — drawn by the stylesheet as the block's
// `::after` (see _translation-sources.scss). This is the tooltip that names
// the source in full while the pointer rests on those initials.
//
// Being a pseudo-element the label has no DOM node to hover, so the hover is
// worked out from the pointer instead: the label sits right after the block's
// last line of text, so a pointer level with that line and just past its end
// is over the label. The name comes from the same stylesheet, which sets
// `--translation-source-name` on the block — one table of sources, in one
// place.

// The blocks that carry a label: a translation, a steek's inner text div (its
// blockquote wraps the text in a div, and the label sits on that), and
// reading mode's per-source paragraphs.
const LABELLED_BLOCKS =
  '.sui-gurbani-translation, .sui-gurbani-steek > div, ' +
  '.sui-reading-mode-baani-translation, .sui-reading-mode-baani-steek';

// How far past the end of the text the label reaches, in the block's own
// em: the dash, a space and up to three initials at 0.6em, plus the gap
// before them. Generous rather than exact, so the tooltip does not flicker
// at the label's edge.
const LABEL_REACH_EMS = 3.5;

export interface SourceTooltip {
  name: string;
  /** Viewport x of the label's midpoint. */
  x: number;
  /** Viewport y of the label's top edge. */
  y: number;
}

// The source name the stylesheet gave this block, unquoted; null when the
// block carries no label (a single source on, or a block outside the gate).
function sourceName(block: HTMLElement): string | null {
  const raw = getComputedStyle(block).getPropertyValue('--translation-source-name').trim();
  if (!raw) return null;
  return raw.replace(/^['"]|['"]$/g, '').trim() || null;
}

// The box the label occupies: level with the last line of text and reaching
// LABEL_REACH_EMS past its end. Null for a block with no laid-out text.
function labelBox(block: HTMLElement): DOMRect | null {
  const range = document.createRange();
  range.selectNodeContents(block);
  const rects = range.getClientRects();
  const last = rects[rects.length - 1];
  if (!last) return null;
  const em = parseFloat(getComputedStyle(block).fontSize) || 16;
  return new DOMRect(last.right, last.top, LABEL_REACH_EMS * em, last.height);
}

const within = (box: DOMRect, x: number, y: number) =>
  x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;

/**
 * Tracks the pointer over the verse container and reports the source
 * tooltip to show, if any. Spread `handlers` on the container; render
 * `tooltip` with TranslationSourceTooltip.
 */
export function useTranslationSourceTooltip() {
  const [tooltip, setTooltip] = useState<SourceTooltip | null>(null);

  const onPointerMove = useCallback((event: React.PointerEvent<HTMLElement>) => {
    const block = (event.target as Element | null)?.closest?.(LABELLED_BLOCKS) as HTMLElement | null;
    const name = block ? sourceName(block) : null;
    const box = block && name ? labelBox(block) : null;
    if (!box || !within(box, event.clientX, event.clientY)) {
      setTooltip((current) => (current === null ? current : null));
      return;
    }
    setTooltip((current) =>
      current && current.name === name && current.x === box.left + box.width / 2 && current.y === box.top
        ? current
        : { name: name!, x: box.left + box.width / 2, y: box.top },
    );
  }, []);

  const onPointerLeave = useCallback(() => setTooltip(null), []);

  // The pointer stays put while the page scrolls under it; the label does
  // not, so the tooltip goes rather than floating where the label was.
  useEffect(() => {
    if (!tooltip) return undefined;
    const hide = () => setTooltip(null);
    window.addEventListener('scroll', hide, { capture: true, passive: true });
    return () => window.removeEventListener('scroll', hide, { capture: true });
  }, [tooltip]);

  return { tooltip, handlers: { onPointerMove, onPointerLeave } };
}
