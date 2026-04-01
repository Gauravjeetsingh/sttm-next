import React from 'react';
import { buildApiUrl } from '@sttm/banidb';
import PageLoader from '../PageLoader';
import PropTypes from 'prop-types';
import Layout, { Stub } from './Layout';

const Hukamnama = ({ date }) => {
  const url = buildApiUrl({ hukam: date, API_URL: process.env.API_URL });

  return (
    <PageLoader url={url}>
      {({ loading, data }) => (loading ? <Stub /> : <Layout data={data} />)}
    </PageLoader>
  );
};

Hukamnama.propTypes = {
  date: PropTypes.string,
};

export default Hukamnama;
