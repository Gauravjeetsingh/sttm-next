import { findClickedVerse } from '../verse-copy';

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
