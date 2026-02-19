import React from 'react';
import PropTypes from 'prop-types';
import {
  SEARCH_TYPES,
  DEFAULT_SEARCH_SOURCE,
  DEFAULT_SEARCH_TYPE,
  DEFAULT_SEARCH_WRITER,
  DEFAULT_SEARCH_RAAG,
  LOCAL_STORAGE_KEY_FOR_SEARCH_SOURCE,
  LOCAL_STORAGE_KEY_FOR_SEARCH_TYPE,
  LOCAL_STORAGE_KEY_FOR_SEARCH_WRITER,
  LOCAL_STORAGE_KEY_FOR_SEARCH_RAAG,
  LOCAL_STORAGE_KEY_FOR_AUTO_DETECT_GURMUKHI,
} from '../constants';

import SearchForm from './SearchForm';
import SearchBarGroup from './SearchBarGroup';

import {
  toSearchURL,
  getQueryParams,
  getNumberFromLocalStorage,
  getBooleanFromLocalStorage,
} from '@/util';

const TopBarSearch = ({ defaultQuery, isHome, isAng, history }) => {
  const {
    source: defaultSource = null,
    type: defaultType = isAng ? SEARCH_TYPES.ANG.toString() : null,
    writer: defaultWriter = DEFAULT_SEARCH_WRITER,
    raag: defaultRaag = DEFAULT_SEARCH_RAAG,
    autoDetectGurmukhi: defaultAutoDetectGurmukhi = getBooleanFromLocalStorage(
      LOCAL_STORAGE_KEY_FOR_AUTO_DETECT_GURMUKHI,
      false
    ),
  } = getQueryParams(location.search);

  const isAskGurbaniBotSearchType =
    Number(defaultType) === SEARCH_TYPES['ASK_A_QUESTION'];

  const key = `${defaultQuery}${defaultSource}${defaultType}${defaultWriter}${defaultRaag}`;

  const handleFormSubmit = (data) => {
    history.push(toSearchURL(data));
  };

  return (
    <SearchForm
      key={key}
      defaultQuery={
        isAskGurbaniBotSearchType
          ? ''
          : defaultQuery && decodeURIComponent(defaultQuery)
      }
      defaultSource={
        isAskGurbaniBotSearchType
          ? localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SEARCH_SOURCE) ||
            DEFAULT_SEARCH_SOURCE
          : defaultSource
      }
      defaultType={
        isAskGurbaniBotSearchType
          ? getNumberFromLocalStorage(
              LOCAL_STORAGE_KEY_FOR_SEARCH_TYPE,
              DEFAULT_SEARCH_TYPE
            )
          : Number(defaultType)
      }
      defaultWriter={
        isAskGurbaniBotSearchType
          ? localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SEARCH_WRITER) ||
            DEFAULT_SEARCH_WRITER
          : Number(defaultWriter)
      }
      defaultRaag={
        isAskGurbaniBotSearchType
          ? localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SEARCH_RAAG) ||
            DEFAULT_SEARCH_RAAG
          : defaultRaag
      }
      defaultAutoDetectGurmukhi={defaultAutoDetectGurmukhi}
      submitOnChangeOf={['type', 'source', 'writer', 'raag']}
      onSubmit={handleFormSubmit}
    >
      {(searchFormProps) => {
        const isSearchPageRoute = location.pathname.includes('search');

        return (
          <div className="top-bar-menu">
            <div id="responsive-menu">
              <div className="top-bar-left">
                {!isHome && (
                  <div className="header-search-wrapper">
                    <SearchBarGroup
                      {...searchFormProps}
                      history={history}
                      className="header-search-bar"
                      plain
                      enableFilters
                      isShowFullResults={
                        !isSearchPageRoute ||
                        decodeURI(defaultQuery) !== searchFormProps.query
                      }
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }}
    </SearchForm>
  );
};

TopBarSearch.propTypes = {
  defaultQuery: PropTypes.string,
  isHome: PropTypes.bool,
  isAng: PropTypes.bool,
  history: PropTypes.shape({ push: PropTypes.func }),
};

export default TopBarSearch;
