import { findClickedVerse, findSelectedVerses, getSelectedText } from '../verse-copy';

const VERSES = [{ verseId: 1 }, { verseId: 2 }, { verseId: 3 }];

const mount = (html: string) => {
  const root = document.createElement('div');
  root.innerHTML = html;
  document.body.appendChild(root);
  return root;
};

const line = (id: number, text = `line ${id}`) =>
  `<div class="sui-gurbani-line" data-testid="line-${id}">${text}</div>`;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('findClickedVerse', () => {
  it('maps a click anywhere in a mixed-view wrapper to its verse', () => {
    const root = mount(
      VERSES.map(
        ({ verseId }) => `
          <div class="sui-mixed-view-baani-wrapper">
            <div class="sui-mixed-view-baani-paragraph">${line(verseId, `<span>word ${verseId}</span>`)}</div>
            <div class="sui-mixed-view-baani-translation">${line(verseId, `translation ${verseId}`)}</div>
          </div>`,
      ).join(''),
    );
    const word = root.querySelectorAll('span')[1];
    expect(findClickedVerse(root, word, VERSES)).toBe(VERSES[1]);
    const translation = root.querySelectorAll('.sui-mixed-view-baani-translation .sui-gurbani-line')[2];
    expect(findClickedVerse(root, translation, VERSES)).toBe(VERSES[2]);
  });

  it('picks the line clicked within a paragraph-mode wrapper, in any block', () => {
    const root = mount(`
      <div class="sui-mixed-view-baani-wrapper">
        <div class="sui-mixed-view-baani-paragraph">${line(1)}${line(2)}</div>
        <div class="sui-mixed-view-baani-translation">${line(1, 't1')}${line(2, 't2')}</div>
      </div>
      <div class="sui-mixed-view-baani-wrapper">
        <div class="sui-mixed-view-baani-paragraph">${line(3)}</div>
      </div>`);
    const lines = root.querySelectorAll('.sui-mixed-view-baani-paragraph .sui-gurbani-line');
    expect(findClickedVerse(root, lines[1], VERSES)).toBe(VERSES[1]);
    expect(findClickedVerse(root, lines[2], VERSES)).toBe(VERSES[2]);
    const translations = root.querySelectorAll('.sui-mixed-view-baani-translation .sui-gurbani-line');
    expect(findClickedVerse(root, translations[1], VERSES)).toBe(VERSES[1]);
    // The wrapper itself (a click between blocks) is its first verse.
    expect(findClickedVerse(root, root.firstElementChild!, VERSES)).toBe(VERSES[0]);
  });

  it('maps reading mode by position in the gurmukhi paragraph, and nothing else', () => {
    const root = mount(`
      <div class="sui-mixed-view-baani-paragraph">
        <div><span>one</span></div><div><span>two</span></div><div><span>three</span></div>
      </div>
      <p class="translation">Not a verse</p>`);
    const spans = root.querySelectorAll('span');
    expect(findClickedVerse(root, spans[2], VERSES)).toBe(VERSES[2]);
    expect(findClickedVerse(root, root.querySelector('p')!, VERSES)).toBeNull();
  });

  it('is null off the verses', () => {
    const root = mount(`<div class="sui-mixed-view-baani-wrapper">${line(1)}</div><p>meta</p>`);
    expect(findClickedVerse(root, root.querySelector('p')!, VERSES)).toBeNull();
    expect(findClickedVerse(mount('<p>nothing</p>'), document.body, VERSES)).toBeNull();
  });
});

