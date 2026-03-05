import React from 'react';
import { useSelector } from 'react-redux';
import TopBarSearch from './TopBarSearch';

interface SearchSidePanelProps {
  defaultQuery?: string;
}

const SearchSidePanel: React.FC<SearchSidePanelProps> = ({ defaultQuery }) => {
  const isOpen = useSelector((state: { isSearchPanelOpen: boolean }) => state.isSearchPanelOpen);

  return (
    <aside className={`search-side-panel ${isOpen ? 'search-side-panel--open' : ''}`}>
      <div className="search-side-panel__inner">
        <TopBarSearch defaultQuery={defaultQuery} isHome={false} />
      </div>
    </aside>
  );
};

export default SearchSidePanel;
