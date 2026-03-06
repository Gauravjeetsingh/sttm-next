/* eslint-disable react/prop-types */
import React from 'react'
import { IMultipleShabadsProps } from '@/types/multiple-shabads';
import { useMultiView } from '@/hooks';
import { AddShabadButton } from './AddShabadButton';
import { RemoveShabadButton } from './RemoveShabadButton';

type FCProps = {
  shabad: IMultipleShabadsProps
}

export const ShabadButtonWrapper: React.FC<FCProps> = ({ shabad }) => {
  const { isShabadInMultiView } = useMultiView();

  return (
    <>
      {isShabadInMultiView(shabad.verseId)
        ? (<RemoveShabadButton id={shabad.verseId} />)
        : (<AddShabadButton shabad={shabad} />)}
    </>
  )
}
