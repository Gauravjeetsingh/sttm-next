import React from 'react';
import { FatehTabs, FatehTabList, FatehTab, FatehTabPanel } from '@sikhi-ui/components';

import SearchForm from '@/components/SearchForm';
import SearchBarGroup from '@/components/SearchBarGroup';
import { AskKhalisAI } from '@/components/Modals/AskKhalisAI';

interface SideSearchProps {
  history: { push: (path: string) => void };
}

export const SideSearch: React.FC<SideSearchProps> = ({ history }) => {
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
      }) => (
        <div className="side-search">
          <FatehTabs className="search-bar-container" defaultIndex={0}>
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
