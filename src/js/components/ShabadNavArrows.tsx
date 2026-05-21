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
    variant="plain"
    mode="icon"
    shape="circle"
    className="shabad-nav-arrow"
    onClick={onPrevious}
    disabled={!hasPrevious}
    aria-label={previousLabel}
    leftIcon={<Icon name="chevrons-left-solid" className="sui-icon--md" />}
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
    variant="plain"
    mode="icon"
    shape="circle"
    className="shabad-nav-arrow"
    onClick={onNext}
    disabled={!hasNext}
    aria-label={nextLabel}
    rightIcon={<Icon name="chevrons-right-solid" className="sui-icon--md" />}
  >
    Next
  </PrimaryButton>
);
