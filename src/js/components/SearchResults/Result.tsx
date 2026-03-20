import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { ShabadCard } from '@sikhi-ui/core';
import Larivaar from '../../components/Larivaar';
import {
  toShabadURL,
  getHighlightIndices,
  multiviewFormattedShabad,
} from '../../util';
import { getHighlightString } from './util/get-highlight-string';

import { SEARCH_TYPES } from '@/constants';

import { getQueryParams, toAngURL } from '@/util';

import {
  getAng,
  getSource,
  getSourceId,
  getUnicodeVerse,
  getGurmukhiVerse,
  translationMap,
  transliterationMap,
  getRaag,
  getWriter,
  getWriterId,
} from '@/util/api/shabad';
import { ShabadButtonWrapper } from '../ShabadButtonWrapper';
import { useFavourite } from '@/hooks';
import { ROUTES } from '@/routes';
import { StarIcon } from '../Icons/StarIcon';
import { isShabadExistMultiview } from '@/util/shabad';
import { TypedUseSelectorHook, useSelector } from 'react-redux';
import { IUser } from '@/types/user';
import { useGetUser } from '@/hooks';
import RaagIcon from '../Icons/RaagIcon';
import WriterIcon from '../Icons/WriterIcon';
import SourceIcon from '../Icons/SourceIcon';
import { Play } from '../Icons/controls/Play';
import PreviewShabad from '../PreviewShabad';
import { useEscapeKeyEventHandler } from '@/hooks';
import DateAndTimeIcon from '@/components/Icons/DateAndTimeIcon';
import { getFormattedDateTime } from '@/components/SearchResults/util/get-formatted-date-time';

interface IShabadButtonWrapper {
  multipleShabads: IMultipleShabadsProps[];
}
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
  const pathName = usePathname();
  const searchParams = useSearchParams();
  const searchQuery = '?' + searchParams.toString();
  const [isShabadPreview, setIsShabadPreview] = useState(false);
  const [verses, setVerses] = useState([]);
  const isFavShabadPage = pathName === ROUTES.FAVOURITES;
  const _source = getSource(shabad);
  const sourceId = getSourceId(shabad);
  const writerId = getWriterId(shabad);
  const shabadPageNo = getAng(shabad) === null ? '' : getAng(shabad);
  const comment = shabad.comment;
  const isSearchTypeEnglishWord = type === SEARCH_TYPES.ENGLISH_WORD;
  const shabadEnglishTranslation = translationMap['english'](shabad);

  // Build transliterations array from user settings
  const cardTransliterations = transliterationLanguages
    .map((lang: string) => {
      const text = transliterationMap[lang]?.(shabad);
      return text ? { language: lang, text } : null;
    })
    .filter(Boolean);

  // Build translations array from user settings
  const cardTranslations = translationLanguages
    .map((lang: string) => {
      const result = translationMap[lang]?.(shabad);
      if (!result) return null;
      if (lang === 'punjabi') {
        return { language: lang, text: { unicode: result.unicode, gurmukhi: result.gurmukhi } };
      }
      return { language: lang, text: result };
    })
    .filter(Boolean);

  const highlightIndex = getHighlightIndices(
    getHighlightString(type, shabad),
    q,
    type
  );

  const formattedShabad = multiviewFormattedShabad(shabad);

  const { removeFavourite: remove } = useFavourite();

  const getShabadUrl = (id: string | number) => `${process.env.API_URL}shabads/${id}`;

  useEscapeKeyEventHandler(() => setIsShabadPreview(false));

  const handleRemoveClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    remove.mutate(formattedShabad.shabadId);
  };
  const typedUseSelector: TypedUseSelectorHook<IShabadButtonWrapper> =
    useSelector;
  const multipleShabads = typedUseSelector((state) => state.multipleShabads);
  const isShabadAdded = isShabadExistMultiview(
    multipleShabads,
    formattedShabad.verseId
  );
  const showMultiViewPanel = typedUseSelector(
    (state) => state.showMultiViewPanel
  );
  const showSettingsPanel = typedUseSelector(
    (state) => state.showSettingsPanel
  );

  const handleSourceClick = () => {
    const { source } = getQueryParams(searchQuery);
    const newSearchQuery = searchQuery.replace(
      `source=${source}`,
      `source=${sourceId}`
    );
    const newUrl = pathName + newSearchQuery;
    return newUrl;
  };

  const handleWriterClick = () => {
    const { writer } = getQueryParams(searchQuery);
    const newSearchQuery = searchQuery.replace(
      `writer=${writer}`,
      `writer=${writerId}`
    );
    const newUrl = pathName + newSearchQuery;
    return newUrl;
  };

  const handleMouseEnter = async (id) => {
    if (showMultiViewPanel || showSettingsPanel) {
      setIsShabadPreview(false);
    } else {
      setIsShabadPreview(true);
      let response = await fetch(getShabadUrl(id));
      let shabad = await response.json();
      setVerses(shabad?.verses);
    }
  };

  return (
    <React.Fragment key={shabad.id}>
      <li className="search-result">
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
            ang={shabadPageNo || ''}
            writer={getWriter(shabad)?.['english'] || ''}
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

        <div
          className={`${
            isShabadPreview ? 'preview-shabad-visible' : 'preview-shabad-hidden'
          }`}
        >
          <PreviewShabad verses={verses} />
        </div>

        <div className="favourite-shabad-wrap">
          {user && isFavShabadPage ? (
            <div className="favourite-shabad-wrap icons">
              <button
                data-cy="favourite-shabad"
                onClick={handleRemoveClick}
                className="remove-fav-button"
              >
                <StarIcon />
              </button>
              <ShabadButtonWrapper shabad={formattedShabad} />
              <DateAndTimeIcon className="date-time-icon" />
            </div>
          ) : (
            <div className="favourite-shabad-wrap icons">
              <ShabadButtonWrapper shabad={formattedShabad} />
            </div>
          )}
          <div className="favourite-shabad-wrap labels">
            {user && isFavShabadPage && (
              <span className="remove-fav-title">Remove favourite</span>
            )}
            {isShabadAdded ? (
              <span className="multiview-title">Remove from multiview</span>
            ) : (
              <span className="multiview-title">Add to multiview</span>
            )}
            <span className="date-time">
              {shabad.createdAt && getFormattedDateTime(shabad.createdAt)}
            </span>
          </div>
        </div>
      </li>
    </React.Fragment>
  );
};

export default React.memo(SearchResult);
