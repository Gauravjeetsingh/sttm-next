import type { NoteAuthor, NoteShare, VerseNote, VerseNotesResponse } from '@/types/verse-notes';

/** Longest note a reader can save, in characters. */
export const VERSE_NOTE_MAX_LENGTH = 2000;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Loose shape check for an address to share notes with; the server has the final say. */
export const isValidEmail = (email: string) => EMAIL.test(email.trim());

/**
 * What the app needs from the notes backend. Every call acts for the signed-in
 * reader (the khalis-user-store derives them from the bearer token), so no
 * call takes a user id.
 *
 * The mock in ./mock.ts implements this until the khalis-user-store has the
 * endpoints; see ./index.ts for the switch.
 */
export interface VerseNotesApi {
  /**
   * The notes on these verses: the reader's own, plus notes by people who
   * share their notes on those verses' shabads with the reader.
   */
  fetchNotes(verseIds: number[]): Promise<VerseNotesResponse>;
  /** Create or replace the reader's note on a verse in a shabad (null where the verse has none). */
  saveNote(verseId: number, shabadId: number | null, text: string): Promise<VerseNote>;
  /** Delete the reader's note on a verse. Succeeds if there was none. */
  deleteNote(verseId: number): Promise<void>;
  /** The people the reader shares their notes on this shabad with. */
  fetchShares(shabadId: number): Promise<NoteShare[]>;
  /** Share the reader's notes on this shabad with this email. Returns the shabad's new list. */
  addShare(shabadId: number, email: string): Promise<NoteShare[]>;
  /** Stop sharing this shabad's notes with this email. Returns the shabad's new list. */
  removeShare(shabadId: number, email: string): Promise<NoteShare[]>;
  /** The people who share notes (on any shabad) with the reader. */
  fetchSharers(): Promise<NoteAuthor[]>;
}
