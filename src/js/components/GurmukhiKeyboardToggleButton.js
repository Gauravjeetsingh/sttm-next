import React from 'react'
import { TEXTS } from '@/constants';
import { Button, Keyboard } from '@sikhi-ui/core';

const GurmukhiKeyboardToggleButton = ({ clickHandler, isVisible }) => {
  return <Button
    type="button"
    variant='ghost'
    aria-label={TEXTS.TOGGLE_GURMUKHI_KEYBOARD}
    className={`gurmukhi-keyboard-toggle ${isVisible ? 'active' : ''
      }`}
    onClick={clickHandler(!isVisible)}
  >
    <Keyboard />
  </Button>
}

export default GurmukhiKeyboardToggleButton;
