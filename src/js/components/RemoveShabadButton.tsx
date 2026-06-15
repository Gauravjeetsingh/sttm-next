/* eslint-disable react/prop-types */
import React from 'react'
import { PrimaryButton, Icon } from '@sikhi-ui/core';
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
    <PrimaryButton
      variant="destructive"
      mode="icon"
      shape="circle"
      size="xs"
      aria-label="Remove Shabad"
      title="Remove Shabad"
      className="remove-shabad"
      data-cy="delete-shabad"
      onClick={onRemove}
    >
      <Icon name="x" className="sui-icon--sm" />
    </PrimaryButton>
  )
}
