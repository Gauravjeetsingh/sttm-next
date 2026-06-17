'use client';

import React from 'react';
import { Dialog, Icon, PrimaryButton } from '@sikhi-ui/core';

interface ConfirmDeleteDialogProps {
  isOpen: boolean;
  /** Name of the Pothi being deleted, shown in the confirmation copy. */
  name?: string;
  onClose: () => void;
  onConfirm: () => void;
}

/** Destructive confirm dialog for deleting a Pothi. */
export const ConfirmDeleteDialog: React.FC<ConfirmDeleteDialogProps> = ({
  isOpen,
  name,
  onClose,
  onConfirm,
}) => (
  <Dialog
    isOpen={isOpen}
    onClose={onClose}
    variant="glass"
    className="favourite-modal"
    headerLeft={<h3>Delete Pothi</h3>}
    headerRight={
      <PrimaryButton
        variant="plain"
        mode="icon"
        size="sm"
        aria-label="Close"
        onClick={onClose}
      >
        <Icon name="x" size={20} />
      </PrimaryButton>
    }
  >
    <div className="favourite-modal__form">
      <p className="favourite-modal__preview">
        Delete &quot;{name}&quot;? This can&apos;t be undone.
      </p>
      <div className="favourite-modal__actions">
        <PrimaryButton
          variant="outline"
          size="base"
          type="button"
          onClick={onClose}
        >
          Cancel
        </PrimaryButton>
        <PrimaryButton
          variant="destructive"
          size="base"
          type="button"
          onClick={onConfirm}
        >
          <Icon name="x" size={18} />
          <span>Delete</span>
        </PrimaryButton>
      </div>
    </div>
  </Dialog>
);
