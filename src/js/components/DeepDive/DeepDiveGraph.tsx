'use client';

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';

import type { DeepDiveRelatedShabad } from '@/util/deep-dive-api';
import { toBanidbShabadId } from '@/util/deep-dive-api';
import type { GurmukhiByVerse } from '@/util/deep-dive-gurmukhi';
import type { SelectedLine } from '@/util/deep-dive-selection';
import { deepDiveHref, stashDeepDiveSelection } from '@/util/deep-dive-handoff';
import { clickEvent, ACTIONS } from '@/util/analytics';
import {
  RELATION_LABELS,
  RelationMark,
  SkeletonLines,
  VerseLines,
  asSource,
  relationReason,
} from './card-parts';
import { ShabadReader } from './ShabadReader';

// Card footprints the layout spaces nodes by until the rendered cards have
// been measured (cards size to their content; a long translation runs well
// past this).
const SELECTED_CARD_WIDTH = 320;
const SELECTED_CARD_HEIGHT = 160;
const NODE_CARD_WIDTH = 260;
const NODE_CARD_HEIGHT = 260;
// Clear air kept between two related cards, and — wider — between any card
// and the selected one, so nothing touches the centre.
const CARD_GAP = 32;
const SELECTED_CLEARANCE = 72;
const CANVAS_PADDING = 48;
// The ring's radii for a nominal distance of 1.
const RING_RX = 540;
const RING_RY = 420;
// Distance from the centre as a factor of the ring: where the closest Shabad
// of a result sits and where the farthest does. A wide spread, so the
// difference is seen, not inferred.
const NEAREST = 0.62;
const FARTHEST = 1.45;
// When a card would overlap another, it moves out along its own ray by this
// much at a time until it clears.
const NUDGE = 0.04;
const MAX_NUDGES = 60;
// While the graph is generating, this many empty cards stand in for the
// related Shabads, at a spread of distances so the ring reads as a ring.
const PLACEHOLDER_CLOSENESS = [0.9, 0.7, 0.55, 0.8, 0.45, 0.65];

const MIN_SCALE = 0.4;
const MAX_SCALE = 1.6;
const ZOOM_STEP = 1.25;
// A drag shorter than this is a click, not a pan.
const DRAG_THRESHOLD = 4;

export interface GraphPoint {
  x: number;
  y: number;
}

export interface GraphLayout {
  width: number;
  height: number;
  center: GraphPoint;
  nodes: GraphPoint[];
}

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

/**
 * How far out each Shabad sits, as a factor of the ring, from its closeness
 * relative to the others in the result: the closest at NEAREST, the farthest
 * at FARTHEST, the rest in between. Relative, because the scores of one
 * result cluster (and on the fallback path are all small), and the point is
 * to show which of these Shabads sit nearer.
 */
export function distanceFactors(closeness: number[]): number[] {
  if (closeness.length === 0) return [];
  const high = Math.max(...closeness);
  const low = Math.min(...closeness);
  if (high - low < 1e-6) {
    const middle = (NEAREST + FARTHEST) / 2;
    return closeness.map(() => middle);
  }
  return closeness.map(
    (value) => NEAREST + (FARTHEST - NEAREST) * ((high - value) / (high - low))
  );
}

export interface CardSize {
  width: number;
  height: number;
}

/** The rendered sizes of the cards, where known; estimates fill the rest. */
export interface CardSizes {
  selected?: CardSize;
  nodes?: (CardSize | undefined)[];
}

interface Box extends CardSize {
  x: number;
  y: number;
}

const overlaps = (a: Box, b: Box, gap: number) =>
  Math.abs(a.x - b.x) < (a.width + b.width) / 2 + gap &&
  Math.abs(a.y - b.y) < (a.height + b.height) / 2 + gap;

/**
 * The selected card in the middle, the related Shabads around it: rank 1 at
 * the top, then clockwise, each as far out as its closeness puts it. A card
 * that would come within the clearance of the selected card, or overlap one
 * already placed, moves out along its own ray until it clears, so near cards
 * stay as near as they can be without touching anything. The canvas is sized
 * to whatever the cards reach.
 */
