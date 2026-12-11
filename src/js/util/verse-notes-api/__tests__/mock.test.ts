import { MOCK_SHARERS, MOCK_STORAGE_KEY, mockVerseNotesApi as api } from '../mock';
import { VERSE_NOTE_MAX_LENGTH, isValidEmail } from '../types';

// The mock stands in for the backend, so it should keep the rules the backend
// will: one note per reader per verse, no empty or over-long notes, shares
// kept per shabad and keyed by a normalised email.
describe('mockVerseNotesApi', () => {
  beforeEach(() => window.localStorage.clear());

  it('returns only the reader’s notes on the verses asked for', async () => {
    await api.saveNote(1, 7, 'on one');
    await api.saveNote(2, 7, 'on two');
    const { mine } = await api.fetchNotes([2, 3]);
    expect(mine.map((n) => [n.verseId, n.text])).toEqual([[2, 'on two']]);
  });

  it('keeps one note per verse, replacing the text on save', async () => {
    const first = await api.saveNote(1, 7, 'first');
    const second = await api.saveNote(1, 7, '  second  ');
    expect(second.id).toBe(first.id);
    expect(second.text).toBe('second');
    expect(second.shabadId).toBe(7);
    expect((await api.fetchNotes([1])).mine).toHaveLength(1);
  });

  it('refuses empty and over-long notes', async () => {
    await expect(api.saveNote(1, 7, '   ')).rejects.toThrow('can’t be empty');
    await expect(api.saveNote(1, 7, 'x'.repeat(VERSE_NOTE_MAX_LENGTH + 1))).rejects.toThrow(
      `at most ${VERSE_NOTE_MAX_LENGTH}`,
    );
    expect(window.localStorage.getItem(MOCK_STORAGE_KEY)).toBeNull();
  });

  it('deletes a note, and deleting a missing one succeeds', async () => {
    await api.saveNote(1, 7, 'gone soon');
    await api.deleteNote(1);
    await api.deleteNote(99);
    expect((await api.fetchNotes([1])).mine).toEqual([]);
  });

  it('shares a shabad with a normalised email once, and stops sharing', async () => {
    await api.addShare(7, ' Simran@Example.com ');
    const shares = await api.addShare(7, 'simran@example.com');
    expect(shares.map((s) => [s.shabadId, s.email])).toEqual([[7, 'simran@example.com']]);
    expect(await api.removeShare(7, 'SIMRAN@example.com')).toEqual([]);
  });

  it('keeps each shabad’s shares apart', async () => {
    await api.addShare(7, 'simran@example.com');
    await api.addShare(8, 'jaspreet@example.com');
    expect((await api.fetchShares(7)).map((s) => s.email)).toEqual(['simran@example.com']);
    await api.removeShare(8, 'simran@example.com');
    expect((await api.fetchShares(7)).map((s) => s.email)).toEqual(['simran@example.com']);
  });

  it('refuses to share with something that isn’t an email', async () => {
    await expect(api.addShare(7, 'simran')).rejects.toThrow('valid email');
    expect(await api.fetchShares(7)).toEqual([]);
  });

  it('has made-up readers share notes on every fifth verse', async () => {
    const { shared } = await api.fetchNotes([4, 5, 6, 10]);
    expect(shared.map((n) => [n.verseId, n.author.name])).toEqual([
      [5, MOCK_SHARERS[1].name],
      [10, MOCK_SHARERS[0].name],
    ]);
    expect(await api.fetchSharers()).toEqual(MOCK_SHARERS);
  });
});

describe('isValidEmail', () => {
  it.each([
    ['name@example.com', true],
    ['  name@example.co.uk ', true],
    ['name@example', false],
    ['name example@x.com', false],
    ['', false],
  ])('%p → %p', (email, valid) => expect(isValidEmail(email)).toBe(valid));
});
