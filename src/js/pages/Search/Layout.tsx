import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';

import Pagination from '../../components/Pagination';
import { toShabadURL, toSearchURL } from '../../util';
import { TYPES, SOURCES, PLACEHOLDERS, TEXTS } from '../../constants';
import {
  ACTIONS,
  pageView,
  errorEvent,
  clickEvent,
} from '../../util/analytics';
import ShabadToolbar, { supportedMedia } from '../../components/ShabadToolbar';
import GenericError, { SachKaur } from '../../components/GenericError';
import SearchResults from '../../components/SearchResults/SearchResults';
import Breadcrumb from '@/components/Breadcrumb';

export function Stub() {
  return <div className="spinner" />;
}

interface LayoutProps {
  pages: number;
  offset: number;
  q: string;
  type: number;
  source: string;
  resultsCount: number | string;
  shabads: any[];
  autoDetectGurmukhi?: boolean;
  [key: string]: any;
}

const Layout: React.FC<LayoutProps> = ({ pages, offset, q, type, source, resultsCount, shabads, autoDetectGurmukhi, ...props }) => {
  const router = useRouter();

  useEffect(() => {
    pageView(toSearchURL({ q, type, source, offset, autoDetectGurmukhi }));
  }, []);

  const handlePageClick = (pageNumber: number) => {
    if (pageNumber === offset) {
      return;
    }

    clickEvent({ action: TEXTS.OPEN_PAGE, label: pageNumber });
    window.scrollTo(0, 0);

    router.push(toSearchURL({
      query: q,
      type,
      source,
      offset: pageNumber,
      autoDetectGurmukhi,
    }));
  };

  if (parseInt(String(resultsCount), 10) === 0) {
    const className = PLACEHOLDERS[type][1] === true ? '' : 'gurbani-font';

    errorEvent({
      action: ACTIONS.NO_RESULTS_FOUND,
      label: `q:${q},source:${source},type:${type}`,
    });

    return (
      <GenericError
        title={
          <>
            {TEXTS.NO_RESULTS_FOUND}{' '}
            <span className={className}>{`"${q}"`}</span>
          </>
        }
        description={
          <>
            {TEXTS.NO_RESULTS_FOUND_DESCRIPTION(SOURCES[source], TYPES[type])}
            <a
              href="https://support.khalisfoundation.org/support/home"
              rel="noopener"
              aria-label={TEXTS.HELP_SECTION}
            >
              {TEXTS.HELP_SECTION}
            </a>
            .
          </>
        }
        image={SachKaur}
      />
    );
  }

  // I'm feeling lucky
  if (parseInt(String(resultsCount), 10) === 1) {
    const [shabad] = shabads;
    router.replace(toShabadURL({ shabad, q, type, source }));
    return null;
  }

  return (
    <div className="row" id="content-root">
      <Breadcrumb links={[{ title: TEXTS.URIS.SEARCH_RESULTS }]} />
      <ShabadToolbar
        media={supportedMedia.filter(
          (m) => m === 'multiView' || m === 'settings' || m === 'random'
        )}
      />
      <SearchResults
        q={q}
        type={type}
        source={source}
        shabads={shabads}
        {...props}
      />

      <Pagination
        currentPage={offset}
        pages={pages}
        onPageClick={handlePageClick}
      />
    </div>
  );
};

export default Layout;
