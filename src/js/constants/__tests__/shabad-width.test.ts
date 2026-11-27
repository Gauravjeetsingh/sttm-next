import { DEFAULT_SHABAD_WIDTH, toShabadWidth } from '../shabad-width';

describe('toShabadWidth', () => {
  it('defaults to compact, the original column width', () => {
    expect(DEFAULT_SHABAD_WIDTH).toBe('compact');
  });

  it.each(['compact', 'wide', 'full'])('keeps the known width %s', (width) => {
    expect(toShabadWidth(width)).toBe(width);
  });

  it.each([null, undefined, '', 'huge', 1])('reads %p as compact', (value) => {
    expect(toShabadWidth(value)).toBe('compact');
  });
});
