import React, { useState } from 'react';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import { FatehTabs, FatehTabList, FatehTab, FatehTabPanel, Icon, Box, PrimaryButton, PrimaryInput, GurmukhiKeyboard, useIsMobile } from '@sikhi-ui/core';
import { ROUTES } from '@/routes';
import { sanitizeBaani } from './utils';
import { useSundarGutka } from './use-sundar-gutka';
import { useFolders } from './use-folders';
import { CreateFolderDialog } from './CreateFolderDialog';
import { AddBaaniDialog } from './AddBaaniDialog';
import { setStagedBani } from '@/features/pothi/pothiSlice';
import { setModalOpen } from '@/features/actions';
import { clickEvent, ACTIONS } from '@/util/analytics';

const BaaniList: React.FC<{ query?: string }> = ({ query = '' }) => {
  const dispatch = useDispatch();
  const { baanies, isLoading } = useSundarGutka();

  if (isLoading) return <div className="spinner" />;

  const filtered = query
    ? baanies?.filter((b) => sanitizeBaani(b.transliteration).toLowerCase().includes(query.toLowerCase()))
    : baanies;

  const handleAddToPothi = (
    e: React.MouseEvent,
    baani: { ID: number; gurmukhiUni: string; transliteration: string },
  ) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(
      setStagedBani({
        baaniId: baani.ID,
        title: baani.gurmukhiUni || baani.transliteration,
      }),
    );
    clickEvent({ action: ACTIONS.ADD_TO_POTHI_CLICKED, label: `sundar-gutka-side-panel:bani:${baani.ID}` });
    dispatch(setModalOpen('addToPothi'));
  };

  return (
    <>
      <h3 className="sundar-gutka-side-panel__list-header">All Banis:</h3>
      <ul className="sundar-gutka-side-panel__list">
        {filtered?.map((baani) => (
          <li key={baani.ID} className="sundar-gutka-side-panel__row">
            <Link
              href={`${ROUTES.SUNDAR_GUTKA}/${sanitizeBaani(baani.transliteration).split(' ').join('-')}`}
              className="sundar-gutka-side-panel__item"
            >
              {baani.gurmukhiUni}
            </Link>
            <PrimaryButton
              variant="muted"
              mode="icon"
              size="xs"
              shape="circle"
              aria-label={`Add ${baani.transliteration} to a Pothi`}
              className="sundar-gutka-side-panel__add-pothi-btn"
              onClick={(e: React.MouseEvent) => handleAddToPothi(e, baani)}
            >
              <Icon name="plus" className="sui-icon--sm" />
            </PrimaryButton>
          </li>
        ))}
      </ul>
    </>
  );
};

const FolderList: React.FC = () => {
  const { folders } = useFolders();
  const { baanies } = useSundarGutka();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [pickerFolderId, setPickerFolderId] = useState<string | null>(null);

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
            const folderBaaniIds = new Set(
              (folder.items ?? []).filter((i) => i.type === 'bani').map((i) => i.baaniId),
            );
            const folderBaanies = baanies?.filter((b) => folderBaaniIds.has(b.ID)) ?? [];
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

      <CreateFolderDialog isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />

      <AddBaaniDialog folderId={pickerFolderId} onClose={() => setPickerFolderId(null)} />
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
