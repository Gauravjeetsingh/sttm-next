import React, { useState } from 'react';
import Link from 'next/link';
import { FatehTabs, FatehTabList, FatehTab, FatehTabPanel, Icon, Box, PrimaryButton, PrimaryInput, GurmukhiKeyboard, Dialog, useIsMobile } from '@sikhi-ui/core';
import { ROUTES } from '@/routes';
import { sanitizeBaani } from './utils';
import { useSundarGutka } from './use-sundar-gutka';
import { useFolders } from './use-folders';

const BaaniList: React.FC<{ query?: string }> = ({ query = '' }) => {
  const { baanies, isLoading } = useSundarGutka();

  if (isLoading) return <div className="spinner" />;

  const filtered = query
    ? baanies?.filter((b) => sanitizeBaani(b.transliteration).toLowerCase().includes(query.toLowerCase()))
    : baanies;

  return (
    <>
      <h3 className="sundar-gutka-side-panel__list-header">All Banis:</h3>
      <ul className="sundar-gutka-side-panel__list">
        {filtered?.map((baani) => (
          <li key={baani.ID}>
            <Link
              href={`${ROUTES.SUNDAR_GUTKA}/${sanitizeBaani(baani.transliteration).split(' ').join('-')}`}
              className="sundar-gutka-side-panel__item"
            >
              {baani.gurmukhiUni}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
};

const FolderList: React.FC = () => {
  const { folders, createFolder } = useFolders();
  const { baanies } = useSundarGutka();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [pickerFolderId, setPickerFolderId] = useState<string | null>(null);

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

  return (
    <div className="sundar-gutka-side-panel__folder-section">
      {folders.length === 0 ? (
        <div className="sundar-gutka-side-panel__empty">
          No folders yet
        </div>
      ) : (
        <ul className="sundar-gutka-side-panel__list">
          {folders.map((folder) => {
            const isExpanded = expandedIds.has(folder.id);
            const folderBaanies = baanies?.filter((b) => folder.baaniIds.includes(b.ID)) ?? [];
            return (
              <li key={folder.id}>
                <div
                  className="sundar-gutka-side-panel__item sundar-gutka-side-panel__folder-item"
                  onClick={() => setExpandedIds((prev) => {
                    const next = new Set(prev);
                    if (isExpanded) next.delete(folder.id);
                    else next.add(folder.id);
                    return next;
                  })}
                >
                  <Icon
                    name="arrow-right-waves-solid"
                    className={`sui-icon--sm sundar-gutka-side-panel__folder-arrow ${isExpanded ? 'sundar-gutka-side-panel__folder-arrow--expanded' : ''}`}
                  />
                  <span className="sundar-gutka-side-panel__folder-name">{folder.name}</span>
                </div>
                {isExpanded && (
                  <ul className="sundar-gutka-side-panel__folder-banis">
                    {folderBaanies.map((baani) => (
                      <li key={baani.ID}>
                        <Link
                          href={`${ROUTES.SUNDAR_GUTKA}/${sanitizeBaani(baani.transliteration).split(' ').join('-')}`}
                          className="sundar-gutka-side-panel__item"
                        >
                          {baani.gurmukhiUni}
                        </Link>
                      </li>
                    ))}
                    <li>
                      <div
                        className="sundar-gutka-side-panel__item sundar-gutka-side-panel__add-bani-item"
                        onClick={() => setPickerFolderId(folder.id)}
                      >
                        <Icon name="plus-waves" className="sui-icon--base" />
                        <span>Add Baani</span>
                      </div>
                    </li>
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <PrimaryButton
        className="sg-new-folder-btn"
        variant="gradient"
        shape="circle"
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

      <Dialog
        isOpen={!!pickerFolderId}
        onClose={() => setPickerFolderId(null)}
        variant="dashed"
        headerLeft={<span style={{ fontWeight: 600 }}>Add Baani to {folders.find((f) => f.id === pickerFolderId)?.name}</span>}
        headerRight={
          <PrimaryButton variant="plain" mode="icon" size="sm" onClick={() => setPickerFolderId(null)}>
            <Icon name="x-circle-solid" className="sui-icon--base" fill="var(--sui-semantic-accent-default)" />
          </PrimaryButton>
        }
      >
        {pickerFolderId && <BaaniPicker folderId={pickerFolderId} />}
      </Dialog>
    </div>
  );
};

const BaaniPicker: React.FC<{ folderId: string }> = ({ folderId }) => {
  const { baanies } = useSundarGutka();
  const { folders, addBaani, removeBaani } = useFolders();
  const folder = folders.find((f) => f.id === folderId);
  const [pickerQuery, setPickerQuery] = useState('');

  if (!folder || !baanies) return null;

  const filtered = pickerQuery
    ? baanies.filter((b) => sanitizeBaani(b.transliteration).toLowerCase().includes(pickerQuery.toLowerCase()))
    : baanies;

  return (
    <div className="sg-folder__picker">
      <input
        type="search"
        className="sg-folder__picker-search"
        placeholder="Search banis..."
        value={pickerQuery}
        onChange={(e) => setPickerQuery(e.target.value)}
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
                <Icon name={isAdded ? 'check' : 'plus'} className="sui-icon--sm" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export const SundarGutkaSidePanel: React.FC = () => {
  const isMobile = useIsMobile();
  const [query, setQuery] = useState('');
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  return (
    <aside className="sundar-gutka-side-panel">
      <Box variant="solid" className="sundar-gutka-side-panel__header">
        <span className="sundar-gutka-side-panel__sub-header">॥ ੴ ਸ੍ਰੀ ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਹਿ ॥</span>
        <h2 className="sundar-gutka-side-panel__title">ਸੁੰਦਰ ਗੁਟਕਾ</h2>
        <PrimaryInput
          className="sundar-gutka-side-panel__search-input"
          placeholder="Search banis..."
          shape="rounded-lg"
          rightActions={
            <>
              <PrimaryButton variant="ghost" mode="icon" size="xs" className="sui-gurmukhi-keyboard-toggle" onClick={() => setIsKeyboardOpen((v) => !v)}>
                <Icon name="keyboard" className="sui-icon--sm sundar-gutka-side-panel__keyboard-icon" />
              </PrimaryButton>
              <Icon name="search" className="sui-icon--sm sundar-gutka-side-panel__search-icon" />
            </>
          }
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        >
          <GurmukhiKeyboard
            value={query}
            active={isKeyboardOpen}
            onKeyClick={setQuery}
            onClose={() => setIsKeyboardOpen(false)}
            className="sundar-gutka-side-panel__keyboard"
          />
        </PrimaryInput>
      </Box>
      <div className="sundar-gutka-side-panel__inner">
        {isMobile ? (
          <FatehTabs className="sundar-gutka-side-panel__tabs">
            <FatehTabList variant="boxed">
              <FatehTab>All Banis</FatehTab>
              <FatehTab>Folders</FatehTab>
            </FatehTabList>
            <FatehTabPanel>
              <BaaniList query={query} />
            </FatehTabPanel>
            <FatehTabPanel>
              <FolderList />
            </FatehTabPanel>
          </FatehTabs>
        ) : (
          <BaaniList query={query} />
        )}
      </div>
    </aside>
  );
};
