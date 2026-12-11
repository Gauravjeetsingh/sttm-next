import React, { useState } from 'react';
import { Icon, PrimaryButton } from '@khalisfoundation/sikhi-ui';

import type { VerseNote } from '@/types/verse-notes';

interface VerseNoteCardProps {
  note: VerseNote;
  /** The reader's own note: editable and deletable. */
  isMine: boolean;
  isDeleting?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

const IconAction: React.FC<{ label: string; icon: 'edit' | 'x'; onClick: () => void }> = ({
  label,
  icon,
  onClick,
}) => (
  <PrimaryButton
    variant="ghost"
    mode="icon"
    size="xs"
    shape="circle"
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
  >
    <Icon name={icon} size={14} />
  </PrimaryButton>
);

// One note under a verse: the reader's own, or one shared with them, which
// is labelled with who wrote it.
export const VerseNoteCard: React.FC<VerseNoteCardProps> = ({
  note,
  isMine,
  isDeleting = false,
  onEdit,
  onDelete,
}) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <article
      className={['verse-note', isMine ? 'verse-note--mine' : 'verse-note--shared'].join(' ')}
      aria-label={isMine ? 'Your note' : `Note shared by ${note.author.name}`}
    >
      <header className="verse-note__header">
        <span className="verse-note__author">
          <Icon name={isMine ? 'message' : 'user'} size={14} />
          {isMine ? 'Your note' : `Shared by ${note.author.name}`}
        </span>
        {isMine && !confirmingDelete && (
          <span className="verse-note__actions">
            {onEdit && <IconAction label="Edit note" icon="edit" onClick={onEdit} />}
            {onDelete && (
              <IconAction label="Delete note" icon="x" onClick={() => setConfirmingDelete(true)} />
            )}
          </span>
        )}
      </header>
      <p className="verse-note__text">{note.text}</p>
      {confirmingDelete && (
        <div className="verse-note__confirm" role="group" aria-label="Confirm delete">
          <span>Delete this note?</span>
          <PrimaryButton
            variant="outline"
            size="sm"
            type="button"
            onClick={() => setConfirmingDelete(false)}
          >
            Keep
          </PrimaryButton>
          <PrimaryButton
            variant="default"
            size="sm"
            type="button"
            disabled={isDeleting}
            onClick={() => onDelete?.()}
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </PrimaryButton>
        </div>
      )}
    </article>
  );
};
