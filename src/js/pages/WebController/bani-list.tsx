import React, { useState } from 'react';
import { Icon, PrimaryButton, PrimaryInput, GurmukhiKeyboard } from '@sikhi-ui/core';
import { useSundarGutka } from '@/pages/SundarGutka/use-sundar-gutka';
import { sanitizeBaani } from '@/pages/SundarGutka/utils';

interface BaniListProps {
  socket: { emit: (event: string, payload: unknown) => void } | null;
  controllerPin: number;
  onBaniSelect?: (baniId: number) => void;
  query?: string;
  hideSearch?: boolean;
}

export const BaniList: React.FC<BaniListProps> = ({
  socket,
  controllerPin,
  onBaniSelect,
  query: queryProp,
  hideSearch = false,
}) => {
  const { baanies, isLoading } = useSundarGutka();
  const [internalQuery, setInternalQuery] = useState('');
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const query = queryProp ?? internalQuery;
  const setQuery = setInternalQuery;

  const handleBaniClick = (baniId: number) => {
    socket?.emit('data', {
      host: 'sttm-web',
      type: 'bani',
      baniId,
      pin: controllerPin,
    });
    onBaniSelect?.(baniId);
  };

  const filtered = query
    ? baanies?.filter((b) =>
      sanitizeBaani(b.transliteration).toLowerCase().includes(query.toLowerCase())
    )
    : baanies;

  return (
    <div className="bani-list">
      {!hideSearch && (
        <div className="bani-list__input-wrap">
          <PrimaryInput
            className="bani-list__search-input"
            placeholder="Search banis..."
            shape="circle"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rightActions={
              <>
                <PrimaryButton
                  variant="ghost"
                  mode="icon"
                  size="xs"
                  className="sui-gurmukhi-keyboard-toggle"
                  onClick={() => setIsKeyboardOpen((v) => !v)}
                  aria-label="Toggle Gurmukhi keyboard"
                >
                  <Icon name="keyboard" className="sui-icon--sm" />
                </PrimaryButton>
                <Icon name="search" className="sui-icon--sm bani-list__search-icon" />
              </>
            }
          />
          <GurmukhiKeyboard
            value={query}
            active={isKeyboardOpen}
            onKeyClick={setQuery}
            onClose={() => setIsKeyboardOpen(false)}
            className="bani-list__keyboard"
          />
        </div>
      )}

      {isLoading ? (
        <div className="spinner" />
      ) : (
        <ul className="bani-list__items">
          {filtered?.map((bani) => (
            <li
              key={`bani${bani.ID}`}
              className="bani-list__item"
              data-bani-id={bani.ID}
              onClick={() => handleBaniClick(bani.ID)}
            >
              {bani.gurmukhiUni}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
