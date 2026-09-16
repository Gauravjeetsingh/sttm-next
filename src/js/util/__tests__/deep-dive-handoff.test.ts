import { deepDiveHref, readDeepDiveHandoff, stashDeepDiveSelection, toDeepDiveURL } from '../deep-dive-handoff';

const verse = (verseId: number, over: Record<string, unknown> = {}) => ({
  verseId,
  shabadId: 1393,
  verse: { unicode: `ਲਾਈਨ ${verseId}`, gurmukhi: 'ascii' },
  translation: { ai: { ss: `Line ${verseId}` } },
  ...over,
});

describe('deep-dive handoff', () => {
  beforeEach(() => window.sessionStorage.clear());

  it('builds the URL with the ids and the Shabad, and stashes the lines for the page', () => {
    const url = toDeepDiveURL([verse(16224), verse(16225)]);
    expect(url).toBe('/deep-dive/16224,16225?shabad=1393');
    expect(readDeepDiveHandoff([16224, 16225])).toEqual({
      shabadId: 1393,
      lines: [
        { verseId: 16224, gurmukhi: 'ਲਾਈਨ 16224', text: 'Line 16224' },
        { verseId: 16225, gurmukhi: 'ਲਾਈਨ 16225', text: 'Line 16225' },
      ],
    });
  });

  it('separates the pure href from the stash, for links that stash when followed', () => {
    expect(deepDiveHref([verse(16224)])).toBe('/deep-dive/16224?shabad=1393');
    expect(readDeepDiveHandoff([16224])).toBeNull();
    stashDeepDiveSelection([verse(16224)]);
    expect(readDeepDiveHandoff([16224])!.lines[0].text).toBe('Line 16224');
  });

  it('hands back the lines in the order the page asks for them', () => {
    toDeepDiveURL([verse(16224), verse(16225)]);
    expect(readDeepDiveHandoff([16225, 16224])!.lines.map((line) => line.verseId)).toEqual([16225, 16224]);
  });

  it('never shows a stash meant for other verses', () => {
    toDeepDiveURL([verse(16224)]);
    expect(readDeepDiveHandoff([16225])).toBeNull();
    expect(readDeepDiveHandoff([16224, 16225])).toBeNull();
    expect(readDeepDiveHandoff([])).toBeNull();
  });

  it('copes with a verse missing its translation or Gurmukhi', () => {
    toDeepDiveURL([verse(16224, { translation: {}, verse: { unicode: '' } })]);
    expect(readDeepDiveHandoff([16224])!.lines[0]).toEqual({ verseId: 16224, gurmukhi: '', text: '' });
  });

  it('caps the selection at eight lines', () => {
    const url = toDeepDiveURL(Array.from({ length: 10 }, (_, i) => verse(100 + i)));
    expect(url.split('?')[0].split(',')).toHaveLength(8);
  });

  it('ignores a garbled or missing stash', () => {
    expect(readDeepDiveHandoff([16224])).toBeNull();
    window.sessionStorage.setItem('khalis-ai:deep-dive:selection', '[not json');
    expect(readDeepDiveHandoff([16224])).toBeNull();
    window.sessionStorage.setItem('khalis-ai:deep-dive:selection', JSON.stringify({ shabadId: 0, lines: [] }));
    expect(readDeepDiveHandoff([16224])).toBeNull();
  });
});
