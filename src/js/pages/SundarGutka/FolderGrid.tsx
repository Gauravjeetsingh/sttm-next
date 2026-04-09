import React, { useState } from 'react';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import { PrimaryButton, Icon, Dialog, ButtonCard, Badge } from '@sikhi-ui/core';
import { useFolders } from './use-folders';
import { useSundarGutka } from './use-sundar-gutka';
import { sanitizeBaani } from './utils';
import { ROUTES } from '@/routes';
import { SG_BAANIS, SG_MULTIPLE_VERSION_BAANIS } from '@/constants';
import { setSgBaaniLength } from '@/features/actions';

const BaaniPicker: React.FC<{ folderId: string; onClose: () => void }> = ({ folderId, onClose }) => {
  const { baanies } = useSundarGutka();
  const { folders, addBaani, removeBaani } = useFolders();
  const folder = folders.find((f) => f.id === folderId);
  const [query, setQuery] = useState('');

  if (!folder || !baanies) return null;

  const filtered = query
    ? baanies.filter((b) => sanitizeBaani(b.transliteration).toLowerCase().includes(query.toLowerCase()))
    : baanies;

  return (
    <div className="sg-folder__picker">
      <input
        type="search"
        className="sg-folder__picker-search"
        placeholder="Search banis..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul className="sg-folder__picker-list">
        {filtered.map((baani) => {
          const isAdded = folder.baaniIds.includes(baani.ID);
          return (
            <li key={baani.ID}>
              <button
                className={`sg-folder__picker-item ${isAdded ? 'sg-folder__picker-item--added' : ''}`}
                onClick={() => isAdded ? removeBaani(folderId, baani.ID) : addBaani(folderId, baani.ID)}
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
  );
};

const FolderSection: React.FC<{ folderId: string }> = ({ folderId }) => {
  const { folders, deleteFolder } = useFolders();
  const { baanies } = useSundarGutka();
  const sgBaaniLength = useSelector((state: any) => state.sgBaaniLength);
  const lengthLabel = SG_BAANIS.find(({ length }: any) => length === sgBaaniLength)?.name;
  const [showPicker, setShowPicker] = useState(false);

  const folder = folders.find((f) => f.id === folderId);
  if (!folder) return null;

  const folderBaanies = baanies?.filter((b) => folder.baaniIds.includes(b.ID)) ?? [];

  return (
    <div className="sg-folder-section">
      <div className="sg-folder-section__header">
        <h3 className="sg-folder-section__title">{folder.name}:</h3>
        <PrimaryButton
          variant="muted"
          mode="icon"
          size="xs"
          aria-label="Delete folder"
          onClick={() => deleteFolder(folderId)}
        >
          <Icon name="x" className="sui-icon--sm" />
        </PrimaryButton>
      </div>

      <div className="sg-folder-section__cards">
        {folderBaanies.map((baani) => {
          const hasMultipleVersions = SG_MULTIPLE_VERSION_BAANIS.some((id: number) => id === baani.ID);
          return (
            <Link
              key={baani.ID}
              href={`${ROUTES.SUNDAR_GUTKA}/${sanitizeBaani(baani.transliteration).split(' ').join('-')}`}
              style={{ textDecoration: 'none' }}
              className="sg-folder-section__card-wrapper"
            >
              <ButtonCard>{baani.gurmukhiUni}</ButtonCard>
              {hasMultipleVersions && lengthLabel && (
                <Badge variant="secondary" size="xxs" shape="rounded" className="sg-folder-section__badge">{lengthLabel}</Badge>
              )}
            </Link>
          );
        })}
        <ButtonCard className="sg-folder-section__add-card" onClick={() => setShowPicker(true)}>
          <Icon name="plus-waves" className="sui-icon--base" />
        </ButtonCard>
      </div>

      <Dialog
        isOpen={showPicker}
        onClose={() => setShowPicker(false)}
        variant="dashed"
        headerLeft={<span style={{ fontWeight: 600 }}>Add Baani to {folder.name}</span>}
        headerRight={
          <PrimaryButton variant="plain" mode="icon" size="sm" onClick={() => setShowPicker(false)}>
            <Icon name="x-circle-solid" className="sui-icon--base" fill="var(--sui-semantic-accent-default)" />
          </PrimaryButton>
        }
      >
        <BaaniPicker folderId={folderId} onClose={() => setShowPicker(false)} />
      </Dialog>
    </div>
  );
};

export const FolderGrid: React.FC = () => {
  const { folders, createFolder } = useFolders();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const handleCreate = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    createFolder(trimmed);
    setNewName('');
    setIsCreateOpen(false);
  };

  const handleClose = () => {
    setIsCreateOpen(false);
    setNewName('');
  };

  const dispatch = useDispatch();
  const sgBaaniLength = useSelector((state: any) => state.sgBaaniLength);

  return (
    <div className="sg-folders">
      <div className="sg-folders__header">
        <div className="sg-folders__length-selector">
          {SG_BAANIS.map(({ name, length }: any) => (
            <PrimaryButton
              key={length}
              variant={sgBaaniLength === length ? 'default' : 'ghost'}
              size="xs"
              onClick={() => dispatch(setSgBaaniLength(length))}
            >
              {name}
            </PrimaryButton>
          ))}
        </div>
      </div>

      {folders.map((folder) => (
        <FolderSection key={folder.id} folderId={folder.id} />
      ))}

      <PrimaryButton
        className="sg-new-folder-btn"
        variant="gradient"
        shape='circle'
        size="sm"
        leftIcon={<Icon name="plus-circle-solid" className="sui-icon--base" />}
        onClick={() => setIsCreateOpen(true)}
      >
        New Folder
      </PrimaryButton>

      <Dialog
        isOpen={isCreateOpen}
        onClose={handleClose}
        variant="dashed"
        headerLeft={<span style={{ fontWeight: 600 }}>New Folder</span>}
        headerRight={
          <PrimaryButton variant="plain" mode="icon" size="sm" onClick={handleClose}>
            <Icon name="x-circle-solid" className="sui-icon--base" fill="var(--sui-semantic-accent-default)" />
          </PrimaryButton>
        }
      >
        <div className="sg-folder-create">
          <input
            className="sg-folder-create__input"
            placeholder="Folder name..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            autoFocus
          />
          <PrimaryButton size="sm" onClick={handleCreate} disabled={!newName.trim()}>
            Create
          </PrimaryButton>
        </div>
      </Dialog>
    </div>
  );
};
