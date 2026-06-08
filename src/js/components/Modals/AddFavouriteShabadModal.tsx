import React, { FormEvent, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Dialog, Icon, PrimaryButton, SimpleSelect } from '@sikhi-ui/core';

import { useFavourite } from '@/hooks';
import { setModalOpen } from '@/features/actions';
import { getShabadId } from '@/util';
import { clickEvent, ACTIONS } from '@/util/analytics';

interface Props {
  isModalOpen: boolean;
}

const AddFavouriteShabadModal = (props: Props) => {
  const dispatch = useDispatch();
  const gurbaniVerses = useSelector((state: any) => state.gurbaniVerses);
  // Native <option> elements ignore custom font-family in most
  // browsers, so feed Unicode Gurmukhi (which any OS font that supports
  // U+0A00 will render) instead of the legacy ASCII-mapped Gurmukhi.
  const options = gurbaniVerses.map((gurbani: any) => ({
    label: gurbani.verse.unicode,
    value: String(gurbani.verseId),
  }));

  const shabadId = getShabadId(gurbaniVerses[0]);
  const [pankti, setPankti] = useState<string>(options[0]?.value);
  const [comment, setComment] = useState<string>('');
  const { addFavourite: create } = useFavourite();

  const handleClose = () => dispatch(setModalOpen(''));

  const handleShabadSave = (e: FormEvent) => {
    e.preventDefault();
    clickEvent({ action: ACTIONS.FAVOURITE_MODAL_SAVED, label: `shabad:${shabadId}` });
    create.mutate({
      shabadId,
      verseId: pankti ? Number(pankti) : undefined,
      comment,
    });
    handleClose();
  };

  return (
    <Dialog
      isOpen={props.isModalOpen}
      onClose={handleClose}
      variant="glass"
      className="favourite-modal"
      headerLeft={<h3>Add to Favourites</h3>}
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
      <form method="dialog" onSubmit={handleShabadSave} className="favourite-modal__form">
        <div className="favourite-modal__field">
          <label className="favourite-modal__label" htmlFor="favourite-pankti">
            Select a line to save as the title
          </label>
          <SimpleSelect
            id="favourite-pankti"
            className="favourite-modal__select"
            options={options}
            value={pankti}
            onChange={(e) => setPankti(e.target.value)}
          />
        </div>

        <div className="favourite-modal__field">
          <label className="favourite-modal__label" htmlFor="favourite-notes">
            Notes
          </label>
          <textarea
            id="favourite-notes"
            name="comment"
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="favourite-modal__textarea"
            placeholder="Add a note about why you're saving this shabad (optional)"
            autoFocus
          />
        </div>

        <div className="favourite-modal__actions">
          <PrimaryButton variant="outline" size="base" type="button" onClick={handleClose}>
            Cancel
          </PrimaryButton>
          <PrimaryButton variant="default" size="base" type="submit">
            <Icon name="star-solid" size={18} />
            <span>Save</span>
          </PrimaryButton>
        </div>
      </form>
    </Dialog>
  );
};

export default AddFavouriteShabadModal;
