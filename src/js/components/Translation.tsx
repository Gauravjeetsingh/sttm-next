import React from 'react';
import { PUNJABI_LANGUAGE } from '@/constants';

interface PunjabiText {
  gurmukhi: string;
  unicode: string;
}

interface TranslationProps {
  type?: string;
  unicode?: boolean;
  text?: PunjabiText;
  fontSize?: string | number;
  children?: string;
  isReadingMode?: boolean;
}

interface GetTranslationPropsArgs {
  translationMap: Record<string, (shabad: any) => any> & { punjabi: (shabad: any) => PunjabiText };
  language: string;
  shabad: any;
  unicode: boolean;
}

const DEFAULT_FONT_SIZE = '18px';

const Translation: React.FC<TranslationProps> & {
  getTranslationProps: (args: GetTranslationPropsArgs) => Partial<TranslationProps>;
} = ({ type, unicode, text, fontSize: _fontSize, children = '', isReadingMode = false }) => {
  const fontSize = _fontSize ? _fontSize + 'em' : DEFAULT_FONT_SIZE;
  const translationClass = isReadingMode ? 'reading-mode-translation' : 'translation';

  const isTranslationExists = (!!text && (!!text.unicode || !!text.gurmukhi)) || !!children;
  if (!isTranslationExists) return null;

  if (type === PUNJABI_LANGUAGE) {
    return (
      <blockquote style={{ fontSize }} className={`${translationClass} punjabi gurbani-font`}>
        {unicode ? (
          <div className="unicode">{text!.unicode}</div>
        ) : (
          <div className="gurlipi">{text!.gurmukhi}</div>
        )}
      </blockquote>
    );
  } else {
    return (
      <blockquote style={{ fontSize }} className={`${translationClass} ${type}`}>
        {children}
      </blockquote>
    );
  }
};

Translation.getTranslationProps = ({
  translationMap,
  language,
  shabad,
  unicode,
}: GetTranslationPropsArgs) => {
  return language === PUNJABI_LANGUAGE
    ? { unicode, text: translationMap.punjabi(shabad) }
    : { children: translationMap[language](shabad) };
};

export default Translation;
