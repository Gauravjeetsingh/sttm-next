'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Icon, PrimaryButton, Toggle } from '@khalisfoundation/sikhi-ui';

import { useAppSelector } from '@/features/store/hooks';
import { toggleNoteSharer, toggleNotes, toggleOwnNotes } from '@/features/actions';
import { useNoteSharers } from '@/hooks/use-verse-notes';
import { ShareNotesDialog } from './ShareNotesDialog';

// Hands the "show notes" setting to a render function, for a parent that
// reads it only where notes are offered.
export const WithShowNotes: React.FC<{ children: (showNotes: boolean) => React.ReactNode }> = ({
  children,
}) => <>{children(useAppSelector((state) => state.showNotes))}</>;

interface NotesMenuProps {
  /** The shabad whose notes can be shared; null where there's no single shabad. */
  shabadId: number | null;
  className?: string;
}

// The notes button in the shabad's action row. It opens a small popover to
// show or hide verse notes: all of them, and then your own and each sharer's;
// and to share your notes on this shabad.
export const NotesMenu: React.FC<NotesMenuProps> = ({ shabadId, className }) => {
  const dispatch = useDispatch();
  const showNotes = useAppSelector((state) => state.showNotes);
  const showOwnNotes = useAppSelector((state) => state.showOwnNotes);
  const hiddenSharers = useAppSelector((state) => state.hiddenNoteSharers);
  const [isOpen, setOpen] = useState(false);
  const [isShareOpen, setShareOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  // Looked up once the popover first opens.
  const sharers = useNoteSharers(isOpen);

  // Close on a click outside or on Escape, handing focus back to the button
  // for Escape (a click elsewhere has already moved it).
  useEffect(() => {
    if (!isOpen) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const openShare = () => {
    setOpen(false);
    setShareOpen(true);
  };

  return (
    <div ref={rootRef} className={['notes-menu', className].filter(Boolean).join(' ')}>
      <PrimaryButton
        ref={triggerRef}
        className={showNotes ? 'notes-menu__trigger is-on' : 'notes-menu__trigger'}
        variant="outline"
        mode="icon"
        size="sm"
        shape="rounded-md"
        aria-label="Notes"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => setOpen((open) => !open)}
      >
        <Icon name="edit" className="sui-icon--sm" />
      </PrimaryButton>

      {isOpen && (
        <div id={panelId} className="notes-menu__panel" role="dialog" aria-label="Notes">
          <Toggle
            label="Show notes"
            labelPosition="left"
            size="md"
            wrapperClassName="notes-menu__toggle"
            checked={showNotes}
            onChange={() => dispatch(toggleNotes())}
          />
          {showNotes && (
            <div className="notes-menu__sources" role="group" aria-label="Whose notes">
              <Toggle
                label="Your notes"
                labelPosition="left"
                size="md"
                wrapperClassName="notes-menu__toggle"
                checked={showOwnNotes}
                onChange={() => dispatch(toggleOwnNotes())}
              />
              {sharers.map((sharer) => (
                <Toggle
                  key={sharer.email}
                  label={sharer.name}
                  title={sharer.email}
                  labelPosition="left"
                  size="md"
                  wrapperClassName="notes-menu__toggle"
                  checked={!hiddenSharers.includes(sharer.email)}
                  onChange={() => dispatch(toggleNoteSharer(sharer.email))}
                />
              ))}
            </div>
          )}
          {shabadId != null && (
            <PrimaryButton
              className="notes-menu__share"
              variant="outline"
              size="sm"
              shape="rounded-md"
              aria-label="Share my notes on this shabad"
              onClick={openShare}
            >
              Share
            </PrimaryButton>
          )}
        </div>
      )}

      {/* Mounted only while open, so the page doesn't look up shares it won't show. */}
      {isShareOpen && shabadId != null && (
        <ShareNotesDialog isOpen shabadId={shabadId} onClose={() => setShareOpen(false)} />
      )}
    </div>
  );
};
