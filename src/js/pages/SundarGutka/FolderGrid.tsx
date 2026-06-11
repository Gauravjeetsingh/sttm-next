import React, { useState } from 'react';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import { PrimaryButton, Icon, ButtonCard, Badge, cn } from '@sikhi-ui/core';
import { useFolders } from './use-folders';
import { useSundarGutka } from './use-sundar-gutka';
import { sanitizeBaani } from './utils';
import { ROUTES } from '@/routes';
import { CreateFolderDialog } from './CreateFolderDialog';
import { AddBaaniDialog } from './AddBaaniDialog';
import { SG_BAANIS, SG_MULTIPLE_VERSION_BAANIS } from '@/constants';
import { setSgBaaniLength, setModalOpen } from '@/features/actions';
import { setStagedBani } from '@/features/pothi/pothiSlice';
import { clickEvent, ACTIONS } from '@/util/analytics';

interface FolderSectionProps {
  folderId: string;
  onBaniClick?: (baniId: number) => void;
}

const FolderSection: React.FC<FolderSectionProps> = ({ folderId, onBaniClick }) => {
  const dispatch = useDispatch();
  const { folders, deleteFolder } = useFolders();
  const { baanies } = useSundarGutka();
  const sgBaaniLength = useSelector((state: any) => state.sgBaaniLength);
  const lengthLabel = SG_BAANIS.find(({ length }: any) => length === sgBaaniLength)?.name;
  const [showPicker, setShowPicker] = useState(false);

  const folder = folders.find((f) => f.id === folderId);
  if (!folder) return null;

  const folderBaaniIds = new Set(
    (folder.items ?? []).filter((i) => i.type === 'bani').map((i) => i.baaniId),
  );
  const folderBaanies = baanies?.filter((b) => folderBaaniIds.has(b.ID)) ?? [];

  const handleAddToPothi = (
    e: React.MouseEvent,
    baani: { ID: number; gurmukhiUni: string; transliteration: string },
  ) => {
    // Stop the click from bubbling to the Link wrapper / ButtonCard so
    // we don't navigate into the bani at the same time.
    e.preventDefault();
    e.stopPropagation();
    dispatch(
      setStagedBani({
        baaniId: baani.ID,
        title: baani.gurmukhiUni || baani.transliteration,
      }),
    );
    clickEvent({ action: ACTIONS.ADD_TO_POTHI_CLICKED, label: `sundar-gutka:bani:${baani.ID}` });
    dispatch(setModalOpen('addToPothi'));
  };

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
          const badge = hasMultipleVersions && lengthLabel && (
            <Badge variant="secondary" size="xxs" shape="rounded" className="sg-folder-section__badge">{lengthLabel}</Badge>
          );
          const addToPothiBtn = (
            <PrimaryButton
              variant="muted"
              mode="icon"
              size="xs"
              shape="circle"
              aria-label={`Add ${baani.transliteration} to a Pothi`}
              className="sg-folder-section__add-pothi-btn"
              onClick={(e: React.MouseEvent) => handleAddToPothi(e, baani)}
            >
              <Icon name="plus" className="sui-icon--sm" />
            </PrimaryButton>
          );
          if (onBaniClick) {
            return (
              <div key={baani.ID} className="sg-folder-section__card-wrapper">
                <ButtonCard onClick={() => onBaniClick(baani.ID)}>{baani.gurmukhiUni}</ButtonCard>
                {addToPothiBtn}
                {badge}
              </div>
            );
          }
          return (
            <Link
              key={baani.ID}
              href={`${ROUTES.SUNDAR_GUTKA}/${sanitizeBaani(baani.transliteration).split(' ').join('-')}`}
              style={{ textDecoration: 'none' }}
              className="sg-folder-section__card-wrapper"
            >
              <ButtonCard>{baani.gurmukhiUni}</ButtonCard>
              {addToPothiBtn}
              {badge}
            </Link>
          );
        })}
        <ButtonCard className="sg-folder-section__add-card" onClick={() => setShowPicker(true)}>
          <Icon name="plus-waves" className="sui-icon--base" />
        </ButtonCard>
      </div>

      <AddBaaniDialog folderId={showPicker ? folderId : null} onClose={() => setShowPicker(false)} />
    </div>
  );
};

interface FolderGridProps {
  className?: string;
  onBaniClick?: (baniId: number) => void;
}

export const FolderGrid: React.FC<FolderGridProps> = ({ className, onBaniClick }) => {
  const { folders } = useFolders();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const dispatch = useDispatch();
  const sgBaaniLength = useSelector((state: any) => state.sgBaaniLength);

  return (
    <div className={cn('sg-folders', className)}>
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
        <FolderSection key={folder.id} folderId={folder.id} onBaniClick={onBaniClick} />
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

      <CreateFolderDialog isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    </div>
  );
};
