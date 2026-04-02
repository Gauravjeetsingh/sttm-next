import React, { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useRouter } from 'next/navigation';

import {
  SOURCES,
  SEARCH_TYPES,
  TYPES,
  SOURCES_WITH_ANG,
  SOURCE_WRITER_FILTER,
  PLACEHOLDERS,
} from '../../constants';

import { unicode } from 'anvaad-js';
import { SearchBarWithVoice } from './SearchBarWithVoice';
import { SearchAutocomplete } from './SearchAutocomplete';
import { toSearchURL, getShabadList, reformatSearchTypes, clickEvent, errorEvent, ACTIONS } from '@/util';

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
  handleAutoDetectGurmukhiToggle,
  className,
  plain,
  enableFilters,
  isShowFullResults,
  onSuggestionSelect,
  disableDropdown,
}) => {
  const router = useRouter();
  const autocompleteRef = useRef(null);
  const [voiceError, setVoiceError] = useState(null);
  const filters = {
    type: {
      options: reformatSearchTypes(TYPES).map(({ type: label, value }) => ({
        value: String(value),
        label,
      })),
      position: 'left',
      defaultValue: String(SEARCH_TYPES.FIRST_LETTERS),
    },
    raag: {
      options: raags
        ?.map((r) => ({
          value: String(r.raagID),
          label: r.raagEnglish,
        })) || [],
      defaultValue: 'all',
    },
    source: {
      options: Object.entries(
        type === SEARCH_TYPES['ANG'] ? SOURCES_WITH_ANG : SOURCES
      ).map(([value, label]) => ({ value, label })),
      defaultValue: 'all',
    },
    writer: {
      options: writers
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
      defaultValue: 'all',
    },
  };

  const handleChange = (values) => {
    if (voiceError) setVoiceError(null);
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
    if (voiceError) setVoiceError(null);
    handleSubmit();
    router.push(toSearchURL({
      query: query.trim(),
      type,
      source,
      writer,
      raag,
      autoDetectGurmukhi,
    }));
  };

  const handleTranscriptionResult = (result) => {
    setVoiceError(null);
    clickEvent({ action: ACTIONS.VOICE_INPUT_SUCCEEDED, label: result.unicode });
    const searchType = SEARCH_TYPES.FIRST_LETTERS_ANYWHERE;
    if (type !== searchType) {
      handleSearchTypeChange({
        currentTarget: { value: searchType },
      });
    }
    setQueryAs(result.unicode)();
    // Auto-navigate to search results after voice transcription
    router.push(toSearchURL({
      query: result.unicode.trim(),
      type: searchType,
      source,
      writer,
      raag,
    }));
  };

  const handleTranscriptionError = (error) => {
    console.error('Transcription error:', error);
    setVoiceError(error);
    errorEvent({ action: ACTIONS.VOICE_INPUT_FAILED, label: error });
  };

  const typeInt = parseInt(type);
  const useEnglish = typeInt === SEARCH_TYPES.AUTO_DETECT
    ? !autoDetectGurmukhi
    : Boolean(PLACEHOLDERS[typeInt]?.[1]);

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
      error={voiceError}
      onMicClick={() => clickEvent({ action: ACTIONS.VOICE_INPUT_STARTED, label: 'search_tab' })}
      placeholder={!useEnglish && placeholder ? unicode(placeholder) : placeholder}
      inputProps={!useEnglish && query ? { value: unicode(query) } : undefined}
      onChange={handleChange}
      onSearch={handleSearch}
      onTranscriptionResult={handleTranscriptionResult}
      onTranscriptionError={handleTranscriptionError}
      enableKeyboard={isShowKeyboard || type === SEARCH_TYPES.AUTO_DETECT}
      showMatras={type === SEARCH_TYPES.GURMUKHI_WORD}
      showLanguageToggle={type === SEARCH_TYPES.AUTO_DETECT}
      isGurmukhi={type === SEARCH_TYPES.AUTO_DETECT ? autoDetectGurmukhi : isShowKeyboard}
      onLanguageToggle={handleAutoDetectGurmukhiToggle ? () => handleAutoDetectGurmukhiToggle() : undefined}
      keyboardHelpLink="/help#keyboard"
      onReset={handleReset}
      dropdown={
        disableDropdown ? undefined : (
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
        )
      }
      onDropdownClose={disableDropdown ? undefined : () => autocompleteRef.current?.close()}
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
  className: PropTypes.string,
  plain: PropTypes.bool,
  enableFilters: PropTypes.bool,
  isShowFullResults: PropTypes.bool,
  onSuggestionSelect: PropTypes.func,
  disableDropdown: PropTypes.bool,
};

export default SearchBarGroup;
