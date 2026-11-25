import { viewerData } from '../viewer-data';

describe('viewerData', () => {
  it('shows what the desktop presents as sent', () => {
    const message = { host: 'sttm-desktop', type: 'shabad', id: 2621, highlight: 29638 };
    expect(viewerData({}, message)).toBe(message);
  });

  it("reads a controller's line change, which has no id", () => {
    const message = {
      host: 'sttm-web',
      type: 'shabad',
      pin: 1234,
      shabadId: 2621,
      verseId: 29640,
      lineCount: 5,
    };
    expect(viewerData({}, message)).toEqual({ type: 'shabad', id: 2621, highlight: 29640 });
  });

  it("reads a controller's bani and ceremony requests", () => {
    expect(viewerData({}, { host: 'sttm-web', type: 'bani', baniId: 2 })).toEqual({
      type: 'bani',
      id: 2,
      highlight: undefined,
    });
    expect(
      viewerData({}, { host: 'sttm-web', type: 'ceremony', ceremonyId: 1, verseId: 30 }),
    ).toEqual({ type: 'ceremony', id: 1, highlight: 30 });
  });

  it('keeps the bani length when a controller moves within the bani on screen', () => {
    const shown = { host: 'sttm-desktop', type: 'bani', id: 21, highlight: 5, baniLength: 'short' };
    const next = viewerData(shown, { host: 'sttm-web', type: 'bani', baniId: 21, verseId: 6 });
    expect(next).toMatchObject({ type: 'bani', id: 21, highlight: 6, baniLength: 'short' });
  });

  it('drops the bani length when a controller opens something else', () => {
    const shown = { type: 'bani', id: 21, highlight: 5, baniLength: 'short' };
    expect(viewerData(shown, { host: 'sttm-web', type: 'bani', baniId: 2 })).toEqual({
      type: 'bani',
      id: 2,
      highlight: undefined,
    });
  });

  it.each([
    ['a PIN check', { host: 'sttm-web', type: 'request-control', pin: '1234' }],
    ['the answer to a PIN check', { host: 'sttm-desktop', type: 'response-control', success: true }],
    ['settings', { host: 'sttm-desktop', type: 'settings', settings: {} }],
    ['a text slide', { host: 'sttm-web', type: 'text', text: 'vwihgurU' }],
    ['a controller message that names nothing', { host: 'sttm-web', type: 'shabad', pin: 1234 }],
    ['a desktop message without an id', { host: 'sttm-desktop', type: 'shabad' }],
    ['an empty message', {}],
  ])('changes nothing for %s', (_name, message) => {
    expect(viewerData({ type: 'shabad', id: 1 }, message)).toBeNull();
  });
});
