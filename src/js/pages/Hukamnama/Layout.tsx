import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useRouter } from 'next/navigation';
import { TEXTS } from '@/constants';
import { pageView } from '@/util/analytics';
import ShabadContent from '@/components/ShabadContent';
import { getHukamnama } from '@/util/index';
import GenericError, { BalpreetSingh } from '@/components/GenericError';
import { ROUTES } from '@/routes';
import HukamnamaSkeleton from './HukamnamaSkeleton';

export const Stub = () => <HukamnamaSkeleton />;

const Layout = ({ data }: { data: { error?: unknown; data?: { errorDescription?: string }; shabads?: unknown; date?: unknown; [key: string]: unknown } }) => {
  const [error] = useState(data.error);

  useEffect(() => {
    pageView(ROUTES.HUKAMNAMA);
  }, []);

  let shabad;
  if (!error) {
    shabad = getHukamnama(data);
  }

  return error ? (
    <GenericError
      title={data.data?.errorDescription}
      description={
        <React.Fragment>
          {TEXTS.HUKAMNAMA_NOT_FOUND_DESCRIPTION}{' '}
          <GoBackButton />
        </React.Fragment>
      }
      image={BalpreetSingh}
    />
  ) : (
    <ShabadContent
      gurbani={shabad.verses}
      info={shabad.shabadInfo}
      nav={{ ...shabad.nav, current: shabad.expandedDate }}
      random={false}
      type='hukamnama'
      source={shabad.shabadInfo.source}
    />
  );
};

Layout.propTypes = {
  data: PropTypes.object.isRequired,
};

export default Layout;

const GoBackButton = () => {
  const router = useRouter();
  return (
    <button id="error-link" onClick={() => router.back()}>
      Click here to go back to previous hukamnama
    </button>
  );
};
