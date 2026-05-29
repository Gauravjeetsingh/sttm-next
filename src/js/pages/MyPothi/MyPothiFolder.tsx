'use client';

import React from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import {
  DataTable,
  Icon,
  PrimaryButton,
} from '@sikhi-ui/core';
import type { DataTableColumn, DataTableRow } from '@sikhi-ui/core';

import { ROUTES } from '@/routes';
import {
  removeShabadFromPothiFolder,
  removeBaniFromPothiFolder,
  removePothiFolder,
} from '@/features/pothi/pothiSlice';
import type { PothiFolder } from '@/features/pothi/pothiSlice';

interface Props {
  folderId: string;
}

const MyPothiFolder: React.FC<Props> = ({ folderId }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const folder = useSelector((state: any) =>
    (state.pothi?.folders ?? []).find((f: PothiFolder) => f.id === folderId),
  ) as PothiFolder | undefined;

  if (!folder) {
    return (
      <div className="my-pothi">
        <header className="my-pothi__header">
          <div>
            <h1 className="my-pothi__title">Pothi not found</h1>
            <p className="my-pothi__subtitle">
              This Pothi may have been deleted, or the link is incorrect.
            </p>
          </div>
          <PrimaryButton
            variant="default"
            size="base"
            onClick={() => router.push(ROUTES.MY_POTHI)}
          >
            <Icon name="arrow-left" size={18} />
            <span>Back to Pothis</span>
          </PrimaryButton>
        </header>
      </div>
    );
  }

  const shabadColumns: DataTableColumn<DataTableRow>[] = [
    {
      header: 'Shabad',
      accessor: (row) => (
        <Link
          href={
            row.verseId
              ? `${ROUTES.SHABAD}?id=${row.shabadId}&highlight=${row.verseId}`
              : `${ROUTES.SHABAD}?id=${row.shabadId}`
          }
          className="my-pothi__link"
        >
          {row.title as string}
        </Link>
      ),
      width: '85%',
    },
    {
      header: '',
      accessor: (row) => (
        <PrimaryButton
          variant="plain"
          mode="icon"
          size="sm"
          aria-label="Remove from Pothi"
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            dispatch(
              removeShabadFromPothiFolder({
                folderId: folder.id,
                shabadId: row.shabadId as number,
                verseId: row.verseId as number | undefined,
              }),
            );
          }}
        >
          <Icon name="x" size={16} />
        </PrimaryButton>
      ),
      width: '15%',
    },
  ];

  const shabadRows: DataTableRow[] = folder.shabads.map((s) => ({
    key: `${s.shabadId}-${s.verseId ?? 'all'}`,
    shabadId: s.shabadId,
    verseId: s.verseId,
    title: s.title,
  }));

  const baniColumns: DataTableColumn<DataTableRow>[] = [
    {
      header: 'Bani',
      accessor: (row) => (
        <span className="my-pothi__bani-name">{row.title as string}</span>
      ),
      width: '85%',
    },
    {
      header: '',
      accessor: (row) => (
        <PrimaryButton
          variant="plain"
          mode="icon"
          size="sm"
          aria-label="Remove from Pothi"
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            dispatch(
              removeBaniFromPothiFolder({
                folderId: folder.id,
                baaniId: row.baaniId as number,
              }),
            );
          }}
        >
          <Icon name="x" size={16} />
        </PrimaryButton>
      ),
      width: '15%',
    },
  ];

  const baniRows: DataTableRow[] = folder.banis.map((b) => ({
    key: String(b.baaniId),
    baaniId: b.baaniId,
    title: b.title,
  }));

  return (
    <div className="my-pothi">
      <header className="my-pothi__header">
        <div>
          <Link href={ROUTES.MY_POTHI} className="my-pothi__back">
            <Icon name="arrow-left" size={14} />
            <span>All Pothis</span>
          </Link>
          <h1 className="my-pothi__title">{folder.name}</h1>
          <p className="my-pothi__subtitle">
            {folder.shabads.length} shabad{folder.shabads.length === 1 ? '' : 's'} ·{' '}
            {folder.banis.length} bani{folder.banis.length === 1 ? '' : 's'}
          </p>
        </div>
        <PrimaryButton
          variant="outline"
          size="base"
          onClick={() => {
            if (confirm(`Delete Pothi "${folder.name}"? This can't be undone.`)) {
              dispatch(removePothiFolder(folder.id));
              router.push(ROUTES.MY_POTHI);
            }
          }}
        >
          <Icon name="x" size={18} />
          <span>Delete Pothi</span>
        </PrimaryButton>
      </header>

      <section className="my-pothi__section">
        <h2 className="my-pothi__section-title">Shabads</h2>
        {folder.shabads.length === 0 ? (
          <p className="my-pothi__empty-note">
            No shabads yet. Open any shabad and tap “Add to Pothi” to save it here.
          </p>
        ) : (
          <DataTable columns={shabadColumns} rows={shabadRows} />
        )}
      </section>

      <section className="my-pothi__section">
        <h2 className="my-pothi__section-title">Banis</h2>
        {folder.banis.length === 0 ? (
          <p className="my-pothi__empty-note">No banis yet.</p>
        ) : (
          <DataTable columns={baniColumns} rows={baniRows} />
        )}
      </section>
    </div>
  );
};

export default MyPothiFolder;
