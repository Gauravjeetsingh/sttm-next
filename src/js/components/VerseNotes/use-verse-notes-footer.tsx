import React, { useCallback, useMemo, useState } from 'react';
import type { GurbaniVerse } from '@khalisfoundation/sikhi-ui';

import { useAppSelector } from '@/features/store/hooks';
import { useDeleteVerseNote, useSaveVerseNote, useVerseNotes } from '@/hooks/use-verse-notes';
import { clickEvent, ACTIONS } from '@/util/analytics';
import { showToast } from '@/util';
import { VerseNotes } from './VerseNotes';

interface UseVerseNotesFooterOptions {
  verses: { verseId: number; shabadId?: unknown }[];
  /** Signed in, and on a view that shows notes. */
  enabled: boolean;
  /** Whether new notes can be started from here (not in paragraph mode, where lines run together). */
  allowAdd: boolean;
}

interface UseVerseNotesFooterResult {
  /** For GurbaniVerseList; undefined while notes are off. */
  renderVerseFooter?: (verse: GurbaniVerse) => React.ReactNode;
}

// A verse's shabad, if it's in one (Sundar Gutka bani verses carry none).
const shabadIdOf = (verse?: { shabadId?: unknown }): number | null => {
  const id = Number(verse?.shabadId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const errorText = (error: unknown) =>
  error instanceof Error && error.message ? error.message : 'Couldn’t save your note. Try again.';

// Personal verse notes for one Baani: loads the notes on its verses and
// renders them (with the add/edit controls) under each verse through
// GurbaniVerseList's footer slot.
export function useVerseNotesFooter({
  verses,
  enabled,
  allowAdd,
}: UseVerseNotesFooterOptions): UseVerseNotesFooterResult {
  // Set from the notes popover: the reader's own notes, and the people whose
  // shared notes they've turned off.
  const showOwnNotes = useAppSelector((state) => state.showOwnNotes);
  const hiddenSharers = useAppSelector((state) => state.hiddenNoteSharers);
  const verseIds = useMemo(() => verses.map((v) => v.verseId), [verses]);
  const shabadIds = useMemo(
    () => new Map(verses.map((v) => [v.verseId, shabadIdOf(v)])),
    [verses],
  );
  const notes = useVerseNotes(verseIds, enabled);
  const saveNote = useSaveVerseNote();
  const deleteNote = useDeleteVerseNote();

  const [editingVerseId, setEditingVerseId] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const startEdit = useCallback((verseId: number) => {
    clickEvent({ action: ACTIONS.VERSE_NOTE_EDITOR_OPENED, label: `verse:${verseId}` });
    setSaveError(null);
    setEditingVerseId(verseId);
  }, []);

  const cancelEdit = useCallback(() => {
    setSaveError(null);
    setEditingVerseId(null);
  }, []);

  const { mutate: save, isLoading: isSaving } = saveNote;
  const onSave = useCallback(
    (verseId: number, text: string) => {
      setSaveError(null);
      save(
        { verseId, shabadId: shabadIds.get(verseId) ?? null, text },
        {
          onSuccess: () => setEditingVerseId(null),
          onError: (err) => setSaveError(errorText(err)),
        },
      );
    },
    [save, shabadIds],
  );

  const { mutate: remove, isLoading: isDeleting } = deleteNote;
  const onDelete = useCallback(
    (verseId: number) =>
      remove(verseId, {
        onError: () => showToast('Couldn’t delete your note. Try again.'),
      }),
    [remove],
  );

  const renderVerseFooter = useCallback(
    (verse: GurbaniVerse) => {
      const { verseId } = verse;
      return (
        <VerseNotes
          verseId={verseId}
          myNote={showOwnNotes ? notes.mine.get(verseId) : undefined}
          sharedNotes={(notes.shared.get(verseId) ?? []).filter(
            (note) => !hiddenSharers.includes(note.author.email),
          )}
          canAdd={allowAdd && showOwnNotes}
          isEditing={showOwnNotes && editingVerseId === verseId}
          isSaving={isSaving}
          isDeleting={isDeleting}
          saveError={editingVerseId === verseId ? saveError : null}
          onStartEdit={startEdit}
          onCancelEdit={cancelEdit}
          onSave={onSave}
          onDelete={onDelete}
        />
      );
    },
    [
      notes,
      showOwnNotes,
      hiddenSharers,
      allowAdd,
      editingVerseId,
      isSaving,
      isDeleting,
      saveError,
      startEdit,
      cancelEdit,
      onSave,
      onDelete,
    ],
  );

  return { renderVerseFooter: enabled ? renderVerseFooter : undefined };
}