export function layoutGraph(
  closeness: number[],
  sizes: CardSizes = {}
): GraphLayout {
  const count = closeness.length;
  const selected: Box = {
    x: 0,
    y: 0,
    width: sizes.selected?.width || SELECTED_CARD_WIDTH,
    height: sizes.selected?.height || SELECTED_CARD_HEIGHT,
  };
  const placed: Box[] = [];
  distanceFactors(closeness).forEach((wanted, index) => {
    const angle = -Math.PI / 2 + (index / count) * 2 * Math.PI;
    let factor = wanted;
    let box: Box = {
      x: 0,
      y: 0,
      width: sizes.nodes?.[index]?.width || NODE_CARD_WIDTH,
      height: sizes.nodes?.[index]?.height || NODE_CARD_HEIGHT,
    };
    for (let nudge = 0; nudge <= MAX_NUDGES; nudge += 1) {
      box = {
        ...box,
        x: Math.cos(angle) * RING_RX * factor,
        y: Math.sin(angle) * RING_RY * factor,
      };
      if (
        !overlaps(box, selected, SELECTED_CLEARANCE) &&
        !placed.some((other) => overlaps(box, other, CARD_GAP))
      )
        break;
      factor += NUDGE;
    }
    placed.push(box);
  });

  const reachX = Math.max(
    selected.width / 2,
    ...placed.map((box) => Math.abs(box.x) + box.width / 2)
  );
  const reachY = Math.max(
    selected.height / 2,
    ...placed.map((box) => Math.abs(box.y) + box.height / 2)
  );
  const width = Math.ceil(2 * (reachX + CANVAS_PADDING));
  const height = Math.ceil(2 * (reachY + CANVAS_PADDING));
  const center = { x: width / 2, y: height / 2 };
  return {
    width,
    height,
    center,
    nodes: placed.map((box) => ({ x: center.x + box.x, y: center.y + box.y })),
  };
}

interface View {
  x: number;
  y: number;
  scale: number;
}

const sameSize = (a?: CardSize, b?: CardSize) =>
  a?.width === b?.width && a?.height === b?.height;

const sameSizes = (a: CardSizes, b: CardSizes, count: number) =>
  sameSize(a.selected, b.selected) &&
  Array.from({ length: count }, (_, index) =>
    sameSize(a.nodes?.[index], b.nodes?.[index])
  ).every(Boolean);

// A magnifier with a plus or a minus in it — the design system's icon set has
// no zoom pair, so they are drawn here.
const ZoomIcon: React.FC<{ direction: 'in' | 'out' }> = ({ direction }) => (
  <svg
    className="deep-dive-graph__tool-icon"
    viewBox="0 0 20 20"
    width="18"
    height="18"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="8.5" cy="8.5" r="5.5" />
    <path d="m12.6 12.6 4.4 4.4" />
    <path d="M6 8.5h5" />
    {direction === 'in' && <path d="M8.5 6v5" />}
  </svg>
);

interface DeepDiveGraphProps {
  /** The selection as requested. */
  verseIds: number[];
  /** The selected Shabad, once known. */
  shabadId: number | null;
  /** The selected lines as far as they are known: the reader chose them, so
   *  they show from the start; an empty list means only the ids are known. */
  selectedLines: SelectedLine[];
  /** Null while the deep dive is generating. */
  related: DeepDiveRelatedShabad[] | null;
  gurmukhi: GurmukhiByVerse;
}

/**
 * The deep dive as a graph: the selected lines in the middle, each related
 * Shabad a card at the end of an edge, nearer the closer its teaching sits,
 * flagged by whether it reinforces the idea or takes it further. Cards are
 * DOM (wrapping text, a real link); only the edges are SVG. While the dive is
 * generating, empty cards hold the ring. The canvas pans by dragging and
 * zooms with the buttons; it fits into view on load.
 */
