import React, { useState } from 'react';
import { Dialog, PrimaryButton, PrimaryInput, Icon } from '@sikhi-ui/core';
import { useFolders } from './use-folders';
import { useSundarGutka } from './use-sundar-gutka';
import { sanitizeBaani } from './utils';

interface AddBaaniDialogProps {
  folderId: string | null;
  onClose: () => void;
}

export const AddBaaniDialog: React.FC<AddBaaniDialogProps> = ({ folderId, onClose }) => {
  const { baanies } = useSundarGutka();
  const { folders, addBaani, removeBaani } = useFolders();
  const [query, setQuery] = useState('');

  const folder = folderId ? folders.find((f) => f.id === folderId) : null;

  const filtered = query && baanies
    ? baanies.filter((b) => sanitizeBaani(b.transliteration).toLowerCase().includes(query.toLowerCase()))
    : baanies;

  return (
    <Dialog
      className="sg-folder-dialog"
      isOpen={!!folderId}
      onClose={onClose}
      variant="dashed"
      headerLeft={<span className="sg-folder-create__title">Add Baani to {folder?.name}</span>}
      headerRight={
        <PrimaryButton variant="plain" mode="icon" size="sm" onClick={onClose}>
          <Icon name="x-circle-solid" className="sui-icon--base" fill="var(--sui-semantic-accent-default)" />
        </PrimaryButton>
      }
    >
      <div className="sg-folder__picker">
        <PrimaryInput
          placeholder="Search banis..."
          shape="rounded-lg"
          rightActions={<Icon name="search" className="sui-icon--sm sundar-gutka-side-panel__search-icon" />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <ul className="sg-folder__picker-list">
          {filtered?.map((baani) => {
            const isAdded =
              folder?.items?.some(
                (i) => i.type === 'bani' && i.baaniId === baani.ID,
              ) ?? false;
            return (
              <li key={baani.ID}>
                <button
                  className={`sg-folder__picker-item ${isAdded ? 'sg-folder__picker-item--added' : ''}`}
                  onClick={() =>
                    folderId &&
                    (isAdded
                      ? removeBaani(folderId, baani.ID)
                      : addBaani(folderId, baani.ID, baani.gurmukhiUni))
                  }
                >
                  <span className="sg-folder__picker-gurmukhi">{baani.gurmukhiUni}</span>
                  <span className="sg-folder__picker-english">{sanitizeBaani(baani.transliteration)}</span>
                  <Icon name={isAdded ? 'check' : 'plus'} className="sui-icon--sm" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Dialog>
  );
};
