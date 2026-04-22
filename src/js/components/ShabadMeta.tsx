import React from 'react';
import { useSelector } from 'react-redux';
import Meta from '@/components/Meta';
import { useShabadContext } from '@/hooks';

const ShabadMeta = () => {
  const { shabadData } = useShabadContext();
  const fullScreenMode = useSelector((state: any) => state.fullScreenMode);
  const unicode = useSelector((state: any) => state.unicode);
  const translationLanguages = useSelector((state: any) => state.translationLanguages);
  const transliterationLanguages = useSelector((state: any) => state.transliterationLanguages);
  const showPinSettings = useSelector((state: any) => state.showPinSettings);

  if (!shabadData || fullScreenMode) return null;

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