export const DeepDiveGraph: React.FC<DeepDiveGraphProps> = ({
  verseIds,
  shabadId,
  selectedLines,
  related,
  gurmukhi,
}) => {
  const loading = related === null;
  const closeness = useMemo(
    () =>
      related
        ? related.map((shabad) => shabad.closeness)
        : PLACEHOLDER_CLOSENESS,
    [related]
  );
  const selection = verseIds.join(',');

  // The rendered cards' sizes, so the layout keeps real cards apart rather
  // than estimated ones. Measured after each render of the cards and again
  // whenever a card's size changes (Gurmukhi arriving, a font loading).
  const selectedRef = useRef<HTMLElement>(null);
  const nodeRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [sizes, setSizes] = useState<CardSizes>({});
  const cardCount = closeness.length;
  useLayoutEffect(() => {
    const size = (element: HTMLElement | null): CardSize | undefined =>
      element && element.offsetWidth && element.offsetHeight
        ? { width: element.offsetWidth, height: element.offsetHeight }
        : undefined;
    const measure = () => {
      const next: CardSizes = {
        selected: size(selectedRef.current),
        nodes: Array.from({ length: cardCount }, (_, index) =>
          size(nodeRefs.current[index] ?? null)
        ),
      };
      setSizes((previous) =>
        sameSizes(previous, next, cardCount) ? previous : next
      );
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    if (selectedRef.current) observer.observe(selectedRef.current);
    nodeRefs.current.slice(0, cardCount).forEach((element) => {
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [related, selectedLines, gurmukhi, cardCount]);

  const layout = useMemo(
    () => layoutGraph(closeness, sizes),
    [closeness, sizes]
  );

  const viewportRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ x: 0, y: 0, scale: 1 });
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  // Centre a canvas point in the viewport at a scale.
  const centerOn = useCallback((point: GraphPoint, scale: number) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    setView({
      scale,
      x: viewport.clientWidth / 2 - point.x * scale,
      y: viewport.clientHeight / 2 - point.y * scale,
    });
  }, []);

  // Fit: the whole graph if it goes, otherwise as much as reads (cards are
  // unreadable below half size) centred on the selected card.
  const fit = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport || !viewport.clientWidth || !viewport.clientHeight) return;
    const scale = clamp(
      Math.min(
        (viewport.clientWidth - 24) / layout.width,
        (viewport.clientHeight - 24) / layout.height
      ),
      0.5,
      1
    );
    centerOn(layout.center, scale);
  }, [layout, centerOn]);

  useLayoutEffect(() => {
    fit();
    const viewport = viewportRef.current;
    if (!viewport || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(fit);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [fit]);

  const zoomBy = (factor: number) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    setView((current) => {
      const scale = clamp(current.scale * factor, MIN_SCALE, MAX_SCALE);
      const ratio = scale / current.scale;
      const cx = viewport.clientWidth / 2;
      const cy = viewport.clientHeight / 2;
      return {
        scale,
        x: cx - (cx - current.x) * ratio,
        y: cy - (cy - current.y) * ratio,
      };
    });
  };

  // Whether a pointer is down in the viewport. Focus that arrives during a
  // press (the mouse landing on a card's button) must not move the canvas —
  // moving it under the pointer would swallow the click.
  const pointerDown = useRef(false);
  // A press that ends outside the viewport still ends.
  useEffect(() => {
    const release = () => {
      pointerDown.current = false;
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  }, []);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerDown.current = true;
    // A press on a link or button is for the link or button.
    if ((event.target as Element).closest('a, button')) return;
    if (event.button !== 0) return;
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: view.x,
      originY: view.y,
      moved: false,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      current.moved = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setView((previous) => ({
      ...previous,
      x: current.originX + dx,
      y: current.originY + dy,
    }));
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerDown.current = false;
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
  };

  // A card reached by keyboard is brought into the middle (a card clicked is
  // not: see pointerDown). The browser also scrolls the overflow-hidden
  // viewport to the focused element, which would fight the transform, so
  // that scroll is undone.
  const onNodeFocus = (point: GraphPoint) => {
    if (pointerDown.current || focusRestoring.current) return;
    const viewport = viewportRef.current;
    if (viewport) {
      viewport.scrollLeft = 0;
      viewport.scrollTop = 0;
    }
    centerOn(point, view.scale);
  };

  // A new dive with this card's line in the middle: the card already holds
  // its Gurmukhi and translation, so they are handed over and the next page
  // shows them at once.
  const diveFromHere = (target: DeepDiveRelatedShabad, banidbId: number) => {
    clickEvent({
      action: ACTIONS.DEEP_DIVE_FROM_HERE_CLICKED,
      label: `verses:${selection}:verse:${target.matchedVerse.verseId}`,
    });
    stashDeepDiveSelection([asSource(target, banidbId, gurmukhi)]);
  };

  // "Read full Shabad" opens the card's Shabad in a reader over the graph
  // rather than leaving for the Shabad page.
  const [reader, setReader] = useState<{
    index: number;
    banidbId: number;
  } | null>(null);
  const openReader = (index: number, banidbId: number) => {
    clickEvent({
      action: ACTIONS.DEEP_DIVE_RELATED_SHABAD_CLICKED,
      label: `verses:${selection}:shabad:${banidbId}`,
    });
    setReader({ index, banidbId });
  };
  // Closing hands focus back to the card's button (see ShabadReader); that
  // focus must not recentre the canvas either — the reader sat over the
  // card's own spot, and the reader's exit should leave the graph where it is.
  const focusRestoring = useRef(false);
  const closeReader = useCallback(() => {
    focusRestoring.current = true;
    setReader(null);
    // The restore happens as the reader unmounts, within this render; the
    // flag is lifted once that has passed.
    setTimeout(() => {
      focusRestoring.current = false;
    }, 0);
  }, []);
  // A new selection is a new graph; no reader carries over.
  useEffect(() => setReader(null), [related]);

  const divePill = (target: DeepDiveRelatedShabad, banidbId: number) => (
    <Link
      className="deep-dive-graph__open deep-dive-graph__open--dive"
      href={deepDiveHref([asSource(target, banidbId, gurmukhi)])}
      onClick={() => diveFromHere(target, banidbId)}
    >
      Dive from here
    </Link>
  );

  return (
    <div
      className={`deep-dive-graph${loading ? ' deep-dive-graph--loading' : ''}`}
      aria-busy={loading || undefined}
    >
      <div className="deep-dive-graph__toolbar">
        <button
          type="button"
          className="deep-dive-graph__tool"
          onClick={() => zoomBy(ZOOM_STEP)}
          aria-label="Zoom in"
          title="Zoom in"
        >
          <ZoomIcon direction="in" />
        </button>
        <button
          type="button"
          className="deep-dive-graph__tool"
          onClick={() => zoomBy(1 / ZOOM_STEP)}
          aria-label="Zoom out"
          title="Zoom out"
        >
          <ZoomIcon direction="out" />
        </button>
        <button type="button" className="deep-dive-graph__tool" onClick={fit}>
          Fit
        </button>
      </div>

      <div
        ref={viewportRef}
        className={`deep-dive-graph__viewport${dragging ? ' deep-dive-graph__viewport--dragging' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className="deep-dive-graph__canvas"
          data-testid="deep-dive-canvas"
          style={{
            width: layout.width,
            height: layout.height,
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          }}
        >
          <svg
            className="deep-dive-graph__edges"
            width={layout.width}
            height={layout.height}
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            aria-hidden="true"
          >
            {layout.nodes.map((node, index) => (
              <line
                key={related ? related[index].shabadId : index}
                className={`deep-dive-graph__edge deep-dive-graph__edge--${related ? related[index].relation : 'pending'}`}
                x1={layout.center.x}
                y1={layout.center.y}
                x2={node.x}
                y2={node.y}
              />
            ))}
          </svg>

          <article
            ref={selectedRef}
            className="deep-dive-graph__card deep-dive-graph__card--selected"
            style={{
              left: layout.center.x,
              top: layout.center.y,
              width: SELECTED_CARD_WIDTH,
            }}
            aria-label="Selected lines"
          >
            <p className="deep-dive-graph__card-eyebrow">
              Selected{shabadId ? ` · Shabad ${shabadId}` : ''}
            </p>
            {(selectedLines.length
              ? selectedLines
              : verseIds.map((verseId) => ({ verseId, text: '' }))
            ).map((verse) => (
              <VerseLines
                key={verse.verseId}
                verse={verse}
                gurmukhi={gurmukhi}
              />
            ))}
          </article>

          <ul className="deep-dive-graph__nodes" aria-label="Related Shabads">
            {layout.nodes.map((node, index) => {
              if (!related) {
                return (
                  <li
                    key={index}
                    ref={(element) => {
                      nodeRefs.current[index] = element;
                    }}
                    className="deep-dive-graph__node"
                    style={{
                      left: node.x,
                      top: node.y,
                      width: NODE_CARD_WIDTH,
                    }}
                  >
                    <div className="deep-dive-graph__card deep-dive-graph__card--placeholder">
                      <SkeletonLines widths={['40%', '92%', '76%', '58%']} />
                    </div>
                  </li>
                );
              }
              const target = related[index];
              const banidbId = toBanidbShabadId(target.shabadId);
              const reason = relationReason(target);
              return (
                <li
                  key={target.shabadId}
                  ref={(element) => {
                    nodeRefs.current[index] = element;
                  }}
                  className="deep-dive-graph__node"
                  style={{ left: node.x, top: node.y, width: NODE_CARD_WIDTH }}
                  onFocus={() => onNodeFocus(node)}
                >
                  <article
                    className={`deep-dive-graph__card deep-dive-graph__card--${target.relation}`}
                    aria-label={`Related Shabad ${banidbId ?? index + 1}`}
                  >
                    <p className="deep-dive-graph__card-eyebrow">
                      <span
                        className={`deep-dive-graph__relation deep-dive-graph__relation--${target.relation}`}
                        title={reason || undefined}
                      >
                        <RelationMark relation={target.relation} />
                        {RELATION_LABELS[target.relation]}
                      </span>
                    </p>
                    <VerseLines
                      verse={target.matchedVerse}
                      gurmukhi={gurmukhi}
                    />
                    {banidbId ? (
                      <div className="deep-dive-graph__actions">
                        <button
                          type="button"
                          className="deep-dive-graph__open"
                          onClick={() => openReader(index, banidbId)}
                        >
                          Read full Shabad
                        </button>
                        {divePill(target, banidbId)}
                      </div>
                    ) : null}
                  </article>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {reader !== null && related && related[reader.index] && (
        <ShabadReader
          shabad={related[reader.index]}
          banidbId={reader.banidbId}
          selection={selection}
          onClose={closeReader}
          dive={divePill(related[reader.index], reader.banidbId)}
        />
      )}
    </div>
  );
};

export default DeepDiveGraph;
