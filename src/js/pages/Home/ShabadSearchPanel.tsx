import React from 'react';
import { PrimaryButton } from '@sikhi-ui/core';
import _SearchForm from '@/components/SearchForm';
import SearchBarGroup from '@/components/SearchBarGroup';
import { Suggestion } from '@/components/SearchAutocomplete';
import { CustomShabadData } from './shortcut-types';
import { clickEvent, ACTIONS } from '@/util/analytics';
import { ROUTES } from '@/routes';

// SearchForm uses PropTypes with defaultProps; TS infers required props too strictly
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SearchForm = _SearchForm as unknown as React.ComponentType<{ children: (props: any) => React.ReactNode }>;

interface ShabadSearchPanelProps {
  onAddShabad: (data: CustomShabadData) => void;
}

const POPULAR_SHABADS: CustomShabadData[] = [
  { shabadId: 1, title: 'ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ', url: `${ROUTES.SHABAD}?id=1` },
  { shabadId: 2891, title: 'ਸੋ ਦਰੁ ਰਾਗੁ ਆਸਾ ਮਹਲਾ ੧', url: `${ROUTES.SHABAD}?id=2891` },
  { shabadId: 3993, title: 'ਸਲੋਕੁ ਮਹਲਾ ੯', url: `${ROUTES.SHABAD}?id=3993` },
  { shabadId: 2556, title: 'ਗਉੜੀ ਕੀ ਵਾਰ ਮਹਲਾ ੪', url: `${ROUTES.SHABAD}?id=2556` },
];

const noopHistory = { push: () => { } };

export const ShabadSearchPanel = ({ onAddShabad }: ShabadSearchPanelProps) => {
  const handleSuggestionSelect = (suggestion: Suggestion) => {
    const verse = suggestion.verse || suggestion.pankti;
    const title =
      verse.length > 40
        ? verse.slice(0, 40) + '...'
        : verse;
    clickEvent({ action: ACTIONS.ADD_SHABAD_SELECTED_SHORTCUT, label: `shabad_id:${suggestion.shabadId},source:search` });
    onAddShabad({
      shabadId: suggestion.shabadId,
      title,
      url: suggestion.url,
    });
  };

  return (
    <>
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
            plain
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
    </>
  );
};
