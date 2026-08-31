import React, { useState, useEffect, useRef } from 'react';
import { PrimaryButton } from '@khalisfoundation/sikhi-ui';
import { SearchBar } from '@khalisfoundation/sikhi-ui';
import { AutoCompleteList } from '@khalisfoundation/sikhi-ui';
import { unicode } from 'anvaad-js';
import { CustomBaaniData } from './shortcut-types';
import { clickEvent, ACTIONS } from '@/util/analytics';

interface Baani {
  ID: number;
  token: string;
  transliteration: string;
  gurmukhi: string;
}

interface BaaniSearchPanelProps {
  onAddBaani: (data: CustomBaaniData) => void;
}

const sanitizeBaani = (name: string) => name.replace(/\(n\)/gi, 'n');

const titleCase = (str: string) =>
  str.replace(/\b\w/g, (c) => c.toUpperCase());

const toBaaniSlug = (transliteration: string) =>
  sanitizeBaani(transliteration).split(' ').join('-');

const POPULAR_BAANIS: CustomBaaniData[] = [
  { baaniId: 2, title: 'Japujee Saahib', slug: toBaaniSlug('japujee saahib') },
  { baaniId: 4, title: 'Jaap Saahib', slug: toBaaniSlug('jaap saahib') },
  { baaniId: 20, title: 'Kirtan Sohilaa', slug: toBaaniSlug('kirtan sohilaa') },
  { baaniId: 10, title: 'Anandh Saahib', slug: toBaaniSlug('ana(n)dh saahib') },
  { baaniId: 21, title: 'Raharaas Saahib', slug: toBaaniSlug('raharaas saahib') },
  { baaniId: 23, title: 'Sohilaa Saahib', slug: toBaaniSlug('sohilaa saahib') },
  { baaniId: 31, title: 'Sukhamanee Saahib', slug: toBaaniSlug('sukhamanee saahib') },
  { baaniId: 36, title: 'Dhukh Bhanjanee Saahib', slug: toBaaniSlug('dhukh bha(n)janee saahib') },
  { baaniId: 22, title: 'Aaratee', slug: toBaaniSlug('aaratee') },
  { baaniId: 24, title: 'Aradhaas', slug: toBaaniSlug('aradhaas') },
  { baaniId: 30, title: 'Salok Mahalaa Nauvaa', slug: toBaaniSlug('salok mahalaa nauvaa') },
  { baaniId: 34, title: 'Sidh Gosat', slug: toBaaniSlug('sidh gosaT') },
];

export const BaaniSearchPanel = ({ onAddBaani }: BaaniSearchPanelProps) => {
  const [query, setQuery] = useState('');
  const [baanies, setBaanies] = useState<Baani[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    fetch(process.env.BANIS_API_URL as string)
      .then((r) => r.json())
      .then((data) => {
        setBaanies(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const filtered = baanies.filter(
    (b) =>
      query === '' ||
      sanitizeBaani(b.transliteration)
        .toLowerCase()
        .includes(query.toLowerCase()) ||
      b.gurmukhi.includes(query)
  );

  const items = filtered.map((b) => ({
    id: b.ID,
    text: `${titleCase(sanitizeBaani(b.transliteration))} - ${unicode(b.gurmukhi)}`,
    data: b,
  }));

  const handleSelect = (item: {
    id: string | number;
    text: string;
    data?: unknown;
  }) => {
    const baani = item.data as Baani;
    if (!baani) return;
    setIsOpen(false);
    clickEvent({ action: ACTIONS.ADD_BANI_SELECTED_SHORTCUT, label: `baani_id:${baani.ID},source:search` });
    onAddBaani({
      baaniId: baani.ID,
      title: titleCase(sanitizeBaani(baani.transliteration)),
      slug: toBaaniSlug(baani.transliteration),
    });
  };

  return (
    <div className="shortcut-search-panel">
      <p className="suggestion-list__title">
        Add Banis
      </p>
      <SearchBar
        wrapperVariant="default"
        values={{ query }}
        placeholder="Search for a Bani..."
        onDropdownClose={() => setIsOpen(false)}
        dropdown={
          isOpen && (
            <AutoCompleteList
              items={items}
              onSelect={handleSelect}
              maxHeight={250}
              isLoading={isLoading}
              loadingMessage="Loading banis..."
              emptyMessage="No matching banis."
              className=""
            />
          )
        }
        onChange={(values) => {
          setQuery(values.query || '');
          setIsOpen(Boolean(values.query?.trim()));
        }}
      />

      <div className="suggestion-list">
        <p className="suggestion-list__title">
          Popular Banis
        </p>
        <div className="suggestion-list__grid">
          {POPULAR_BAANIS.map((baani) => (
            <PrimaryButton
              key={baani.baaniId}
              size='xs'
              variant="plain"
              className="suggestion-list__button suggestion-list__button-english"
              onClick={() => {
                clickEvent({ action: ACTIONS.ADD_BANI_SELECTED_SHORTCUT, label: `baani_id:${baani.baaniId},source:popular` });
                onAddBaani(baani);
              }}
            >
              {baani.title}
            </PrimaryButton>
          ))}
        </div>
      </div>
    </div>
  );
};
