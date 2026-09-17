import { consumeFreshAsk, markFreshAsk } from '../khalis-ai-fresh-ask';

describe('khalis-ai-fresh-ask', () => {
  beforeEach(() => window.sessionStorage.clear());

  it('is not fresh when nothing was marked', () => {
    expect(consumeFreshAsk('What is peace?')).toBe(false);
  });

  it('is fresh once for the question marked, then spent', () => {
    markFreshAsk('What is peace?');
    expect(consumeFreshAsk('What is peace?')).toBe(true);
    expect(consumeFreshAsk('What is peace?')).toBe(false);
  });

  // A mark for another question must not fire later for a question it was
  // never made for — consuming it either way keeps the slot clean.
  it('is spent by a different question without counting as fresh', () => {
    markFreshAsk('What is peace?');
    expect(consumeFreshAsk('What is naam?')).toBe(false);
    expect(consumeFreshAsk('What is peace?')).toBe(false);
  });

  it('is the latest mark that counts', () => {
    markFreshAsk('What is peace?');
    markFreshAsk('What is naam?');
    expect(consumeFreshAsk('What is peace?')).toBe(false);
  });

  it('degrades to "not fresh" when storage is unavailable', () => {
    const spy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(() => markFreshAsk('What is peace?')).not.toThrow();
    expect(consumeFreshAsk('What is peace?')).toBe(false);
    spy.mockRestore();
  });
});
