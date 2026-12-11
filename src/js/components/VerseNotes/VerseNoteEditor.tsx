import React, { useState } from 'react';
import { PrimaryButton } from '@khalisfoundation/sikhi-ui';

import { VERSE_NOTE_MAX_LENGTH } from '@/util/verse-notes-api';

interface VerseNoteEditorProps {
  verseId: number;
  initialText?: string;
  isSaving: boolean;
  error?: string | null;
  onSave: (text: string) => void;
  onCancel: () => void;
}

// Where the reader writes or changes their note on a verse. Ctrl/⌘+Enter
// saves and Escape cancels.
export const VerseNoteEditor: React.FC<VerseNoteEditorProps> = ({
  verseId,
  initialText = '',
  isSaving,
  error,
  onSave,
  onCancel,
}) => {
  const [text, setText] = useState(initialText);
  const trimmed = text.trim();
  const canSave = !!trimmed && trimmed.length <= VERSE_NOTE_MAX_LENGTH && !isSaving;
  const fieldId = `verse-note-${verseId}`;

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (canSave) onSave(trimmed);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Keep these keys to the editor: Escape also closes panels app-wide.
    if (e.key === 'Escape') {
      e.stopPropagation();
      onCancel();
    } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <form className="verse-notes__editor" onSubmit={submit}>
      <label className="verse-notes__label" htmlFor={fieldId}>
        {initialText ? 'Edit your note' : 'Your note'}
      </label>
      <textarea
        id={fieldId}
        className="verse-notes__textarea"
        rows={3}
        value={text}
        maxLength={VERSE_NOTE_MAX_LENGTH}
        placeholder="Write your reflection on this verse…"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        autoFocus
      />
      {error && (
        <p className="verse-notes__error" role="alert">
          {error}
        </p>
      )}
      <div className="verse-notes__editor-actions">
        <span className="verse-notes__count" aria-live="polite">
          {text.length}/{VERSE_NOTE_MAX_LENGTH}
        </span>
        <PrimaryButton variant="outline" size="sm" type="button" onClick={onCancel}>
          Cancel
        </PrimaryButton>
        <PrimaryButton variant="default" size="sm" type="submit" disabled={!canSave}>
          {isSaving ? 'Saving…' : 'Save'}
        </PrimaryButton>
      </div>
    </form>
  );
};
