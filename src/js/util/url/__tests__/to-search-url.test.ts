import { toSearchURL } from '../to-search-url';

describe('toSearchURL', () => {
  it('normalizes a Unicode query to the ASCII (Gurbani font) encoding', () => {
    expect(toSearchURL({ query: 'ਮਨ ਮੇਰੇ' })).toContain('q=mn%20myry');
  });

  it('normalizes a mixed Unicode/ASCII query', () => {
    expect(toSearchURL({ query: 'ਮਨm' })).toContain('q=mnm');
  });

  it('leaves an ASCII or English query unchanged', () => {
    expect(toSearchURL({ query: 'mn myry' })).toContain('q=mn%20myry');
    expect(toSearchURL({ query: 'hello world' })).toContain('q=hello%20world');
  });
});
