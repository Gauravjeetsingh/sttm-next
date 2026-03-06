/* eslint-disable react/prop-types */
import React from 'react'
import { useMultiView } from '@/hooks';

type FCProps = {
  id: number | undefined
}

export const RemoveShabadButton: React.FC<FCProps> = ({ id }) => {
  const { removeShabadFromMultiView } = useMultiView();

  const onRemove = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (id != null) {
      removeShabadFromMultiView(id);
    }
  }

  return (
    <button
      aria-label="Remove Shabad"
      title="Remove Shabad"
      className="remove-shabad"
      data-cy="delete-shabad"
      onClick={onRemove}></button>
  )
}
