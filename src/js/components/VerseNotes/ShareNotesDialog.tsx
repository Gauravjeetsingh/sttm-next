import React, { FormEvent, useState } from 'react';
import { CloseButton, Dialog, Icon, PrimaryButton } from '@khalisfoundation/sikhi-ui';

import { useAddNoteShare, useNoteShares, useRemoveNoteShare } from '@/hooks/use-verse-notes';
import { isValidEmail } from '@/util/verse-notes-api';

interface ShareNotesDialogProps {
  isOpen: boolean;
  onClose: () => void;
  /** The shabad whose notes are shared. */
  shabadId: number;
}

const errorText = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

// Who the reader shares their notes on one shabad with. The people added see
// those notes under the shabad's verses (they can hide them in Meanings) and
// can't change them.
export const ShareNotesDialog: React.FC<ShareNotesDialogProps> = ({
  isOpen,
  onClose,
  shabadId,
}) => {
  const { shares, isLoading, isError } = useNoteShares(shabadId, isOpen);
  const addShare = useAddNoteShare();
  const removeShare = useRemoveNoteShare();
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!isValidEmail(value)) {
      setFormError('Enter a valid email address.');
      return;
    }
    setFormError(null);
    addShare.mutate({ shabadId, email: value }, {
      onSuccess: () => setEmail(''),
      onError: (err) => setFormError(errorText(err, 'Couldn’t share your notes. Try again.')),
    });
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      variant="glass"
      className="share-notes-dialog"
      // The library's Dialog sets no role; name it for assistive tech.
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-notes-title"
      headerLeft={<h3 id="share-notes-title">Share your notes on this shabad</h3>}
      headerRight={<CloseButton label="Close" onClick={onClose} />}
    >
      <p className="share-notes-dialog__intro">
        People you add can read your notes on this shabad’s verses when they open it. They
        can’t edit them, and your notes on other shabads stay private.
      </p>

      <form className="share-notes-dialog__form" onSubmit={submit} noValidate>
        <label className="share-notes-dialog__label" htmlFor="share-notes-email">
          Email address
        </label>
        <div className="share-notes-dialog__row">
          <input
            id="share-notes-email"
            type="email"
            className="share-notes-dialog__input"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFormError(null);
            }}
            autoComplete="email"
            autoFocus
          />
          <PrimaryButton variant="default" size="sm" type="submit" disabled={addShare.isLoading}>
            {addShare.isLoading ? 'Sharing…' : 'Share'}
          </PrimaryButton>
        </div>
        {formError && (
          <p className="share-notes-dialog__error" role="alert">
            {formError}
          </p>
        )}
      </form>

      <section className="share-notes-dialog__people" aria-label="Shared with">
        <h4 className="share-notes-dialog__heading">Shared with</h4>
        {isLoading && <p className="share-notes-dialog__empty">Loading…</p>}
        {isError && <p className="share-notes-dialog__error">Couldn’t load who you share with.</p>}
        {!isLoading && !isError && shares.length === 0 && (
          <p className="share-notes-dialog__empty">
            Your notes on this shabad are private. You haven’t shared them yet.
          </p>
        )}
        {shares.length > 0 && (
          <ul className="share-notes-dialog__list">
            {shares.map((share) => (
              <li key={share.email} className="share-notes-dialog__person">
                <Icon name="user" size={16} />
                <span className="share-notes-dialog__email">{share.email}</span>
                <PrimaryButton
                  variant="ghost"
                  size="xs"
                  mode="icon"
                  shape="circle"
                  type="button"
                  aria-label={`Stop sharing with ${share.email}`}
                  title="Stop sharing"
                  disabled={removeShare.isLoading}
                  onClick={() => removeShare.mutate({ shabadId, email: share.email })}
                >
                  <Icon name="x" size={14} />
                </PrimaryButton>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Dialog>
  );
};
