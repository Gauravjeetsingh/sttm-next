'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import {
  DataTable,
  Dialog,
  DraggableList,
  Icon,
  PrimaryButton,
} from '@sikhi-ui/core';
import type { DataTableColumn, DataTableRow } from '@sikhi-ui/core';

import { ROUTES } from '@/routes';
import {
  addPothiFolder,
  removePothiFolder,
  removeShabadFromPothiFolder,
  removeBaniFromPothiFolder,
  reorderPothiFolders,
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
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    dispatch(addPothiFolder(trimmed));
    setNewName('');
    setCreateOpen(false);
  };

  const handleReorder = (next: PothiFolder[]) => {
    dispatch(reorderPothiFolders(next.map((f) => f.id)));
  };

  const hasContent = (folder: PothiFolder) =>
    folder.shabads.length > 0 || folder.banis.length > 0;

  const renderShabadsTable = (folder: PothiFolder) => {
    const columns: DataTableColumn<DataTableRow>[] = [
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
    const rows: DataTableRow[] = folder.shabads.map((s) => ({
      key: `${s.shabadId}-${s.verseId ?? 'all'}`,
      shabadId: s.shabadId,
      verseId: s.verseId,
      title: s.title,
    }));
    return <DataTable columns={columns} rows={rows} />;
  };

  const renderBanisTable = (folder: PothiFolder) => {
    const columns: DataTableColumn<DataTableRow>[] = [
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
    const rows: DataTableRow[] = folder.banis.map((b) => ({
      key: String(b.baaniId),
      baaniId: b.baaniId,
      title: b.title,
    }));
    return <DataTable columns={columns} rows={rows} />;
  };

  return (
    <div className="my-pothi">
      <header className="my-pothi__header">
        <div>
          <h1 className="my-pothi__title">My Pothi</h1>
          <p className="my-pothi__subtitle">
            Your personal collection of shabads and banis, organized into Pothis.
            Drag a Pothi to reorder.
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
        <DraggableList
          items={folders}
          onReorder={handleReorder}
          renderItem={(folder, _i, dragProps) => {
            const isExpanded = expandedIds.has(folder.id);
            // The drag handle owns the listener spread; the rest of the
            // card stays interactive (links, expand, delete).
            const { style, ref, ...handleProps } = dragProps;
            return (
              <div
                ref={ref}
                style={style}
                className={`my-pothi__card${isExpanded ? ' my-pothi__card--expanded' : ''}`}
              >
                <div className="my-pothi__card-row">
                  <button
                    type="button"
                    className="my-pothi__drag-handle"
                    aria-label="Drag to reorder"
                    {...handleProps}
                  >
                    <Icon name="hamburger" size={16} />
                  </button>
                  <button
                    type="button"
                    className="my-pothi__expand-btn"
                    aria-label={isExpanded ? 'Collapse Pothi' : 'Expand Pothi'}
                    aria-expanded={isExpanded}
                    onClick={() => toggleExpanded(folder.id)}
                  >
                    <Icon
                      name={isExpanded ? 'chevron-down-solid' : 'arrow-right'}
                      size={16}
                    />
                  </button>
                  <div className="my-pothi__card-main">
                    <button
                      type="button"
                      className="my-pothi__card-title"
                      onClick={() => toggleExpanded(folder.id)}
                    >
                      {folder.name}
                    </button>
                    <div className="my-pothi__card-meta">
                      <span>{folder.shabads.length} shabad{folder.shabads.length === 1 ? '' : 's'}</span>
                      <span>·</span>
                      <span>{folder.banis.length} bani{folder.banis.length === 1 ? '' : 's'}</span>
                      <span>·</span>
                      <span>Updated {formatDate(folder.updatedAt)}</span>
                    </div>
                  </div>
                  {hasContent(folder) ? (
                    <Link
                      href={`${ROUTES.MY_POTHI}/${folder.id}`}
                      className="my-pothi__open-link"
                      aria-label={`Read everything in ${folder.name} continuously`}
                    >
                      <span>Open whole Pothi</span>
                      <Icon name="arrow-right" size={14} />
                    </Link>
                  ) : (
                    <span
                      className="my-pothi__open-link my-pothi__open-link--disabled"
                      aria-disabled="true"
                      title="Add shabads or banis first to read them together"
                    >
                      <span>Open whole Pothi</span>
                      <Icon name="arrow-right" size={14} />
                    </span>
                  )}
                  <PrimaryButton
                    variant="plain"
                    mode="icon"
                    size="sm"
                    aria-label="Delete Pothi"
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation();
                      if (confirm(`Delete Pothi "${folder.name}"? This can't be undone.`)) {
                        dispatch(removePothiFolder(folder.id));
                      }
                    }}
                  >
                    <Icon name="x" size={16} />
                  </PrimaryButton>
                </div>

                {isExpanded && (
                  <div className="my-pothi__card-body">
                    <section className="my-pothi__sub-section">
                      <h4 className="my-pothi__sub-title">Shabads</h4>
                      {folder.shabads.length === 0 ? (
                        <p className="my-pothi__empty-note">
                          No shabads yet. Open any shabad and tap "Add to Pothi" to save it here.
                        </p>
                      ) : (
                        renderShabadsTable(folder)
                      )}
                    </section>
                    <section className="my-pothi__sub-section">
                      <h4 className="my-pothi__sub-title">Banis</h4>
                      {folder.banis.length === 0 ? (
                        <p className="my-pothi__empty-note">
                          No banis yet. On Sundar Gutka, use "+ Pothi" on any bani.
                        </p>
                      ) : (
                        renderBanisTable(folder)
                      )}
                    </section>
                  </div>
                )}
              </div>
            );
          }}
        />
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
