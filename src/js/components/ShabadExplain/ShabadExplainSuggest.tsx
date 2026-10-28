'use client';

import React, { useState } from 'react';
import { PrimaryButton } from '@khalisfoundation/sikhi-ui';

import { clickEvent, ACTIONS } from '@/util/analytics';
import { submitExplainSuggestion, type ShabadExplanation } from '@/util/explain-api';
import { ShabadExplainEditor } from './ShabadExplainEditor';

interface ShabadExplainSuggestProps {
  shabadId: number;
  explanation: ShabadExplanation;
  /** Leave without sending. */
  onCancel: () => void;
  /** The suggestion was accepted by the backend. */
  onSubmitted: () => void;
}

/**
 * "Suggest improvements" on the /explain/<shabadId> page: the explanation,
 * editable, on the left; on the right, why it should change and on what
 * authority, and the button that sends it. Side by side on a wide screen,
 * stacked (content first) on a narrow one.
 *
 * Only the note is required — a reader may point out a problem without
 * rewriting the text themselves.
 */
export const ShabadExplainSuggest: React.FC<ShabadExplainSuggestProps> = ({
  shabadId,
  explanation,
  onCancel,
  onSubmitted,
}) => {
  const [draft, setDraft] = useState(explanation);
  const [note, setNote] = useState('');
  const [source, setSource] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // By content, so an edit typed and then undone doesn't count.
  const edited = draft !== explanation && JSON.stringify(draft) !== JSON.stringify(explanation);
  const dirty = edited || note.trim() !== '' || source.trim() !== '';

  const cancel = () => {
    if (dirty && !window.confirm('Discard your suggestion?')) return;
    onCancel();
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending || !note.trim()) return;
    setError(null);
    setSending(true);
    try {
      await submitExplainSuggestion(shabadId, {
        original: explanation,
        suggested: draft,
        note,
        source,
      });
      clickEvent({
        action: ACTIONS.EXPLAIN_SUGGESTION_SUBMITTED,
        label: `shabad:${shabadId}${edited ? ':edited' : ''}`,
      });
      onSubmitted();
    } catch (err) {
      setError(
        `Your suggestion couldn't be sent. Try again.${
          err instanceof Error && err.message ? ` (${err.message})` : ''
        }`,
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="explain-suggest">
      <div className="explain-suggest__content">
        <p className="explain-suggest__hint">
          Edit the explanation below where it should read differently. The Gurbani lines stay
          as they are.
        </p>
        <ShabadExplainEditor original={explanation} explanation={draft} onChange={setDraft} />
      </div>

      <form className="explain-suggest__form" onSubmit={submit} aria-label="Your suggestion">
        <h2 className="explain-suggest__form-title">Your suggestion</h2>

        <label className="explain-suggest__label" htmlFor="explain-suggest-note">
          What should change, and why?
        </label>
        <textarea
          id="explain-suggest-note"
          className="explain-suggest__input explain-suggest__input--note"
          rows={6}
          required
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />

        <label className="explain-suggest__label" htmlFor="explain-suggest-source">
          Reference source <span className="explain-suggest__optional">(optional)</span>
        </label>
        <input
          id="explain-suggest-source"
          className="explain-suggest__input"
          type="text"
          placeholder="A teeka, book or link"
          value={source}
          onChange={(event) => setSource(event.target.value)}
        />

        {error && (
          <p className="explain-suggest__error" role="alert">
            {error}
          </p>
        )}

        <div className="explain-suggest__actions">
          <PrimaryButton
            type="submit"
            size="sm"
            shape="circle"
            disabled={sending || !note.trim()}
          >
            {sending ? 'Submitting…' : 'Submit'}
          </PrimaryButton>
          <PrimaryButton
            type="button"
            variant="ghost"
            size="sm"
            shape="circle"
            disabled={sending}
            onClick={cancel}
          >
            Cancel
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
};

export default ShabadExplainSuggest;
