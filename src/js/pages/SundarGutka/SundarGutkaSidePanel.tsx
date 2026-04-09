import React from 'react';
import Link from 'next/link';
import { FatehTabs, FatehTabList, FatehTab, FatehTabPanel, Badge, Icon, Box, useIsMobile } from '@sikhi-ui/core';
import { useSelector } from 'react-redux';
import { ROUTES } from '@/routes';
import { SG_MULTIPLE_VERSION_BAANIS, SG_BAANIS } from '@/constants';
import { sanitizeBaani } from './utils';
import { useSundarGutka } from './use-sundar-gutka';
import { useFolders } from './use-folders';

const BaaniList: React.FC = () => {
  const { baanies, isLoading } = useSundarGutka();
  const sgBaaniLength = useSelector((state: any) => state.sgBaaniLength);
  const lengthLabel = SG_BAANIS.find(({ length }: any) => length === sgBaaniLength)?.name;

  if (isLoading) return <div className="spinner" />;

  return (
    <ul className="sundar-gutka-side-panel__list">
      {baanies?.map((baani) => {
        const hasMultipleVersions = SG_MULTIPLE_VERSION_BAANIS.some((id: number) => id === baani.ID);
        return (
          <li key={baani.ID}>
            <Link
              href={`${ROUTES.SUNDAR_GUTKA}/${sanitizeBaani(baani.transliteration).split(' ').join('-')}`}
              className="sundar-gutka-side-panel__item"
            >
              <span className="sundar-gutka-side-panel__gurmukhi">
                {baani.gurmukhiUni}
              </span>
              {hasMultipleVersions && lengthLabel && (
                <Badge variant="secondary" size="xs" shape="rounded">{lengthLabel}</Badge>
              )}
              <span className="sundar-gutka-side-panel__transliteration">{sanitizeBaani(baani.transliteration)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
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

  return (
    <aside className="sundar-gutka-side-panel">
      <Box variant="solid" className="sundar-gutka-side-panel__header">
        <span className="sundar-gutka-side-panel__sub-header">॥ ੴ ਸ੍ਰੀ ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਹਿ ॥</span>
        <h2 className="sundar-gutka-side-panel__title">ਸੁੰਦਰ ਗੁਟਕਾ</h2>
      </Box>
      <div className="sundar-gutka-side-panel__inner">
        {isMobile ? (
          <FatehTabs className="sundar-gutka-side-panel__tabs">
            <FatehTabList>
              <FatehTab>All Banis</FatehTab>
              <FatehTab>Folders</FatehTab>
            </FatehTabList>
            <FatehTabPanel>
              <BaaniList />
            </FatehTabPanel>
            <FatehTabPanel>
              <FolderList />
            </FatehTabPanel>
          </FatehTabs>
        ) : (
          <BaaniList />
        )}
      </div>
    </aside>
  );
};
