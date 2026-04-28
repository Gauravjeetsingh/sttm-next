import React from 'react';
import PropTypes from 'prop-types';
import { buildApiUrl } from '@sttm/banidb';
import { TEXTS, SEARCH_TYPES } from '../../constants';
import PageLoader from '../PageLoader';

import GenericError, { SachKaur } from '../../components/GenericError';
import Pagination from '../../components/Pagination';
import { Stub } from '../../pages/Search/Layout';
import Larivaar from '../../components/Larivaar';
import { getHighlightIndices } from '../../util';

import {
  getUnicodeVerse,
  getShabadId,
  getVerseId,
  getGurmukhiVerse,
} from '@/util/api/shabad';

export default class ControllerSearch extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      offset: props.searchData.offset || 0,
    };
  }

  static propTypes = {
    searchData: PropTypes.object,
    socket: PropTypes.object,
    controllerPin: PropTypes.number,
    onShabadOpen: PropTypes.func,
  };

  handlePageClick = (e) => {
    this.setState({ offset: e });
  };

  onShabadClick = (shabadId, verseId, gurmukhi) => {
    const prevSlide = document.querySelector('.active-slide');
    prevSlide && prevSlide.classList.remove('active-slide');

    this.props.socket.emit('data', {
      host: 'sttm-web',
      type: 'shabad',
      pin: this.props.controllerPin,
      shabadId,
      verseId,
      gurmukhi,
    });
    this.props.onShabadOpen?.(shabadId, verseId);
  };

  render() {
    const { offset } = this.state;
    const { searchData } = this.props;
    const { query, type, source } = searchData;

    if (query === '') {
      return (
        <GenericError
          title={TEXTS.EMPTY_QUERY}
          description={TEXTS.EMPTY_QUERY_DESCRIPTION}
          image={SachKaur}
        />
      );
    }

    const apiParams = { q: query, type, source, offset, API_URL: process.env.API_URL };
    if (type === SEARCH_TYPES.AUTO_DETECT && searchData.isGurmukhi) {
      apiParams.isGurmukhi = 1;
    }
    const url = encodeURI(buildApiUrl(apiParams));

    return (
      <PageLoader url={url}>
        {({ loading, data }) => {
          if (loading || data === undefined) return <Stub />;
          if (!data.resultsInfo) return null;

          const { resultsInfo, verses } = data;
          const results = verses.map((shabad) => {
            const highlightIndex = getHighlightIndices(
              shabad.verse.gurmukhi,
              query,
              type
            );

            return (
              <li
                className="search-result"
                key={shabad.verseId}
                onClick={() => {
                  this.onShabadClick(
                    getShabadId(shabad),
                    getVerseId(shabad),
                    getGurmukhiVerse(shabad)
                  );
                }}
              >
                <Larivaar
                  key={shabad.id}
                  larivaarAssist={false}
                  enable={false}
                  unicode={false}
                  highlightIndex={highlightIndex}
                  query={query}
                >
                  {getUnicodeVerse(shabad)}
                </Larivaar>
              </li>
            );
          });

          return (
            <React.Fragment>
              <ul> {results} </ul>
              <Pagination
                currentPage={this.state.offset || 1}
                pages={Array.from(
                  Array(parseInt(resultsInfo.pages.totalPages)),
                  (_, i) => i + 1
                )}
                onPageClick={this.handlePageClick}
              />
            </React.Fragment>
          );
        }}
      </PageLoader>
    );
  }
}
