import React, { useEffect, useState } from 'react';
import { PrimaryButton, Icon, Dialog, CloseButton } from '@khalisfoundation/sikhi-ui';
import { useFolders } from './use-folders';

interface RenameFolderDialogProps {
  folder: { id: string; name: string } | null;
  onClose: () => void;
}

// Rename flow mirrors the MyPothi convention — small dialog asks for the new
// name, dispatches against the SG slice. Open while `folder` is set.
export const RenameFolderDialog: React.FC<RenameFolderDialogProps> = ({ folder, onClose }) => {
  const { renameFolder } = useFolders();
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (folder) setDraft(folder.name);
  }, [folder]);

  const confirmRename = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (folder && trimmed && trimmed !== folder.name) {
      renameFolder(folder.id, trimmed);
    }
    onClose();
  };

  return (
    <Dialog
      isOpen={!!folder}
      onClose={onClose}
      variant="glass"
      className="favourite-modal"
      headerLeft={<h3>Rename Folder</h3>}
      headerRight={<CloseButton label="Close" onClick={onClose} />}
    >
      <form onSubmit={confirmRename} className="favourite-modal__form">
        <div className="favourite-modal__field">
          <label className="favourite-modal__label" htmlFor={`sg-rename-${folder?.id}`}>
            Folder name
          </label>
          <input
            id={`sg-rename-${folder?.id}`}
            type="text"
            className="favourite-modal__textarea"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="e.g. Morning Banis"
            autoFocus
          />
        </div>
        <div className="favourite-modal__actions">
          <PrimaryButton variant="outline" size="base" type="button" onClick={onClose}>
            Cancel
          </PrimaryButton>
          <PrimaryButton variant="default" size="base" type="submit" disabled={!draft.trim()}>
            <Icon name="check" size={18} />
            <span>Save</span>
          </PrimaryButton>
        </div>
      </form>
    </Dialog>
  );
};
