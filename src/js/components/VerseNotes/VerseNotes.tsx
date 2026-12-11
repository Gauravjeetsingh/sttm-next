import React from 'react';
import { Icon } from '@khalisfoundation/sikhi-ui';

import type { VerseNote } from '@/types/verse-notes';
import { VerseNoteCard } from './VerseNoteCard';
import { VerseNoteEditor } from './VerseNoteEditor';

export interface VerseNotesProps {
  verseId: number;
  myNote?: VerseNote;
  sharedNotes: VerseNote[];
  /** Show the add-note button (it appears while the verse is hovered). */
  canAdd: boolean;
  isEditing: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  saveError: string | null;
  onStartEdit: (verseId: number) => void;
  onCancelEdit: () => void;
  onSave: (verseId: number, text: string) => void;
  onDelete: (verseId: number) => void;
}

// Keeps clicks on the notes from reaching the verse (whose click can open
// the line in the controller or start a deep dive).
const stop = (e: React.SyntheticEvent) => e.stopPropagation();

// Everything under one verse that's about notes: the add-note button, the
// editor, the reader's own note and the notes shared with them.
export const VerseNotes: React.FC<VerseNotesProps> = ({
  verseId,
  myNote,
  sharedNotes,
  canAdd,
  isEditing,
  isSaving,
  isDeleting,
  saveError,
  onStartEdit,
  onCancelEdit,
  onSave,
  onDelete,
}) => {
  const showAdd = canAdd && !myNote && !isEditing;
  const hasContent = isEditing || !!myNote || sharedNotes.length > 0;
  if (!showAdd && !hasContent) return null;

  return (
    <>
      {showAdd && (
        <button
          type="button"
          className="verse-notes__add"
          aria-label="Add a note on this verse"
          title="Add a note"
          onClick={(e) => {
            stop(e);
            onStartEdit(verseId);
          }}
        >
          <Icon name="message" size={18} />
        </button>
      )}
      {hasContent && (
        <div className="verse-notes" onClick={stop}>
          {isEditing ? (
            <VerseNoteEditor
              verseId={verseId}
              initialText={myNote?.text}
              isSaving={isSaving}
              error={saveError}
              onSave={(text) => onSave(verseId, text)}
              onCancel={onCancelEdit}
            />
          ) : (
            myNote && (
              <VerseNoteCard
                note={myNote}
                isMine
                isDeleting={isDeleting}
                onEdit={() => onStartEdit(verseId)}
                onDelete={() => onDelete(verseId)}
              />
            )
          )}
          {sharedNotes.map((note) => (
            <VerseNoteCard key={note.id} note={note} isMine={false} />
          ))}
        </div>
      )}
    </>
  );
};
