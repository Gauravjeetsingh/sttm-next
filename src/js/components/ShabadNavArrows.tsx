import React from 'react';
import { PrimaryButton, Icon } from '@sikhi-ui/core';

interface ShabadNavArrowsProps {
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  previousLabel?: string;
  nextLabel?: string;
}

export const ShabadNavArrowLeft: React.FC<Pick<ShabadNavArrowsProps, 'hasPrevious' | 'onPrevious' | 'previousLabel'>> = ({
  hasPrevious,
  onPrevious,
  previousLabel = 'Previous',
}) => (
  <PrimaryButton
    variant="ghost"
    mode="icon"
    shape="circle"
    size="sm"
    className="shabad-nav-arrow"
    onClick={onPrevious}
    disabled={!hasPrevious}
    aria-label={previousLabel}
    leftIcon={<Icon name="double-left-arrow" className="sui-icon--base" />}
  >
    Previous
  </PrimaryButton>
);

export const ShabadNavArrowRight: React.FC<Pick<ShabadNavArrowsProps, 'hasNext' | 'onNext' | 'nextLabel'>> = ({
  hasNext,
  onNext,
  nextLabel = 'Next',
}) => (
  <PrimaryButton
    variant="ghost"
    mode="icon"
    shape="circle"
    size="sm"
    className="shabad-nav-arrow"
    onClick={onNext}
    disabled={!hasNext}
    aria-label={nextLabel}
    rightIcon={<Icon name="double-right-arrow" className="sui-icon--base" />}
  >
    Next
  </PrimaryButton>
);
