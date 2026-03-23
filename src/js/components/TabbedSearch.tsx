import React, { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { FatehTabs, FatehTabList, FatehTab, FatehTabPanel, Icon } from '@sikhi-ui/core';
import { AskKhalisAI } from '@/components/Modals/AskKhalisAI';
import SearchForm from '@/components/SearchForm';
import SearchBarGroup from '@/components/SearchBarGroup';
import { setSearchTabIndex } from '@/features/search/searchSlice';
import { clickEvent, ACTIONS } from '@/util/analytics';
import { SEARCH_TYPES, DEFAULT_SEARCH_TYPE } from '@/constants';

interface TabbedSearchProps {
  /** Pre-fill the search query */
  defaultQuery?: string;
  /** Pre-fill search type */
  defaultType?: number;
  /** Pre-fill source */
  defaultSource?: string;
  /** Pre-fill writer */
  defaultWriter?: string;
  /** Pre-fill raag */
  defaultRaag?: string;
  /** Pre-fill autoDetectGurmukhi */
  defaultAutoDetectGurmukhi?: boolean;
  /** Force a specific tab (0 = search, 1 = AI) */
  forceTab?: number;
  /** Show filters expanded (no toggle) */
  showFilters?: boolean;
  /** Show full results link in autocomplete */
  isShowFullResults?: boolean;
  /** Render search bars in plain (no border/shadow) style */
  plain?: boolean;
  /** CSS class name */
  className?: string;
  /** Submit on filter change */
  submitOnChangeOf?: string[];
  /** Router history for navigation */
  history?: { push: (path: string) => void };
  /** Custom render for the search tab content */
  renderSearchTab?: (searchFormProps: any) => React.ReactNode;
  /** Compact mode — hides tabs, shows only search bar */
  compact?: boolean;
}

const TabbedSearch: React.FC<TabbedSearchProps> = ({
  defaultQuery = '',
  defaultType,
  defaultSource,
  defaultWriter,
  defaultRaag,
  defaultAutoDetectGurmukhi,
  forceTab,
  showFilters = false,
  isShowFullResults = false,
  plain = false,
  className,
  submitOnChangeOf,
  history,
  renderSearchTab,
  compact = false,
}) => {
  const dispatch = useDispatch();
  const searchTabIndex = useSelector((state: any) => state.search?.searchTabIndex ?? 0);
  const initializedRef = useRef(false);

  // Set initial tab on mount if forceTab is provided
  useEffect(() => {
    if (forceTab != null && !initializedRef.current) {
      initializedRef.current = true;
      dispatch(setSearchTabIndex(forceTab));
    }
  }, [forceTab, dispatch]);

  const activeTab = searchTabIndex;

  // If on Search Gurbani tab but URL type is ASK_A_QUESTION, use default search type
  const effectiveType = activeTab === 0 && defaultType === SEARCH_TYPES.ASK_A_QUESTION
    ? DEFAULT_SEARCH_TYPE
    : defaultType;

  const searchBar = (
    <SearchForm
      key={activeTab}
      defaultQuery={defaultQuery}
      defaultType={effectiveType}
      defaultSource={defaultSource}
      defaultWriter={defaultWriter}
      defaultRaag={defaultRaag}
      defaultAutoDetectGurmukhi={defaultAutoDetectGurmukhi}
      submitOnChangeOf={submitOnChangeOf}
    >
      {(searchFormProps: any) =>
        renderSearchTab ? (
          renderSearchTab(searchFormProps)
        ) : (
          <SearchBarGroup
            {...searchFormProps}
            history={history}
            className="search-bar-with-voice"
            plain={plain}
            enableFilters={!showFilters}
            isShowFullResults={isShowFullResults}
          />
        )
      }
    </SearchForm>
  );

  if (compact) {
    return <div className={className}>{searchBar}</div>;
  }

  return (
    <FatehTabs
      className={className || 'search-bar-container'}
      index={activeTab}
      onChange={(i: number) => {
        if (i === 1) clickEvent({ action: ACTIONS.ASK_TAB_SELECTED, label: `from_tab:${searchTabIndex}` });
        dispatch(setSearchTabIndex(i));
      }}
    >
      <div className="search-tab-header">
        <FatehTabList>
          <FatehTab>Search Gurbani</FatehTab>
          <FatehTab>Ask Khalis AI</FatehTab>
        </FatehTabList>
        <a
          href="https://support.khalisfoundation.org/support/solutions"
          target="_blank"
          rel="noopener noreferrer"
          className="search-help-link"
          aria-label="Help & Support"
          onClick={() => clickEvent({ action: ACTIONS.TOP_NAV_CLICKED, label: 'help_support' })}
        >
          <Icon name="question-circle-solid" className="sui-icon--base" />
        </a>
      </div>

      <FatehTabPanel>{searchBar}</FatehTabPanel>

      <FatehTabPanel>
        <AskKhalisAI
          className="search-bar-with-voice"
          plain={plain}
          defaultQuery={activeTab === 1 ? defaultQuery : ''}
          defaultSource={defaultSource}
          defaultWriter={defaultWriter}
          defaultRaag={defaultRaag}
        />
      </FatehTabPanel>
    </FatehTabs>
  );
};

export default TabbedSearch;
