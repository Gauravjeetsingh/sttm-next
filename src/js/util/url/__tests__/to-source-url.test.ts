import { toSourceURL } from '../to-source-url';

describe('toSourceURL', () => {
  it.each([
    ['G', '/index/sri-guru-granth-sahib'],
    ['D', '/index/sri-dasam-granth-sahib'],
    ['B', '/index/bhai-gurdas-vaaran'],
    ['N', '/index/bhai-nand-lal-vaaran'],
    ['A', '/index/amrit-keertan'],
  ])('links source %s to its index page', (source, url) => {
    expect(toSourceURL(source)).toBe(url);
  });

  it('links a source without an index page to its first ang', () => {
    expect(toSourceURL('S')).toBe('/ang?ang=1&source=S');
  });
});
