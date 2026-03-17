import React from 'react';
import Link from 'next/link';
import { Icon } from '@sikhi-ui/core';

import { ACTIONS, clickEvent } from '@/util/analytics';
import { toShabadURL } from '@/util';

import TwitterIcon from '@/components/Icons/Twitter';
import ClipboardIcon from '@/components/Icons/Clipboard';
import ExternalLinkIcon from '@/components/Icons/ExternalLink';
import FacebookIcon from '@/components/Icons/Facebook';

export const supportedActions = ['favourite', 'openShabad', 'copy', 'tweet', 'facebook'];

const openShabad = () =>
  clickEvent({
    action: ACTIONS.LINE_SHARER,
    label: ' open-shabad',
  });

export interface IBaaniLineActionsProps {
  shabad: {
    id: string | number;
    shabadid: string;
  };
  disabledActions: string[];
  isFavourite?: boolean;
  onFavouriteClick?: () => void;
  onCopyClick: () => void;
  onTweetClick: () => void;
  onFacebookClick: () => void;
}

const BaaniLineActions: React.FC<IBaaniLineActionsProps> = React.memo(({
  shabad,
  disabledActions = [],
  isFavourite = false,
  onFavouriteClick,
  onCopyClick,
  onTweetClick,
  onFacebookClick,
}) => {
  const actions: Record<string, React.ReactNode> = {
    favourite: (
      <a
        key="favourite"
        className={`favourite${isFavourite ? ' favourite--active' : ''}`}
        onClick={onFavouriteClick}
        role="button"
        aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
        title={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
      >
        <Icon name={isFavourite ? 'star-solid' : 'star'} className="sui-icon--base" />
      </a>
    ),
    openShabad: (
      <Link
        key={0}
        role="button"
        aria-label="Go to Shabad"
        title="Go to Shabad"
        onClick={openShabad}
        href={toShabadURL({ shabad })}
      >
        <ExternalLinkIcon />
      </Link>
    ),
    copy: (
      <a
        key={1}
        className="copy"
        onClick={onCopyClick}
        role="button"
        aria-label="Copy to clipboard"
        title="Copy to clipboard"
      >
        <ClipboardIcon />
      </a>
    ),
    facebook: (
      <a
        key={3}
        className="facebook"
        onClick={onFacebookClick}
        role="button"
        aria-label="Share on facebook"
        title="Share on facebook"
      >
        <FacebookIcon />
      </a>
    ),
    tweet: (
      <a
        key={4}
        className="twitter"
        onClick={onTweetClick}
        role="button"
        aria-label="Tweet this line"
        title="Tweet this line"
      >
        <TwitterIcon />
      </a>
    ),
  };

  return (
    <div className="share">
      {supportedActions
        .filter(e => !disabledActions.includes(e))
        .map(action => actions[action])}
    </div>
  );
});

BaaniLineActions.displayName = 'BaaniLineActions';

export default BaaniLineActions;
