import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShabadCard, Icon, PrimaryButton } from '@sikhi-ui/core';
import { getSourceColor } from '@/constants/source-colors';
import { useMultiView, useFavourite, useGetUser, useEscapeKeyEventHandler } from '@/hooks';
import {
  toShabadURL,
  multiviewFormattedShabad,
} from '../../util';

import {
  getAng,
  getSource,
  getSourceId,
  getUnicodeVerse,
  getGurmukhiVerse,
  translationMap,
  transliterationMap,
  getWriter,
  getWriterId,
} from '@/util/api/shabad';
import { getQueryParams, toAngURL } from '@/util';
import { useSelector } from 'react-redux';
import { IUser } from '@/types/user';
import { ROUTES } from '@/routes';
import PreviewShabad from '../PreviewShabad';

interface IShabadResultProps {
  shabad: any;
  q: string;
  type: number;
  source: string;
  autoDetectGurmukhi?: boolean;
}

const SearchResult: React.FC<IShabadResultProps> = ({
  shabad,
  q,
  type,
  source,
  autoDetectGurmukhi,
}) => {
  const transliterationLanguages = useSelector((state: any) => state.transliterationLanguages) || [];
  const translationLanguages = useSelector((state: any) => state.translationLanguages) || [];
  const larivaarAssist = useSelector((state: any) => state.larivaarAssist);
  const larivaar = useSelector((state: any) => state.larivaar);
  const unicode = useSelector((state: any) => state.unicode);
  const fontSize = useSelector((state: any) => state.fontSize);
  const fontFamily = useSelector((state: any) => state.fontFamily);
  const lineHeight = useSelector((state: any) => state.lineHeight);
  const translationFontSize = useSelector((state: any) => state.translationFontSize);
  const transliterationFontSize = useSelector((state: any) => state.transliterationFontSize);

  const { user } = useGetUser<IUser>();
  const pathname = usePathname();
  const [isShabadPreview, setIsShabadPreview] = useState(false);
  const [verses, setVerses] = useState([]);
  const isFavShabadPage = pathname === ROUTES.FAVOURITES;

  const _source = getSource(shabad);
  const sourceId = getSourceId(shabad);
  const writerId = getWriterId(shabad);
  const shabadPageNo = getAng(shabad) === null ? '' : getAng(shabad);
  const writerName = getWriter(shabad)?.['english'] || '';

  const searchQuery = typeof window !== 'undefined' ? window.location.search : '';
  const filterBySource = () => {
    const { source: currentSource } = getQueryParams(searchQuery);
    return pathname + searchQuery.replace(`source=${currentSource}`, `source=${sourceId}`);
  };
  const filterByWriter = () => {
    const { writer: currentWriter } = getQueryParams(searchQuery);
    return pathname + searchQuery.replace(`writer=${currentWriter}`, `writer=${writerId}`);
  };

  const formattedShabad = multiviewFormattedShabad(shabad);
  const { removeFavourite: remove } = useFavourite();

  const {
    addShabadToMultiView,
    removeShabadFromMultiView,
    isShabadInMultiView,
  } = useMultiView();
  const isInMultiView = formattedShabad ? isShabadInMultiView(formattedShabad.verseId) : false;

  const getShabadUrl = (id: string | number) => `${process.env.API_URL}shabads/${id}`;

  useEscapeKeyEventHandler(() => setIsShabadPreview(false));

  const handleMouseEnter = async (id: string | number) => {
    setIsShabadPreview(true);
    const response = await fetch(getShabadUrl(id));
    const data = await response.json();
    setVerses(data?.verses);
  };

  const handleRemoveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (formattedShabad) remove.mutate(formattedShabad.shabadId);
  };

  // Build transliterations array from user settings
  const cardTransliterations = transliterationLanguages
    .map((lang: string) => {
      try {
        const text = transliterationMap[lang]?.(shabad);
        return text ? { language: lang, text } : null;
      } catch { return null; }
    })
    .filter(Boolean);

  // Build translations array from user settings
  const cardTranslations = translationLanguages
    .map((lang: string) => {
      try {
        const result = translationMap[lang]?.(shabad);
        if (!result) return null;
        if (lang === 'punjabi') {
          return { language: lang, text: { unicode: result.unicode, gurmukhi: result.gurmukhi } };
        }
        return { language: lang, text: String(result) };
      } catch { return null; }
    })
    .filter(Boolean);

  return (
    <li className="search-result">
      <div className="search-result__actions">
        <PrimaryButton
          variant="outline"
          mode="icon"
          size="sm"
          aria-label={isInMultiView ? 'Remove from multiview' : 'Add to multiview'}
          title={isInMultiView ? 'Remove from multiview' : 'Add to multiview'}
          onClick={() => {
            if (!formattedShabad) return;
            if (isInMultiView) {
              removeShabadFromMultiView(formattedShabad.verseId);
            } else {
              addShabadToMultiView(formattedShabad);
            }
          }}
        >
          <Icon name={isInMultiView ? 'x-circle-solid' : 'plus-circle'} className="sui-icon--base" />
        </PrimaryButton>
      </div>
      <Link
        href={toShabadURL({ shabad, q, type, source, autoDetectGurmukhi })}
        className="search-result__link"
        onMouseEnter={() => handleMouseEnter(shabad.shabadId)}
        onMouseLeave={() => setIsShabadPreview(false)}
      >
        <ShabadCard
          text={{ unicode: getUnicodeVerse(shabad), gurmukhi: getGurmukhiVerse(shabad) }}
          transliterations={cardTransliterations}
          translations={cardTranslations}
          source={_source || ''}
          sourceColor={getSourceColor(sourceId)}
          ang={shabadPageNo || ''}
          writer={writerName}
          sourceLink={{ as: Link, href: filterBySource() }}
          angLink={{ as: Link, href: toAngURL({ ang: shabadPageNo, source: sourceId }) }}
          writerLink={{ as: Link, href: filterByWriter() }}
          displayOptions={{
            unicode,
            larivaar,
            larivaarAssist,
            fontSize,
            fontFamily,
            lineHeight,
            translationFontSize,
            transliterationFontSize,
            visraam: shabad.visraam,
            isVisraam: true,
          }}
        />
      </Link>
      <div className={isShabadPreview ? 'preview-shabad-visible' : 'preview-shabad-hidden'}>
        <PreviewShabad verses={verses} />
      </div>
      {user && isFavShabadPage && (
        <PrimaryButton
          variant="ghost"
          mode="icon"
          size="sm"
          className="search-result__fav-btn"
          aria-label="Remove favourite"
          onClick={handleRemoveClick}
        >
          <Icon name="star-solid" className="sui-icon--base" />
        </PrimaryButton>
      )}
    </li>
  );
};

export default React.memo(SearchResult);
