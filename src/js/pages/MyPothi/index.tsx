'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import {
  DataTable,
  Dialog,
  Icon,
  PrimaryButton,
} from '@sikhi-ui/core';
import type { DataTableColumn, DataTableRow } from '@sikhi-ui/core';

import { ROUTES } from '@/routes';
import {
  addPothiFolder,
  removePothiFolder,
} from '@/features/pothi/pothiSlice';
import type { PothiFolder } from '@/features/pothi/pothiSlice';

const formatDate = (ts: number) => {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
};

const MyPothi: React.FC = () => {
  const dispatch = useDispatch();
  const folders = useSelector(
    (state: any) => (state.pothi?.folders ?? []) as PothiFolder[],
  );

  const [isCreateOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const sorted = [...folders].sort((a, b) => b.updatedAt - a.updatedAt);

  const columns: DataTableColumn<DataTableRow>[] = [
    {
      header: 'Pothi',
      accessor: (row) => (
        <Link
          href={`${ROUTES.MY_POTHI}/${row.id as string}`}
          className="my-pothi__link"
        >
          {row.name as string}
        </Link>
      ),
      width: '40%',
    },
    { header: 'Shabads', accessor: 'shabadCount', width: '15%' },
    { header: 'Banis', accessor: 'baniCount', width: '15%' },
    { header: 'Updated', accessor: 'updated', width: '20%' },
    {
      header: '',
      accessor: (row) => (
        <PrimaryButton
          variant="plain"
          mode="icon"
          size="sm"
          aria-label="Delete Pothi"
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            if (confirm(`Delete Pothi "${row.name}"? This can't be undone.`)) {
              dispatch(removePothiFolder(row.id as string));
            }
          }}
        >
          <Icon name="x" size={16} />
        </PrimaryButton>
      ),
      width: '10%',
    },
  ];

  const rows: DataTableRow[] = sorted.map((f) => ({
    key: f.id,
    id: f.id,
    name: f.name,
    shabadCount: f.shabads.length,
    baniCount: f.banis.length,
    updated: formatDate(f.updatedAt),
  }));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    dispatch(addPothiFolder(trimmed));
    setNewName('');
    setCreateOpen(false);
  };

  return (
    <div className="my-pothi">
      <header className="my-pothi__header">
        <div>
          <h1 className="my-pothi__title">My Pothi</h1>
          <p className="my-pothi__subtitle">
            Your personal collection of shabads and banis, organized into Pothis.
          </p>
        </div>
        <PrimaryButton
          variant="default"
          size="base"
          onClick={() => setCreateOpen(true)}
        >
          <Icon name="plus" size={18} />
          <span>New Pothi</span>
        </PrimaryButton>
      </header>

      {folders.length === 0 ? (
        <div className="my-pothi__empty">
          <h3>No Pothis yet</h3>
          <p>
            Create your first Pothi to start collecting shabads and banis you want
            to come back to.
          </p>
          <PrimaryButton
            variant="default"
            size="base"
            onClick={() => setCreateOpen(true)}
          >
            <Icon name="plus" size={18} />
            <span>Create your first Pothi</span>
          </PrimaryButton>
        </div>
      ) : (
        <DataTable columns={columns} rows={rows} />
      )}

      <Dialog
        isOpen={isCreateOpen}
        onClose={() => setCreateOpen(false)}
        variant="glass"
        className="favourite-modal"
        headerLeft={<h3>New Pothi</h3>}
        headerRight={
          <PrimaryButton
            variant="plain"
            mode="icon"
            size="sm"
            aria-label="Close"
            onClick={() => setCreateOpen(false)}
          >
            <Icon name="x" size={20} />
          </PrimaryButton>
        }
      >
        <form onSubmit={handleCreate} className="favourite-modal__form">
          <div className="favourite-modal__field">
            <label className="favourite-modal__label" htmlFor="new-pothi-name">
              Pothi name
            </label>
            <input
              id="new-pothi-name"
              type="text"
              className="favourite-modal__textarea"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Morning Nitnem"
              autoFocus
            />
          </div>
          <div className="favourite-modal__actions">
            <PrimaryButton
              variant="outline"
              size="base"
              type="button"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </PrimaryButton>
            <PrimaryButton variant="default" size="base" type="submit">
              <Icon name="plus" size={18} />
              <span>Create</span>
            </PrimaryButton>
          </div>
        </form>
      </Dialog>
    </div>
  );
};

export default MyPothi;
