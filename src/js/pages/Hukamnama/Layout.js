import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useRouter } from 'next/navigation';
import { TEXTS } from '@/constants';
import { pageView } from '@/util/analytics';
import ShabadContent from '@/components/ShabadContent';
import BreadCrumb from '@/components/Breadcrumb';
import { getHukamnama } from '@/util/index';
import GenericError, { BalpreetSingh } from '@/components/GenericError';
import { ROUTES } from '@/routes';

export const Stub = () => <div className="spinner" />;

const Layout = ({ data }) => {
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
      title={data.data.errorDescription}
      description={
        <React.Fragment>
          {TEXTS.HUKAMNAMA_NOT_FOUND_DESCRIPTION}{' '}
          <GoBackButton />
        </React.Fragment>
      }
      image={BalpreetSingh}
    />
  ) : (
      <div className="row" id="content-root">
        <BreadCrumb
          links={[{ title: TEXTS.HUKAMNAMA + ' | ' + shabad.expandedDate }]}
        />
        <ShabadContent
          gurbani={shabad.verses}
          info={shabad.shabadInfo}
          nav={{ ...shabad.nav, current: shabad.expandedDate }}
          random={false}
          type='hukamnama'
          source={shabad.shabadInfo.source}
        />
      </div>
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
