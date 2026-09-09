import React from 'react';
import { PrimaryButton, Icon } from '@khalisfoundation/sikhi-ui';
import { IconLabel } from '@/components/Icons/CustomIcons';

interface IGetControlsList {
  controlAction: (obj: Record<string, unknown>) => void,
  target: string,
  value: string,
}

const PlusButton: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
  <PrimaryButton
    variant="muted"
    mode="icon"
    size="xs"
    shape="circle"
    aria-label="Increase"
    onClick={onClick}
  >
    <Icon name="plus" className="sui-icon--sm" />
  </PrimaryButton>
);

const MinusButton: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
  <PrimaryButton
    variant="muted"
    mode="icon"
    size="xs"
    shape="circle"
    aria-label="Decrease"
    onClick={onClick}
  >
    <span aria-hidden="true" className="controller-minus-glyph">−</span>
  </PrimaryButton>
);

const getControlList = (
  { controlAction, value, target }: IGetControlsList
) => {
  return [
    {
      icon: MinusButton,
      action: () => controlAction({
        action: 'changeFontSize',
        target,
        value: 'minus',
      })
    },
    {
      control: IconLabel,
      value,
    },
    {
      icon: PlusButton,
      action: () => controlAction({
        action: 'changeFontSize',
        target,
        value: 'plus',
      })
    }
  ]
}

export const CONTROLLER_SETTINGS = (
  updateSettings: (obj: Record<string, unknown>) => void,
  desktopSettings: any
) => {
  const { gurbani, translation, teeka, transliteration } = desktopSettings.fontSizes;

  return [
    {
      type: 'icon-toggle',
      label: 'Gurbani',
      controlsList: getControlList({
        value: gurbani,
        target: 'gurbani',
        controlAction: updateSettings,
      })
    },
    {
      type: 'icon-toggle',
      label: 'Translation',
      controlsList: getControlList({
        value: translation,
        target: 'translation',
        controlAction: updateSettings,
      })
    },
    {
      type: 'icon-toggle',
      label: 'Teeka',
      controlsList: getControlList({
        value: teeka,
        target: 'teeka',
        controlAction: updateSettings,
      })
    },
    {
      type: 'icon-toggle',
      label: 'Transliteration',
      controlsList: getControlList({
        value: transliteration,
        target: 'transliteration',
        controlAction: updateSettings,
      })
    },
  ];
}
export const CONTROLLER_ADVANCED_SETTINGS = () => [];
