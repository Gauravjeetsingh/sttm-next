import React from 'react';
import Fetch, { type FetchState } from '../components/Fetch';
import { throwError } from '../util';
import { Stub } from './Search/Layout';

interface PageLoaderProps {
  url: string;
  /** Called with `loading` set while loading, then with the `data`. */
  children: (state: { loading: boolean; data: FetchState['data'] }) => React.ReactNode;
}

const PageLoader = ({ url, children }: PageLoaderProps) => {
  if (url) {
    return (
      <Fetch url={url}>
        {({ data, error, loading }) =>
          loading
            ? children({ loading, data: undefined })
            : error
              ? throwError("Can't load page", error)
              : children({ loading, data })
        }
      </Fetch>
    );
  }
  return <Stub />
};

export default PageLoader;
