import React, { useEffect } from 'react';
import Link from 'next/link';
import { PrimaryButton, Icon } from '@khalisfoundation/sikhi-ui';
import { pageView } from '@/util/analytics';
import { TEXTS } from '@/constants';
import { ROUTES } from '@/routes';

const NotFound: React.FC = () => {
  const url = typeof window !== 'undefined' ? window.location.href : '';

  useEffect(() => {
    pageView(`/404?from=${url}`);
  }, []);

  return (
    <div className="not-found-page">
      <span className="not-found-page__code">404</span>
      <h2 className="not-found-page__title">{TEXTS.PAGE_NOT_FOUND_MESSAGE}</h2>
      <p className="not-found-page__desc">{TEXTS.URL_NOT_FOUND(url)}</p>
      <div className="not-found-page__actions">
        <Link href={ROUTES.HOME}>
          <PrimaryButton size="sm">
            <Icon name="search" className="sui-icon--sm" />
            Search Gurbani
          </PrimaryButton>
        </Link>
        <Link href={ROUTES.SUNDAR_GUTKA}>
          <PrimaryButton variant="outline" size="sm">
            <Icon name="sundar-gutka" className="sui-icon--sm" />
            Sundar Gutka
          </PrimaryButton>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
