'use client';

import React from 'react';
import { Dialog, Icon, PrimaryButton } from '@sikhi-ui/core';
import type { IconName } from '@sikhi-ui/core';

interface NameInputDialogProps {
  isOpen: boolean;
  /** Dialog heading, e.g. "New Pothi". */
  title: string;
  /** Field label above the input, e.g. "Pothi name". */
  label: string;
  /** Stable id linking the label to the input. */
  inputId: string;
  placeholder?: string;
  maxLength?: number;
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  /** Submit button text, e.g. "Create" or "Save". */
  submitLabel: string;
  /** Submit button icon. */
  submitIcon: IconName;
  /** Disables Cancel/close and shows `busyLabel` on submit while an async
   *  action runs. */
  busy?: boolean;
  /** Submit text while `busy` (defaults to `submitLabel`). */
  busyLabel?: string;
  /** Disable submit when the trimmed value is empty. */
  requireValue?: boolean;
}

/**
 * Reusable single-text-input dialog. Used for the create / rename-folder /
 * rename-item flows and the save-shared-pothi flow. Owns only presentation;
 * the parent keeps the draft value and decides what submit does.
 */
export const NameInputDialog: React.FC<NameInputDialogProps> = ({
  isOpen,
  title,
  label,
  inputId,
  placeholder,
  maxLength,
  value,
  onChange,
  onClose,
  onSubmit,
  submitLabel,
  submitIcon,
  busy = false,
  busyLabel,
  requireValue = false,
}) => {
  // While busy, swallow close requests (backdrop click / Esc) so the dialog
  // can't be dismissed mid-action.
  const handleClose = () => {
    if (!busy) onClose();
  };
  const submitDisabled = busy || (requireValue && value.trim().length === 0);

  return (
    <Dialog
      isOpen={isOpen}
      onClose={handleClose}
      variant="glass"
      className="favourite-modal"
      headerLeft={<h3>{title}</h3>}
      headerRight={
        <PrimaryButton
          variant="plain"
          mode="icon"
          size="sm"
          aria-label="Close"
          onClick={handleClose}
          disabled={busy}
        >
          <Icon name="x" size={20} />
        </PrimaryButton>
      }
    >
      <form onSubmit={onSubmit} className="favourite-modal__form">
        <div className="favourite-modal__field">
          <label className="favourite-modal__label" htmlFor={inputId}>
            {label}
          </label>
          <input
            id={inputId}
            type="text"
            className="favourite-modal__textarea"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            maxLength={maxLength}
            autoFocus
          />
        </div>
        <div className="favourite-modal__actions">
          <PrimaryButton
            variant="outline"
            size="base"
            type="button"
            onClick={handleClose}
            disabled={busy}
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton
            variant="default"
            size="base"
            type="submit"
            disabled={submitDisabled}
          >
            <Icon name={submitIcon} size={18} />
            <span>{busy ? (busyLabel ?? submitLabel) : submitLabel}</span>
          </PrimaryButton>
        </div>
      </form>
    </Dialog>
  );
};
