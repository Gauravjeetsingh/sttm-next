import React from 'react';

interface BetaBadgeProps {
  /** Menu badges are decorative so they do not change the action's name. */
  ariaHidden?: boolean;
}

export const BetaBadge: React.FC<BetaBadgeProps> = ({ ariaHidden = false }) => (
  <span className="feature-beta-badge" aria-hidden={ariaHidden || undefined}>
    Beta
  </span>
);

export default BetaBadge;
