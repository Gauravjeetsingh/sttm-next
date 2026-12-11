// Personal notes a signed-in reader writes on a verse, and who they share
// them with. A reader has at most one note per verse, and shares their notes
// one shabad at a time.

export interface NoteAuthor {
  email: string;
  name: string;
}

export interface VerseNote {
  id: string;
  verseId: number;
  /** The shabad the verse is in, which decides who the note is shared with. Null where there's none (e.g. a Sundar Gutka bani's verses). */
  shabadId: number | null;
  text: string;
  author: NoteAuthor;
  createdAt: string;
  updatedAt: string;
}

/** The notes on a set of verses: the reader's own, and those others shared with them. */
export interface VerseNotesResponse {
  mine: VerseNote[];
  shared: VerseNote[];
}

/** Someone the reader shares their notes on one shabad with. */
export interface NoteShare {
  shabadId: number;
  email: string;
  sharedAt: string;
}
