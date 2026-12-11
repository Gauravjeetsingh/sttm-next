import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from 'react-query';

import { LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN } from '@/constants';
import { clickEvent, ACTIONS } from '@/util/analytics';
import { verseNotesApi, VERSE_NOTES_REQUIRE_SIGN_IN } from '@/util/verse-notes-api';
import type { NoteShare, VerseNote, VerseNotesResponse } from '@/types/verse-notes';

// The session token is part of every key, so signing out or in as someone
// else never shows the previous reader's notes from the cache.
const getToken = () =>
  typeof window === 'undefined'
    ? null
    : window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN);

// Whether there's a reader to fetch notes for (see VERSE_NOTES_REQUIRE_SIGN_IN).
const canFetch = (token: string | null) => !!token || !VERSE_NOTES_REQUIRE_SIGN_IN;

const NOTES_KEY = 'verse-notes';
const SHARES_KEY = 'verse-note-shares';
const SHARERS_KEY = 'verse-note-sharers';

const EMPTY: VerseNotesResponse = { mine: [], shared: [] };

export interface VerseNotesByVerse {
  /** The reader's own note on each verse that has one. */
  mine: Map<number, VerseNote>;
  /** Notes others shared with the reader, per verse. */
  shared: Map<number, VerseNote[]>;
  isLoading: boolean;
}

/** The notes on these verses, for a signed-in reader. Nothing is fetched while `enabled` is false. */
export function useVerseNotes(verseIds: number[], enabled: boolean): VerseNotesByVerse {
  const token = getToken();
  const idsKey = useMemo(() => [...verseIds].sort((a, b) => a - b).join(','), [verseIds]);
  const { data, isLoading } = useQuery({
    queryKey: [NOTES_KEY, token, idsKey],
    queryFn: () => verseNotesApi.fetchNotes(verseIds),
    enabled: enabled && canFetch(token) && verseIds.length > 0,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  return useMemo(() => {
    const { mine, shared } = data ?? EMPTY;
    const sharedByVerse = new Map<number, VerseNote[]>();
    shared.forEach((note) => {
      sharedByVerse.set(note.verseId, [...(sharedByVerse.get(note.verseId) ?? []), note]);
    });
    return {
      mine: new Map(mine.map((note) => [note.verseId, note])),
      shared: sharedByVerse,
      isLoading: enabled && isLoading,
    };
  }, [data, enabled, isLoading]);
}

// Puts the reader's latest note for a verse (or none) into every cached
// notes query, so the verse updates at once without refetching the shabad.
const updateCachedNote = (
  queryClient: ReturnType<typeof useQueryClient>,
  verseId: number,
  note: VerseNote | null,
) => {
  queryClient.setQueriesData<VerseNotesResponse | undefined>([NOTES_KEY], (old) => {
    if (!old) return old;
    const others = old.mine.filter((n) => n.verseId !== verseId);
    return { ...old, mine: note ? [...others, note] : others };
  });
};

export function useSaveVerseNote() {
  const queryClient = useQueryClient();
  return useMutation(
    ({ verseId, shabadId, text }: { verseId: number; shabadId: number | null; text: string }) =>
      verseNotesApi.saveNote(verseId, shabadId, text),
    {
      onSuccess: (note) => {
        clickEvent({ action: ACTIONS.VERSE_NOTE_SAVED, label: `verse:${note.verseId}` });
        updateCachedNote(queryClient, note.verseId, note);
      },
    },
  );
}

export function useDeleteVerseNote() {
  const queryClient = useQueryClient();
  return useMutation((verseId: number) => verseNotesApi.deleteNote(verseId), {
    onSuccess: (_, verseId) => {
      clickEvent({ action: ACTIONS.VERSE_NOTE_DELETED, label: `verse:${verseId}` });
      updateCachedNote(queryClient, verseId, null);
    },
  });
}

/** The people the reader shares their notes on this shabad with. */
export function useNoteShares(shabadId: number, enabled: boolean) {
  const token = getToken();
  const { data, isLoading, isError } = useQuery({
    queryKey: [SHARES_KEY, token, shabadId],
    queryFn: () => verseNotesApi.fetchShares(shabadId),
    enabled: enabled && canFetch(token),
  });
  return { shares: data ?? [], isLoading: enabled && isLoading, isError };
}

interface ShareInput {
  shabadId: number;
  email: string;
}

export function useAddNoteShare() {
  const queryClient = useQueryClient();
  return useMutation(({ shabadId, email }: ShareInput) => verseNotesApi.addShare(shabadId, email), {
    onSuccess: (shares: NoteShare[], { shabadId }) => {
      clickEvent({ action: ACTIONS.VERSE_NOTES_SHARED, label: `shabad:${shabadId}` });
      queryClient.setQueryData([SHARES_KEY, getToken(), shabadId], shares);
    },
  });
}

export function useRemoveNoteShare() {
  const queryClient = useQueryClient();
  return useMutation(
    ({ shabadId, email }: ShareInput) => verseNotesApi.removeShare(shabadId, email),
    {
      onSuccess: (shares: NoteShare[], { shabadId }) => {
        clickEvent({ action: ACTIONS.VERSE_NOTES_UNSHARED, label: `shabad:${shabadId}` });
        queryClient.setQueryData([SHARES_KEY, getToken(), shabadId], shares);
      },
    },
  );
}

/** The people who share their notes with the reader. */
export function useNoteSharers(enabled: boolean) {
  const token = getToken();
  const { data } = useQuery({
    queryKey: [SHARERS_KEY, token],
    queryFn: () => verseNotesApi.fetchSharers(),
    enabled: enabled && canFetch(token),
    staleTime: 5 * 60_000,
  });
  return data ?? [];
}
