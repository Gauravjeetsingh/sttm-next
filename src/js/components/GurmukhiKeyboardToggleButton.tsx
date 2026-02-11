import React from 'react';
import { TEXTS } from '@/constants';
import { PrimaryButton, Keyboard } from '@sikhi-ui/core';

interface GurmukhiKeyboardToggleButtonProps {
  clickHandler: (visible: boolean) => () => void;
  isVisible: boolean;
}

const GurmukhiKeyboardToggleButton: React.FC<GurmukhiKeyboardToggleButtonProps> = ({ clickHandler, isVisible }) => {
  return <PrimaryButton
    type="button"
    variant='ghost'
    aria-label={TEXTS.TOGGLE_GURMUKHI_KEYBOARD}
    className={`gurmukhi-keyboard-toggle ${isVisible ? 'active' : ''}`}
    onClick={clickHandler(!isVisible)}
  >
    <Keyboard />
  </PrimaryButton>
}

export default GurmukhiKeyboardToggleButton;
