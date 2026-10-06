// Hook: override ⌘C / Ctrl+C inside a verse container so it copies exactly
// what's selected, with gurmukhi drawn in the legacy gurbani font converted
// to unicode (the page holds ASCII like "siq nwmu", which `Selection.toString()`
// would give as-is). Also returns the same builder so an in-app "Copy" button
// produces the same text.
//
// Usage:
//   const ref = useRef<HTMLDivElement>(null);
//   const { getSelectionText } = useVerseCopyOverride({ containerRef: ref, verses });
//   return <div ref={ref}>…</div>;

import { useCallback, useEffect, RefObject } from 'react';
import { findSelectedVerses, getSelectedText } from '@/util/shabad/verse-copy';
import type { GurbaniVerse } from '@/types/shabad';

interface UseVerseCopyOverrideArgs<T extends GurbaniVerse> {
  /** Container that wraps the rendered verses. Used to scope DOM
   *  queries and decide whether a copy event happened inside us. */
  containerRef: RefObject<HTMLElement | null>;
  /** Source-data verses in the same order they're rendered. */
  verses: T[];
}

interface UseVerseCopyOverrideReturn<T extends GurbaniVerse> {
  /** The selected text as the native copy override emits it — for in-app
   *  "Copy"/"Share" buttons. `fallback` when nothing in here is selected. */
  getSelectionText: (fallback: string) => string;
  /** The source verses the current selection covers, in render order —
   *  for a selection action that wants the verses themselves rather than
   *  their text. Empty when nothing in here is selected. */
  selectedVerses: () => T[];
}

export function useVerseCopyOverride<T extends GurbaniVerse>({
  containerRef,
  verses,
}: UseVerseCopyOverrideArgs<T>): UseVerseCopyOverrideReturn<T> {
  // The selection's range when it sits inside this container, else null.
  const selectedRange = useCallback((): Range | null => {
    if (typeof window === 'undefined') return null;
    const root = containerRef.current;
    const selection = window.getSelection();
    if (!root || !selection || selection.rangeCount === 0) return null;
    const range = selection.getRangeAt(0);
    return root.contains(range.commonAncestorContainer) ? range : null;
  }, [containerRef]);

  const selectedVerses = useCallback((): T[] => {
    const root = containerRef.current;
    const range = selectedRange();
    return root && range ? findSelectedVerses(root, range, verses) : [];
  }, [containerRef, selectedRange, verses]);

  const getSelectionText = useCallback(
    (fallback: string): string => {
      const root = containerRef.current;
      const range = selectedRange();
      return (root && range && getSelectedText(root, range)) || fallback;
    },
    [containerRef, selectedRange],
  );

  useEffect(() => {
    const handleCopy = (e: ClipboardEvent) => {
      if (!selectedRange()) return;
      const fallback = window.getSelection()?.toString() ?? '';
      const text = getSelectionText(fallback);
      if (!text || text === fallback) return;
      e.clipboardData?.setData('text/plain', text);
      e.preventDefault();
    };
    document.addEventListener('copy', handleCopy);
    return () => document.removeEventListener('copy', handleCopy);
  }, [selectedRange, getSelectionText]);

  return { getSelectionText, selectedVerses };
}
