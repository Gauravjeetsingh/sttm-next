import React from 'react';
import { PrimaryButton } from '@khalisfoundation/sikhi-ui';
import _SearchForm from '@/components/Search/SearchForm';
import SearchBarGroup from '@/components/Search/SearchBarGroup';
import type { ShabadListItem } from '@/util/shabad/get-shabad-list';
import { CustomShabadData } from './shortcut-types';
import { clickEvent, ACTIONS } from '@/util/analytics';

// SearchForm uses PropTypes with defaultProps; TS infers required props too strictly
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SearchForm = _SearchForm as unknown as React.ComponentType<{ children: (props: any) => React.ReactNode }>;

interface ShabadSearchPanelProps {
  onAddShabad: (data: CustomShabadData) => void;
}

const POPULAR_SHABADS: CustomShabadData[] = [
  { shabadId: 1, verseId: 1, title: 'ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ' },
  { shabadId: 2891, verseId: 32785, title: 'ਸੋ ਦਰੁ ਰਾਗੁ ਆਸਾ ਮਹਲਾ ੧' },
  { shabadId: 3993, verseId: 47461, title: 'ਸਲੋਕੁ ਮਹਲਾ ੯' },
  { shabadId: 2556, verseId: 28984, title: 'ਗਉੜੀ ਕੀ ਵਾਰ ਮਹਲਾ ੪' },
];

const noopHistory = { push: () => { } };

export const ShabadSearchPanel = ({ onAddShabad }: ShabadSearchPanelProps) => {
  const handleSuggestionSelect = (suggestion: ShabadListItem) => {
    const verse = suggestion.verse || suggestion.pankti;
    const title =
      verse.length > 40
        ? verse.slice(0, 40) + '...'
        : verse;
    clickEvent({ action: ACTIONS.ADD_SHABAD_SELECTED_SHORTCUT, label: `shabad_id:${suggestion.shabadId},source:search` });
    onAddShabad({
      shabadId: suggestion.shabadId as number,
      verseId: suggestion.verseId as number,
      title,
    });
  };

  return (
    <div className="shortcut-search-panel">
      <p className="suggestion-list__title">
        Add Shabads
      </p>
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
        }) => (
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
            handleSubmit={handleSubmit}
            handleReset={handleReset}
            autoDetectGurmukhi={autoDetectGurmukhi}
            handleAutoDetectGurmukhiToggle={handleAutoDetectGurmukhiToggle}
            history={noopHistory}
            wrapperVariant="default"
            onSuggestionSelect={handleSuggestionSelect}
          />
        )}
      </SearchForm>

      <div className="suggestion-list">
        <p className="suggestion-list__title">
          Popular Shabads
        </p>
        <div className="suggestion-list__list">
          {POPULAR_SHABADS.map((shabad) => (
            <PrimaryButton
              key={shabad.shabadId}
              size='xs'
              variant="plain"
              className="suggestion-list__button"
              onClick={() => {
                clickEvent({ action: ACTIONS.ADD_SHABAD_SELECTED_SHORTCUT, label: `shabad_id:${shabad.shabadId},source:popular` });
                onAddShabad(shabad);
              }}
            >
              {shabad.title}
            </PrimaryButton>
          ))}
        </div>
      </div>
    </div>
  );
};
