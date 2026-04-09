import React, { useState } from 'react';
import Link from 'next/link';
import { FatehTabs, FatehTabList, FatehTab, FatehTabPanel, Badge, Icon, Box, PrimaryButton, PrimaryInput, GurmukhiKeyboard, useIsMobile } from '@sikhi-ui/core';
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
  const { folders } = useFolders();

  if (folders.length === 0) {
    return (
      <div className="sundar-gutka-side-panel__empty">
        No folders yet
      </div>
    );
  }

  return (
    <ul className="sundar-gutka-side-panel__list">
      {folders.map((folder) => (
        <li key={folder.id}>
          <div className="sundar-gutka-side-panel__item sundar-gutka-side-panel__folder-item">
            <span className="sundar-gutka-side-panel__folder-icon">
              <Icon name="sundar-gutka" className="sui-icon--sm" />
            </span>
            <span className="sundar-gutka-side-panel__folder-name">{folder.name}</span>
            <Badge variant="secondary" size="xxs" shape="rounded">{folder.baaniIds.length}</Badge>
          </div>
        </li>
      ))}
    </ul>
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
