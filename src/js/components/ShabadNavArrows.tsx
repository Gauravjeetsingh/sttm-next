import React from 'react';
import { PrimaryButton, Icon } from '@khalisfoundation/sikhi-ui';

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
    leftIcon={<Icon name="chevrons-left" className="sui-icon--base" />}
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
    rightIcon={<Icon name="chevrons-right" className="sui-icon--base" />}
  >
    Next
  </PrimaryButton>
);
