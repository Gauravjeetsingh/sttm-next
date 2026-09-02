import React from 'react';
import type { SearchBarProps } from '@khalisfoundation/sikhi-ui';
import SearchForm from '../../components/Search/SearchForm';
import SearchBarGroup from '../../components/Search/SearchBarGroup';
import { SEARCH_TYPES } from '../../constants';

interface SearchData {
  query: string;
  type: number;
  source: string;
  writer: string;
  raag: string;
  offset: number;
  isGurmukhi?: boolean;
}

interface SearchInputProps {
  onSearch: (data: SearchData) => void;
  wrapperVariant?: SearchBarProps['wrapperVariant'];
  density?: SearchBarProps['density'];
}

interface SearchFormRenderProps {
  query: string;
  type: number;
  source: string;
  writer: string;
  writers: { writerID: number | string; writerEnglish: string }[];
  raag: string;
  raags: { raagID: number | string; raagEnglish: string }[];
  placeholder: string;
  isShowKeyboard: boolean;
  setQueryAs: (value: string) => () => void;
  handleSearchSourceChange: (e: { target: { value: string } }) => void;
  handleSearchTypeChange: (e: { currentTarget: { value: string | number } }) => void;
  handleSearchWriterChange: (e: { target: { value: string } }) => void;
  handleSearchRaagChange: (e: { target: { value: string } }) => void;
  handleReset: (e: React.SyntheticEvent) => void;
  autoDetectGurmukhi: boolean;
  handleAutoDetectGurmukhiToggle: () => void;
}

const SearchInput: React.FC<SearchInputProps> = ({ onSearch, wrapperVariant, density }) => {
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
        handleReset,
        autoDetectGurmukhi,
        handleAutoDetectGurmukhiToggle,
      }: SearchFormRenderProps) => (
        <SearchBarGroup
          query={query}
          type={type}
          source={source}
          writer={writer}
          writers={writers}
          raag={raag}
          raags={raags}
          placeholder={placeholder}
          isShowKeyboard={isShowKeyboard}
          setQueryAs={setQueryAs}
          handleSearchSourceChange={handleSearchSourceChange}
          handleSearchTypeChange={handleSearchTypeChange}
          handleSearchWriterChange={handleSearchWriterChange}
          handleSearchRaagChange={handleSearchRaagChange}
          handleReset={handleReset}
          autoDetectGurmukhi={autoDetectGurmukhi}
          handleAutoDetectGurmukhiToggle={handleAutoDetectGurmukhiToggle}
          wrapperVariant={wrapperVariant}
          density={density}
          disableDropdown
          preventNavigation
          handleSubmit={() => {
            if (!query?.trim()) return;
            const searchData: SearchData = {
              query: query.trim(),
              type,
              source,
              writer,
              raag,
              offset: 0,
            };
            if (type === SEARCH_TYPES.AUTO_DETECT && autoDetectGurmukhi) {
              searchData.isGurmukhi = true;
            }
            onSearch(searchData);
          }}
        />
      )}
    </SearchForm>
  );
};

export default SearchInput;
