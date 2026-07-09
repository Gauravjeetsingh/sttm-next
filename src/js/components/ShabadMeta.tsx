import React from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams, usePathname } from 'next/navigation';
import Meta from '@/components/Meta';
import { useShabadContext } from '@/hooks';
import { SEARCH_TYPES } from '@/constants';
import { useSundarGutka } from '@/pages/SundarGutka/use-sundar-gutka';
import { baaniNameToIdMapper } from '@/pages/SundarGutka/utils';

const ShabadMeta = () => {
  const { shabadData, isRephrasedTranslationLoading, rephrasedTranslation } = useShabadContext();
  const fullScreenMode = useSelector((state: any) => state.fullScreenMode);
  const unicode = useSelector((state: any) => state.unicode);
  const translationLanguages = useSelector((state: any) => state.translationLanguages);
  const transliterationLanguages = useSelector((state: any) => state.transliterationLanguages);
  const pathname = usePathname();
  const { baanies } = useSundarGutka();

  const searchParams = useSearchParams();
  const urlType = searchParams?.get('type') || '';
  const isFromAskQuestion = parseInt(urlType, 10) === SEARCH_TYPES.ASK_A_QUESTION;

  if (!shabadData || fullScreenMode) return null;
  if (isFromAskQuestion && (isRephrasedTranslationLoading || !rephrasedTranslation)) return null;

  const { type, info, nav, isMultiPage } = shabadData;

  // Sundar Gutka banis carry no shabad source/raag/ang, so derive the bani name
  // from the route (pure derivation — no state/effects, so no update loop) and
  // show it as the meta title instead of the empty source line.
  const sgSlug = pathname?.startsWith('/sundar-gutka/') ? pathname.split('/')[2] : '';
  const sgBaaniId = sgSlug && baanies ? baaniNameToIdMapper(baanies, sgSlug) : undefined;
  const sgBaani = baanies?.find((b) => String(b.ID) === String(sgBaaniId));
  const baniTitle = sgBaani ? sgBaani.gurmukhiUni : null;

  return (
    <Meta
      isArrowsHidden={isMultiPage || type === 'shabad'}
      isUnicode={unicode}
      info={info}
      nav={nav}
      type={type}
      baniTitle={baniTitle}
      translationLanguages={translationLanguages}
      transliterationLanguages={transliterationLanguages}
    />
  );
};

export default ShabadMeta;
