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

const FONT_SIZE_TARGETS = [
  { label: 'Gurbani', target: 'gurbani' },
  { label: 'Translation', target: 'translation' },
  { label: 'Teeka', target: 'teeka' },
  { label: 'Transliteration', target: 'transliteration' },
];

export const CONTROLLER_SETTINGS = (
  updateSettings: (obj: Record<string, unknown>) => void,
  desktopSettings: any
) => {
  const fontSizes = desktopSettings.fontSizes ?? {};

  // The desktop sends null for a type none of its content slots shows, so
  // there's nothing on screen to resize.
  return FONT_SIZE_TARGETS
    .filter(({ target }) => fontSizes[target] !== null)
    .map(({ label, target }) => ({
      type: 'icon-toggle',
      label,
      controlsList: getControlList({
        value: fontSizes[target],
        target,
        controlAction: updateSettings,
      }),
    }));
}
export const CONTROLLER_ADVANCED_SETTINGS = () => [];
