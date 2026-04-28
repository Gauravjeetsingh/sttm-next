import React from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'next/navigation';
import Meta from '@/components/Meta';
import { useShabadContext } from '@/hooks';
import { SEARCH_TYPES } from '@/constants';

const ShabadMeta = () => {
  const { shabadData, isRephrasedTranslationLoading, rephrasedTranslation } = useShabadContext();
  const fullScreenMode = useSelector((state: any) => state.fullScreenMode);
  const unicode = useSelector((state: any) => state.unicode);
  const translationLanguages = useSelector((state: any) => state.translationLanguages);
  const transliterationLanguages = useSelector((state: any) => state.transliterationLanguages);
  const showPinSettings = useSelector((state: any) => state.showPinSettings);

  const searchParams = useSearchParams();
  const urlType = searchParams?.get('type') || '';
  const isFromAskQuestion = parseInt(urlType, 10) === SEARCH_TYPES.ASK_A_QUESTION;

  if (!shabadData || fullScreenMode) return null;
  if (isFromAskQuestion && (isRephrasedTranslationLoading || !rephrasedTranslation)) return null;

  const { type, info, nav, isMultiPage } = shabadData;

  return (
    <Meta
      isArrowsHidden={isMultiPage || type === 'shabad'}
      isUnicode={unicode}
      info={info}
      nav={nav}
      type={type}
      translationLanguages={translationLanguages}
      transliterationLanguages={transliterationLanguages}
      showPinSettings={showPinSettings}
    />
  );
};

export default ShabadMeta;
