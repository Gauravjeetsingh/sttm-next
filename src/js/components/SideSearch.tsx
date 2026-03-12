import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { FatehTabs, FatehTabList, FatehTab, FatehTabPanel } from '@sikhi-ui/core';

import SearchForm from '@/components/SearchForm';
import SearchBarGroup from '@/components/SearchBarGroup';
import { AskKhalisAI } from '@/components/Modals/AskKhalisAI';
import { setSearchTabIndex } from '@/features/search/searchSlice';

interface SideSearchProps {
  history: { push: (path: string) => void };
}

export const SideSearch: React.FC<SideSearchProps> = ({ history }) => {
  const dispatch = useDispatch();
  const searchTabIndex = useSelector((state: any) => state.search?.searchTabIndex ?? 0);

  return (
    <SearchForm>
      {({
        query,
        type,
        source,
        writer,
        writers,
        raag,
        raags,
        placeholder,
        isShowKeyboard,
        setQueryAs,
        handleSearchSourceChange,
        handleSearchTypeChange,
        handleSearchWriterChange,
        handleSearchRaagChange,
        handleSubmit,
        handleReset,
        autoDetectGurmukhi,
        handleAutoDetectGurmukhiToggle,
      }: any) => (
        <div className="side-search">
          <FatehTabs className="search-bar-container" index={searchTabIndex} onChange={(i: number) => dispatch(setSearchTabIndex(i))}>
            <FatehTabList>
              <FatehTab>Search Gurbani</FatehTab>
              <FatehTab>Ask Khalis AI</FatehTab>
            </FatehTabList>

            <FatehTabPanel>
              <SearchBarGroup
                {...{
                  query,
                  type,
                  source,
                  writer,
                  writers,
                  raag,
                  raags,
                  placeholder,
                  isShowKeyboard,
                  setQueryAs,
                  handleSearchSourceChange,
                  handleSearchTypeChange,
                  handleSearchWriterChange,
                  handleSearchRaagChange,
                  handleSubmit,
                  handleReset,
                  autoDetectGurmukhi,
                  handleAutoDetectGurmukhiToggle,
                }}
                history={history}
                plain
                enableFilters
              />
            </FatehTabPanel>

            <FatehTabPanel>
              <AskKhalisAI plain />
            </FatehTabPanel>
          </FatehTabs>

          <div className="side-search-content">Coming Soon</div>
        </div>
      )}
    </SearchForm>
  );
};