describe('getSelectedText', () => {
  // A mixed-view verse: gurmukhi in the legacy gurbani font, then its
  // transliteration and translation.
  const verse = (gurmukhi: string, translit: string, translation: string) => `
    <div class="sui-mixed-view-baani-wrapper">
      <div class="sui-mixed-view-baani-paragraph"><div class="sui-gurbani-line">
        <div class="sui-gurmukhi sui-gurbani-font">${gurmukhi
          .split(' ')
          .map((word) => `<span> ${word} </span>`)
          .join('')}</div>
      </div></div>
      <div class="sui-mixed-view-baani-transliteration"><div class="sui-gurbani-line">
        <div class="sui-gurbani-transliteration">${translit}</div>
      </div></div>
      <div class="sui-mixed-view-baani-translation"><blockquote>${translation}</blockquote></div>
    </div>`;

  const mountVerses = () =>
    mount(
      verse('] jpu ]', '|| jap ||', 'Chant And Meditate:') +
        verse('Awid scu', 'aadh sach', 'True In The Primal Beginning.'),
    );

  const rangeOver = (start: Node, startOffset: number, end: Node, endOffset: number) => {
    const range = document.createRange();
    range.setStart(start, startOffset);
    range.setEnd(end, endOffset);
    return range;
  };

  it('copies only the gurmukhi when only the gurmukhi is selected, as unicode', () => {
    const root = mountVerses();
    const range = document.createRange();
    range.selectNodeContents(root.querySelector('.sui-gurmukhi')!);
    expect(getSelectedText(root, range)).toBe('॥ ਜਪੁ ॥');
  });

  it("doesn't copy the next verse when the selection ends at its start", () => {
    const root = mountVerses();
    const [first, second] = Array.from(root.querySelectorAll('.sui-mixed-view-baani-wrapper'));
    const range = rangeOver(first, 0, second, 0);
    expect(getSelectedText(root, range)).toBe('॥ ਜਪੁ ॥\n|| jap ||\nChant And Meditate:');
  });

  it('keeps the selected translations, with a blank line between verses', () => {
    const root = mountVerses();
    const range = document.createRange();
    range.selectNodeContents(root);
    expect(getSelectedText(root, range)).toBe(
      '॥ ਜਪੁ ॥\n|| jap ||\nChant And Meditate:\n\nਆਦਿ ਸਚੁ\naadh sach\nTrue In The Primal Beginning.',
    );
  });

  it('keeps the spaces between words rendered as their own text nodes', () => {
    // The app's word renderer emits `<span>{' '}<word/>{' '}</span>` per word,
    // so the spaces are whitespace-only text nodes beside each word's node.
    const root = mount(`
      <div class="sui-mixed-view-baani-wrapper">
        <div class="sui-mixed-view-baani-paragraph"><div class="sui-gurbani-line">
          <div class="sui-gurmukhi sui-gurbani-font">${['siq', 'nwmu', 'krqw']
            .map((word) => `<span> <span>${word}</span> </span>`)
            .join('')}</div>
        </div></div>
      </div>`);
    const range = document.createRange();
    range.selectNodeContents(root.querySelector('.sui-gurmukhi')!);
    expect(getSelectedText(root, range)).toBe('ਸਤਿ ਨਾਮੁ ਕਰਤਾ');
  });

  it('copies part of a line as it reads', () => {
    const root = mountVerses();
    const text = root.querySelector('blockquote')!.firstChild!;
    expect(getSelectedText(root, rangeOver(text, 0, text, 5))).toBe('Chant');
  });
});

describe('findSelectedVerses', () => {
  it("doesn't count a verse the selection only reaches the start of", () => {
    const root = mount(
      ['<div class="sui-mixed-view-baani-wrapper"><div class="sui-mixed-view-baani-paragraph">',
        line(1),
        '</div></div><div class="sui-mixed-view-baani-wrapper"><div class="sui-mixed-view-baani-paragraph">',
        line(2),
        '</div></div>'].join(''),
    );
    const [first, second] = Array.from(root.querySelectorAll('.sui-mixed-view-baani-wrapper'));
    const range = document.createRange();
    range.setStart(first, 0);
    range.setEnd(second, 0);
    expect(findSelectedVerses(root, range, VERSES)).toEqual([VERSES[0]]);
  });
});
