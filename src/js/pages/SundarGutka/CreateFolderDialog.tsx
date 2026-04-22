import React, { useState } from 'react';
import { Dialog, PrimaryButton, PrimaryInput, Icon } from '@sikhi-ui/core';
import { useFolders } from './use-folders';

interface CreateFolderDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateFolderDialog: React.FC<CreateFolderDialogProps> = ({ isOpen, onClose }) => {
  const { createFolder } = useFolders();
  const [newName, setNewName] = useState('');

  const handleCreate = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    createFolder(trimmed);
    setNewName('');
    onClose();
  };

  const handleClose = () => {
    setNewName('');
    onClose();
  };

  return (
    <Dialog
      className="sg-folder-dialog"
      isOpen={isOpen}
      onClose={handleClose}
      variant="dashed"
      headerLeft={<span className="sg-folder-create__title">Add Folder</span>}
      headerRight={
        <PrimaryButton variant="plain" mode="icon" size="sm" onClick={handleClose}>
          <Icon name="x-circle-solid" className="sui-icon--base" fill="var(--sui-semantic-accent-default)" />
        </PrimaryButton>
      }
    >
      <div className="sg-folder-create">
        <PrimaryInput
          placeholder="Folder name..."
          shape="rounded-lg"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          autoFocus
        />
        <PrimaryButton className="sg-folder-create__btn" shape="circle" size="sm" onClick={handleCreate} disabled={!newName.trim()}>
          Add Folder
        </PrimaryButton>
      </div>
    </Dialog>
  );
};
