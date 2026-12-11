import { mockVerseNotesApi } from './mock';
import type { VerseNotesApi } from './types';

// The notes backend the app talks to. Until the khalis-user-store has the
// notes endpoints this is the localStorage mock; to attach the backend,
// implement VerseNotesApi with `khalisUserStore` (as folders-api.ts does)
// and export that here instead. Nothing else in the app needs to change.
export const verseNotesApi: VerseNotesApi = mockVerseNotesApi;

// Notes are for signed-in readers. In development (`npm run dev`) they also
// show signed out, so they can be tried while local sign-in isn't set up; the
// mock keeps them in this browser and needs no account. Production and tests
// always require sign-in.
export const VERSE_NOTES_REQUIRE_SIGN_IN = process.env.NODE_ENV !== 'development';

export { VERSE_NOTE_MAX_LENGTH, isValidEmail } from './types';
export type { VerseNotesApi } from './types';
