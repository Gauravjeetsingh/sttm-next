/* eslint-disable react/prop-types */
import React from 'react'
import { IMultipleShabadsProps } from '@/types/multiple-shabads';
import { useMultiView } from '@/hooks';
import AddIcon from './Icons/AddIcon';

type FCProps = {
  shabad: IMultipleShabadsProps
}

export const AddShabadButton: React.FC<FCProps> = ({ shabad }) => {
  const { addShabadToMultiView } = useMultiView();

  const onClick = (event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    addShabadToMultiView(shabad);
  }

  return (
    <button
      className="add-shabad"
      aria-label="Add Shabad"
      data-cy="add-shabad"
      data-id={shabad.verseId}
      data-shabadid={shabad.shabadId}
      data-verse={shabad.verse}
      data-url={shabad.url}
      onClick={onClick}>
      <AddIcon />
      <span className="show-on-desktop">
        Add</span>
    </button>
  )
}
