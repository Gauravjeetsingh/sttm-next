// Stand-in for the verse-notes endpoints until the khalis-user-store has them.
// The reader's notes and shares are kept in this browser's localStorage, so
// they survive a reload but not a change of device. Two made-up readers
// "share" notes with everyone, on a fixed subset of verses, so the shared
// notes and the Meanings setting have something to show.

import type { NoteAuthor, NoteShare, VerseNote } from '@/types/verse-notes';
import { VERSE_NOTE_MAX_LENGTH, isValidEmail, type VerseNotesApi } from './types';

// v2: shares are per shabad.
export const MOCK_STORAGE_KEY = 'sttm:mock-verse-notes:v2';

// The real backend knows the reader from their token; the mock just labels
// their notes. The UI shows the reader's own notes as "Your note" anyway.
const MOCK_SELF: NoteAuthor = { email: 'me@example.com', name: 'You' };

export const MOCK_SHARERS: NoteAuthor[] = [
  { email: 'harpreet.kaur@example.com', name: 'Harpreet Kaur' },
  { email: 'jaspal.singh@example.com', name: 'Jaspal Singh' },
];

const MOCK_SHARED_TEXTS = [
  'Gurbani reminds us that humility is the foundation; I come back to this line often.',
  'Our Gurdwara’s Giani ji explained this pankti at Sunday katha. The key word here is ਹੁਕਮ.',
  'Reflection: this line is about living in Naam while still doing our daily work.',
];

// Which mock reader (if any) has a note on a verse. Keyed on the verse id so
// the same verses carry the same notes on every visit.
const mockSharedNoteFor = (verseId: number): VerseNote | null => {
  if (verseId % 5 !== 0) return null;
  const author = MOCK_SHARERS[(verseId / 5) % MOCK_SHARERS.length];
  const at = '2026-11-02T10:00:00.000Z';
  return {
    id: `mock-shared-${verseId}`,
    verseId,
    shabadId: null,
    text: MOCK_SHARED_TEXTS[verseId % MOCK_SHARED_TEXTS.length],
    author,
    createdAt: at,
    updatedAt: at,
  };
};

interface MockStore {
  notes: VerseNote[];
  shares: NoteShare[];
}

const read = (): MockStore => {
  try {
    const raw = window.localStorage.getItem(MOCK_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<MockStore>) : {};
    return { notes: parsed.notes ?? [], shares: parsed.shares ?? [] };
  } catch {
    return { notes: [], shares: [] };
  }
};

const write = (store: MockStore) =>
  window.localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(store));

// A short delay, so loading and saving states show as they will with a real
// network. None under test.
const latency = () =>
  new Promise<void>((resolve) =>
    setTimeout(resolve, process.env.NODE_ENV === 'test' ? 0 : 250),
  );

export const mockVerseNotesApi: VerseNotesApi = {
  async fetchNotes(verseIds) {
    await latency();
    const wanted = new Set(verseIds);
    return {
      mine: read().notes.filter((n) => wanted.has(n.verseId)),
      shared: verseIds
        .map(mockSharedNoteFor)
        .filter((n): n is VerseNote => n !== null),
    };
  },

  async saveNote(verseId, shabadId, text) {
    await latency();
    const trimmed = text.trim();
    if (!trimmed) throw new Error('A note can’t be empty.');
    if (trimmed.length > VERSE_NOTE_MAX_LENGTH) {
      throw new Error(`A note can be at most ${VERSE_NOTE_MAX_LENGTH} characters.`);
    }
    const store = read();
    const now = new Date().toISOString();
    const existing = store.notes.find((n) => n.verseId === verseId);
    const note: VerseNote = existing
      ? { ...existing, shabadId, text: trimmed, updatedAt: now }
      : {
          id: `note-${verseId}-${Date.now()}`,
          verseId,
          shabadId,
          text: trimmed,
          author: MOCK_SELF,
          createdAt: now,
          updatedAt: now,
        };
    write({
      ...store,
      notes: [...store.notes.filter((n) => n.verseId !== verseId), note],
    });
    return note;
  },

  async deleteNote(verseId) {
    await latency();
    const store = read();
    write({ ...store, notes: store.notes.filter((n) => n.verseId !== verseId) });
  },

  async fetchShares(shabadId) {
    await latency();
    return read().shares.filter((s) => s.shabadId === shabadId);
  },

  async addShare(shabadId, email) {
    await latency();
    const normalized = email.trim().toLowerCase();
    if (!isValidEmail(normalized)) throw new Error('Enter a valid email address.');
    const store = read();
    const forShabad = () => store.shares.filter((s) => s.shabadId === shabadId);
    if (forShabad().some((s) => s.email === normalized)) return forShabad();
    store.shares = [
      ...store.shares,
      { shabadId, email: normalized, sharedAt: new Date().toISOString() },
    ];
    write(store);
    return forShabad();
  },

  async removeShare(shabadId, email) {
    await latency();
    const store = read();
    const normalized = email.trim().toLowerCase();
    store.shares = store.shares.filter(
      (s) => !(s.shabadId === shabadId && s.email === normalized),
    );
    write(store);
    return store.shares.filter((s) => s.shabadId === shabadId);
  },

  async fetchSharers() {
    await latency();
    return MOCK_SHARERS;
  },
};
