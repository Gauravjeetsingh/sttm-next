import React, { useRef } from 'react';
import PropTypes from 'prop-types';

import {
  SOURCES,
  SEARCH_TYPES,
  TYPES,
  SOURCES_WITH_ANG,
  SOURCE_WRITER_FILTER,
  PLACEHOLDERS,
} from '../constants';

import { SearchBarWithVoice } from '@/components/SearchBarWithVoice';
import { SearchAutocomplete } from '@/components/SearchAutocomplete';
import { toSearchURL, getShabadList, reformatSearchTypes } from '@/util';

const SearchBarGroup = ({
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
  history,
  className,
  plain,
  enableFilters,
  isShowFullResults,
  onSuggestionSelect,
}) => {
  const autocompleteRef = useRef(null);
  const filters = {
    type: reformatSearchTypes(TYPES).map(({ type: label, value }) => ({
      value: String(value),
      label,
    })),
    raag: raags
      ?.map((r) => ({
        value: String(r.raagID),
        label: r.raagEnglish,
      })) || [],
    source: Object.entries(
      type === SEARCH_TYPES['ANG'] ? SOURCES_WITH_ANG : SOURCES
    ).map(([value, label]) => ({ value, label })),
    writer: writers
      ?.filter((e) =>
        source === 'G' || source === 'A'
          ? !SOURCE_WRITER_FILTER[source].includes(e.writerID)
          : source !== 'all'
            ? SOURCE_WRITER_FILTER[source].includes(e.writerID)
            : true
      )
      .map((w) => ({
        value: String(w.writerID),
        label: w.writerEnglish,
      })) || [],
  };

  const handleChange = (values) => {
    if (values.query !== query) {
      setQueryAs(values.query || '')();
    }
    if (values.type !== String(type)) {
      handleSearchTypeChange({
        currentTarget: { value: values.type },
      });
    }
    if (values.source !== String(source)) {
      handleSearchSourceChange({
        target: { value: values.source },
      });
    }
    if (values.writer !== String(writer)) {
      handleSearchWriterChange({
        target: { value: values.writer },
      });
    }
    if (values.raag !== String(raag)) {
      handleSearchRaagChange({
        target: { value: values.raag },
      });
    }
  };

  const handleSearch = () => {
    if (!query || !query.trim()) return;

    handleSubmit();
    history.push(toSearchURL({
      query: query.trim(),
      type,
      source,
      writer,
      raag,
      autoDetectGurmukhi,
    }));
  };

  const handleTranscriptionResult = (result) => {
    if (type !== SEARCH_TYPES.FIRST_LETTERS_ANYWHERE) {
      handleSearchTypeChange({
        currentTarget: { value: SEARCH_TYPES.FIRST_LETTERS_ANYWHERE },
      });
    }
    setQueryAs(result.unicode)();
  };

  const handleTranscriptionError = (error) => {
    console.error('Transcription error:', error);
  };

  const typeInt = parseInt(type);
  const useEnglish = typeInt === SEARCH_TYPES.AUTO_DETECT
    ? !autoDetectGurmukhi
    : Boolean(PLACEHOLDERS[typeInt]?.[1]);
  const gurmukhiInputStyle = useEnglish ? undefined : { fontFamily: 'gurmukhi_heavy' };

  return (
    <SearchBarWithVoice
      className={className}
      plain={plain}
      enableFilters={enableFilters}
      values={{
        query,
        type: String(type),
        source: String(source),
        writer: String(writer),
        raag: String(raag),
      }}
      filters={filters}
      placeholder={placeholder}
      inputProps={{ style: gurmukhiInputStyle }}
      onChange={handleChange}
      onSearch={handleSearch}
      onTranscriptionResult={handleTranscriptionResult}
      onTranscriptionError={handleTranscriptionError}
      enableKeyboard={isShowKeyboard}
      showMatras={type === SEARCH_TYPES.GURMUKHI_WORD}
      showLanguageToggle={type === SEARCH_TYPES.AUTO_DETECT}
      keyboardHelpLink="/help#keyboard"
      onReset={handleReset}
      dropdown={
        <SearchAutocomplete
          ref={autocompleteRef}
          isShowFullResults={isShowFullResults}
          getSuggestions={getShabadList}
          searchOptions={{
            type: parseInt(type),
            source,
            writer,
            raag,
            isGurmukhi:
              parseInt(type) === SEARCH_TYPES.AUTO_DETECT && autoDetectGurmukhi,
          }}
          value={query}
          onSuggestionSelect={onSuggestionSelect}
        />
      }
      onDropdownClose={() => autocompleteRef.current?.close()}
    />
  );
};

SearchBarGroup.propTypes = {
  query: PropTypes.string,
  type: PropTypes.number,
  source: PropTypes.string,
  writer: PropTypes.number,
  writers: PropTypes.array,
  raag: PropTypes.string,
  raags: PropTypes.array,
  placeholder: PropTypes.string,
  isShowKeyboard: PropTypes.bool,
  setQueryAs: PropTypes.func,
  handleSearchSourceChange: PropTypes.func,
  handleSearchTypeChange: PropTypes.func,
  handleSearchWriterChange: PropTypes.func,
  handleSearchRaagChange: PropTypes.func,
  handleSubmit: PropTypes.func,
  handleReset: PropTypes.func,
  autoDetectGurmukhi: PropTypes.bool,
  history: PropTypes.shape({ push: PropTypes.func }).isRequired,
  className: PropTypes.string,
  plain: PropTypes.bool,
  enableFilters: PropTypes.bool,
  isShowFullResults: PropTypes.bool,
  onSuggestionSelect: PropTypes.func,
};

export default SearchBarGroup;
