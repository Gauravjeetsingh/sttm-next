import React from 'react';
import PropTypes from 'prop-types';
import Fetch from '../components/Fetch';
import { throwError } from '../util';
import { Stub } from './Search/Layout';

const PageLoader = ({ url, children }) => {
  if (url) {
    return (
      <Fetch url={url}>
        {({ data, error, loading }) =>
          loading
            ? children({ loading })
            : error
              ? throwError("Can't load page", error)
              : children({ data })
        }
      </Fetch>
    );
  }
  return <Stub />
};

PageLoader.propTypes = {
  url: PropTypes.string.isRequired,
  children: PropTypes.func.isRequired,
};

export default PageLoader;
