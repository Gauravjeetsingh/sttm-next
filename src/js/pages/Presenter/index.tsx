import React, { useEffect, useMemo, useState } from 'react';
import {
  PresenterSlide,
  fromBaniDbApiVerse,
  type BaniDbApiVerse,
} from '@khalisfoundation/sikhi-ui';
import EmbeddedPresenter from './EmbeddedPresenter';
import { PRESENTER_SETTINGS, PRESENTER_THEME } from './presenter-defaults';

// A full-page projector view of a shabad or bani, the way SikhiToTheMax
// desktop's viewer shows it. Sizes are in vh, so it's meant to fill a window,
// webview or iframe.
//
//   /presenter?shabad=1&verse=3   a shabad, opened at a verse
//   /presenter?bani=2             a bani
//   /presenter?embed=1            what the embedding page posts (the controller)
//
// Arrow keys / space move between lines.

interface ApiItem extends BaniDbApiVerse {
  /** A bani's line nests its verse. */
  verse?: BaniDbApiVerse['verse'] & BaniDbApiVerse;
  mangalPosition?: string | null;
}

/** A shabad's verses are the items; a bani's are nested in them. */
const toVerse = (item: ApiItem): BaniDbApiVerse =>
  item.verse && 'verseId' in item.verse ? (item.verse as BaniDbApiVerse) : item;

const StandalonePresenter = () => {
  const params = new URLSearchParams(window.location.search);
  const baniId = params.get('bani');
  const shabadId = params.get('shabad') ?? (baniId ? null : '1');
  const startVerse = Number(params.get('verse')) || null;

  const [verses, setVerses] = useState<BaniDbApiVerse[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const url = baniId
      ? `${process.env.BANIS_API_URL}/${baniId}`
      : `${process.env.API_URL}shabads/${shabadId}`;
    fetch(url)
      .then((response) => response.json())
      .then((data: { verses?: ApiItem[] }) => {
        const loaded = (data.verses ?? [])
          .filter((item) => item.mangalPosition !== 'above')
          .map(toVerse);
        setVerses(loaded);
        const start = loaded.findIndex((verse) => verse.verseId === startVerse);
        setIndex(start >= 0 ? start : 0);
      });
  }, [baniId, shabadId, startVerse]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowRight', ' '].includes(event.key)) {
        setIndex((i) => Math.min(i + 1, verses.length - 1));
      } else if (['ArrowUp', 'ArrowLeft'].includes(event.key)) {
        setIndex((i) => Math.max(i - 1, 0));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [verses.length]);

  const line = useMemo(
    () => (verses[index] ? fromBaniDbApiVerse(verses[index], { unicode: false }) : null),
    [verses, index],
  );

  return (
    <div style={PRESENTER_THEME}>
      <PresenterSlide line={line} settings={PRESENTER_SETTINGS} />
    </div>
  );
};

const Presenter = () =>
  new URLSearchParams(window.location.search).has('embed') ? (
    <EmbeddedPresenter />
  ) : (
    <StandalonePresenter />
  );

export default Presenter;
