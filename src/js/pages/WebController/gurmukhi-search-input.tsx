import React, { useState } from 'react';
import {
  Icon,
  PrimaryButton,
  PrimaryInput,
  GurmukhiKeyboard,
  type PrimaryInputProps,
} from '@khalisfoundation/sikhi-ui';

type Shape = NonNullable<PrimaryInputProps['shape']>;

interface GurmukhiSearchInputProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  shape?: Shape;
  className?: string;
  inputClassName?: string;
  /** Drop the keyboard toggle and search icon for a plain text filter. */
  hideActions?: boolean;
}

const GurmukhiSearchInput: React.FC<GurmukhiSearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Search...',
  shape = 'circle',
  className,
  inputClassName,
  hideActions = false,
}) => {
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  return (
    <div className={`gurmukhi-search-input${className ? ` ${className}` : ''}`}>
      <PrimaryInput
        className={inputClassName}
        placeholder={placeholder}
        shape={shape}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rightActions={
          hideActions ? undefined : (
            <>
              <PrimaryButton
                variant="ghost"
                mode="icon"
                size="xs"
                className="sui-gurmukhi-keyboard-toggle gurmukhi-search-input__keyboard-toggle"
                onClick={() => setIsKeyboardOpen((v) => !v)}
                aria-label="Toggle Gurmukhi keyboard"
              >
                <Icon name="keyboard" className="sui-icon--sm" />
              </PrimaryButton>
              <Icon
                name="search"
                className="sui-icon--sm gurmukhi-search-input__icon"
              />
            </>
          )
        }
      />
      {!hideActions && (
        <GurmukhiKeyboard
          value={value}
          active={isKeyboardOpen}
          onKeyClick={onChange}
          onClose={() => setIsKeyboardOpen(false)}
          className="gurmukhi-search-input__keyboard"
        />
      )}
    </div>
  );
};

export default GurmukhiSearchInput;
