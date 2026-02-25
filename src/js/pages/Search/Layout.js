import React, { useEffect } from 'react';
import { Redirect } from 'react-router-dom';
import { connect } from 'react-redux';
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
import Controls, { supportedMedia } from '../../components/Controls';
import GenericError, { SachKaur } from '../../components/GenericError';
import SearchResults from '../../components/SearchResults/SearchResults';
import Breadcrumb from '@/components/Breadcrumb';

export function Stub() {
  return <div className="spinner" />;
}

const Layout = ({ pages, offset, q, type, source, resultsCount, shabads, autoDetectGurmukhi, ...props }) => {
  const router = useRouter();

  useEffect(() => {
    pageView(toSearchURL({ q, type, source, offset, autoDetectGurmukhi }));
  }, []);

  const handlePageClick = (pageNumber) => {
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

  if (parseInt(resultsCount, 10) === 0) {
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
  if (parseInt(resultsCount, 10) === 1) {
    const [shabad] = shabads;
    return <Redirect to={toShabadURL({ shabad, q, type, source })} />;
  }

  return (
    <div className="row" id="content-root">
      <Breadcrumb links={[{ title: TEXTS.URIS.SEARCH_RESULTS }]} />
      <Controls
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

const stateToProps = (state) => state;

export default connect(stateToProps)(Layout);
