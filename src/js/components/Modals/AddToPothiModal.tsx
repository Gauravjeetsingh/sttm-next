import React, { FormEvent, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Dialog, Icon, PrimaryButton, SimpleSelect } from '@sikhi-ui/core';

import { setModalOpen } from '@/features/actions';
import {
  addPothiFolder,
  addShabadToPothiFolder,
} from '@/features/pothi/pothiSlice';
import type { PothiFolder } from '@/features/pothi/pothiSlice';
import { getShabadId } from '@/util';
import { clickEvent, ACTIONS } from '@/util/analytics';

const NEW_FOLDER_VALUE = '__new__';

interface Props {
  isModalOpen: boolean;
}

const AddToPothiModal = (props: Props) => {
  const dispatch = useDispatch();
  const gurbaniVerses = useSelector((state: any) => state.gurbaniVerses);
  const folders = useSelector(
    (state: any) => (state.pothi?.folders ?? []) as PothiFolder[],
  );

  const stagedVerse = gurbaniVerses?.[0];
  const shabadId = stagedVerse ? Number(getShabadId(stagedVerse)) : 0;
  const verseId = stagedVerse?.verseId
    ? Number(stagedVerse.verseId)
    : undefined;
  const title =
    stagedVerse?.verse?.unicode ||
    stagedVerse?.verse?.gurmukhi ||
    `Shabad ${shabadId}`;

  const options = useMemo(() => {
    const existing = folders.map((f) => ({ label: f.name, value: f.id }));
    return [
      ...existing,
      { label: existing.length ? '+ New Pothi…' : '+ Create your first Pothi…', value: NEW_FOLDER_VALUE },
    ];
  }, [folders]);

  const [selected, setSelected] = useState<string>(
    folders[0]?.id ?? NEW_FOLDER_VALUE,
  );
  const [newName, setNewName] = useState<string>('');

  const handleClose = () => dispatch(setModalOpen(''));

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    let folderId = selected;

    if (selected === NEW_FOLDER_VALUE) {
      const trimmed = newName.trim();
      if (!trimmed) return;
      // Pre-generate the id so we can dispatch addShabad against the
      // same id in the same handler (no race with reducer-side uuid).
      folderId = crypto.randomUUID();
      dispatch(addPothiFolder({ id: folderId, name: trimmed }));
    }

    if (!folderId || !shabadId) {
      handleClose();
      return;
    }

    dispatch(
      addShabadToPothiFolder({
        folderId,
        shabad: { shabadId, verseId, title },
      }),
    );
    clickEvent({
      action: ACTIONS.FAVOURITE_MODAL_SAVED,
      label: `pothi:${folderId}:shabad:${shabadId}`,
    });
    handleClose();
  };

  return (
    <Dialog
      isOpen={props.isModalOpen}
      onClose={handleClose}
      variant="glass"
      className="favourite-modal"
      headerLeft={<h3>Add to Pothi</h3>}
      headerRight={
        <PrimaryButton
          variant="plain"
          mode="icon"
          size="sm"
          aria-label="Close"
          onClick={handleClose}
        >
          <Icon name="x" size={20} />
        </PrimaryButton>
      }
    >
      <form onSubmit={handleSave} className="favourite-modal__form">
        <div className="favourite-modal__field">
          <label className="favourite-modal__label">Saving</label>
          <p className="favourite-modal__preview">{title}</p>
        </div>

        <div className="favourite-modal__field">
          <label className="favourite-modal__label" htmlFor="pothi-folder">
            Pick a Pothi folder
          </label>
          <SimpleSelect
            id="pothi-folder"
            className="favourite-modal__select"
            options={options}
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          />
        </div>

        {selected === NEW_FOLDER_VALUE && (
          <div className="favourite-modal__field">
            <label className="favourite-modal__label" htmlFor="pothi-new-name">
              New folder name
            </label>
            <input
              id="pothi-new-name"
              type="text"
              className="favourite-modal__textarea"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Morning Nitnem"
              autoFocus
            />
          </div>
        )}

        <div className="favourite-modal__actions">
          <PrimaryButton variant="outline" size="base" type="button" onClick={handleClose}>
            Cancel
          </PrimaryButton>
          <PrimaryButton variant="default" size="base" type="submit">
            <Icon name="plus" size={18} />
            <span>Save</span>
          </PrimaryButton>
        </div>
      </form>
    </Dialog>
  );
};

export default AddToPothiModal;
