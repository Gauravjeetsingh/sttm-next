/* eslint-disable react/prop-types */
import React from 'react'
import { PrimaryButton, Icon } from '@khalisfoundation/sikhi-ui';
import { useMultiView } from '@/hooks';

type FCProps = {
  id: number | undefined
  type?: 'shabad' | 'bani'
}

export const RemoveShabadButton: React.FC<FCProps> = ({ id, type = 'shabad' }) => {
  const { removeShabadFromMultiView, removeBaniFromMultiView } = useMultiView();

  const onRemove = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (id == null) return;
    if (type === 'bani') {
      removeBaniFromMultiView(id);
    } else {
      removeShabadFromMultiView(id);
    }
  }

  const label = type === 'bani' ? 'Remove Bani' : 'Remove Shabad';

  return (
    <PrimaryButton
      variant="destructive"
      mode="icon"
      shape="circle"
      size="xs"
      aria-label={label}
      title={label}
      className="remove-shabad"
      data-cy="delete-shabad"
      onClick={onRemove}
    >
      <Icon name="x" className="sui-icon--sm" />
    </PrimaryButton>
  )
}
