// Hook: override ⌘C / Ctrl+C inside a verse container so it emits the
// data-built gurbani block (gurmukhi in native unicode + the user's
// enabled translations/transliterations/steek) instead of whatever
// `Selection.toString()` would normally give. Also returns the
// closure so an in-app "Copy" button can call the same builder.
//
// Usage:
//   const ref = useRef<HTMLDivElement>(null);
//   const { expandSelectionToVerses } = useVerseCopyOverride({
//     containerRef: ref,
//     verses,
//     displayPrefs,
//   });
//   return <div ref={ref}>…</div>;

import { useCallback, useEffect, RefObject } from 'react';
import {
  VerseBlockOptions,
  buildVerseBlock,
  findSelectedVerses,
} from '@/util/shabad/verse-copy';
import type { GurbaniVerse } from '@/types/shabad';

interface UseVerseCopyOverrideArgs<T extends GurbaniVerse> {
  /** Container that wraps the rendered verses. Used to scope DOM
   *  queries and decide whether a copy event happened inside us. */
  containerRef: RefObject<HTMLElement | null>;
  /** Source-data verses in the same order they're rendered. */
  verses: T[];
  /** The user's enabled languages/sources. */
  displayPrefs: VerseBlockOptions;
}

interface UseVerseCopyOverrideReturn<T extends GurbaniVerse> {
  /** Run the same builder as the native copy override — useful for
   *  in-app "Copy"/"Share" buttons that produce their text via
   *  `selectionActions` rather than through the OS clipboard. */
  expandSelectionToVerses: (fallback: string) => string;
  /** The source verses the current selection touches, in render order —
   *  for a selection action that wants the verses themselves rather than
   *  their text (the deep dive). Empty when nothing in here is selected. */
  selectedVerses: () => T[];
}

export function useVerseCopyOverride<T extends GurbaniVerse>({
  containerRef,
  verses,
  displayPrefs,
}: UseVerseCopyOverrideArgs<T>): UseVerseCopyOverrideReturn<T> {
  const selectedVerses = useCallback((): T[] => {
    if (typeof window === 'undefined') return [];
    const root = containerRef.current;
    if (!root) return [];
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return [];
    return findSelectedVerses(root, selection.getRangeAt(0), verses);
  }, [containerRef, verses]);

  const expandSelectionToVerses = useCallback(
    (fallback: string): string => {
      const matched = selectedVerses();
      if (matched.length === 0) return fallback;
      return matched
        .map((v) => buildVerseBlock(v, displayPrefs))
        .filter(Boolean)
        .join('\n\n');
    },
    [selectedVerses, displayPrefs],
  );

  useEffect(() => {
    const handleCopy = (e: ClipboardEvent) => {
      const root = containerRef.current;
      if (!root) return;
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      const range = selection.getRangeAt(0);
      // Only intervene when the selection sits inside this container.
      if (!root.contains(range.commonAncestorContainer)) return;
      const fallback = selection.toString();
      const expanded = expandSelectionToVerses(fallback);
      if (!expanded || expanded === fallback) return;
      e.clipboardData?.setData('text/plain', expanded);
      e.preventDefault();
    };
    document.addEventListener('copy', handleCopy);
    return () => document.removeEventListener('copy', handleCopy);
  }, [containerRef, expandSelectionToVerses]);

  return { expandSelectionToVerses, selectedVerses };
}
