import { SOURCES } from '@/constants';
import { toAngURL } from '@/util';
import type { AngPage } from '@/types/shabad';
interface IChangeHighlighedPanktiArguments {
  ang: number
  source: keyof typeof SOURCES
  highlight: number
  angData: AngPage
  history: { push: (url: string, options?: { scroll?: boolean }) => void }
}

export const changeHighlightedPankti = ({
  ang,
  source,
  highlight,
  angData,
  history
}: IChangeHighlighedPanktiArguments) => (e: React.KeyboardEvent) => {
  if (highlight) {
    if (e.key === 'ArrowDown') {
      const nextHighlightVerse = highlight + 1;
      // If it's last verse we need to load next page
      const isLastVerseOfCurrentPage = highlight === angData.page[angData.page.length - 1].verseId;

      const newUrl = toAngURL({
        ang: isLastVerseOfCurrentPage ? (ang + 1) : ang,
        source,
        highlight: isLastVerseOfCurrentPage ? highlight : nextHighlightVerse
      });

      // scroll:false — Baani's scrollToHighlight owns viewport movement.
      history.push(newUrl, { scroll: false });
    }

    if (e.key === 'ArrowUp') {
      const nextHighlightVerse = highlight - 1;
      const isFirstVerseOfCurrentPage = highlight === angData.page[0].verseId;

      //If it's first verse of current page, we need to load the previous page;
      const newUrl = toAngURL({
        ang: isFirstVerseOfCurrentPage ? (ang - 1) : ang,
        source,
        highlight: isFirstVerseOfCurrentPage ? highlight : nextHighlightVerse
      });

      history.push(newUrl, { scroll: false });
    }
  }
}
