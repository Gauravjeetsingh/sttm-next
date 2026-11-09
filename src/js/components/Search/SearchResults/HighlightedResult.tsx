import React, { type ReactNode, type HTMLAttributes } from 'react';
import { getVisraamClass, UnicodeWord, type VisraamMap } from '@khalisfoundation/sikhi-ui';
import { MahankoshTooltipContent } from '@/components/MahankoshTooltip';

interface Props {
  children: string;
  highlightIndex?: (string | number)[];
  query?: string;
  visraams: VisraamMap;
  mahankoshIndex?: number;
  activeWordIndex?: number;
  selectedWordClassName?: string;
  activeWordClassName?: string;
  onMouseOver?: (word: string, index: number) => void;
  onMouseEnter?: (word: string, index: number) => void;
  onMouseLeave?: () => void;
  onClick?: () => void;
  isShowMahankoshTooltip?: boolean;
  getMahankoshAnchorProps?: (content: ReactNode) => HTMLAttributes<HTMLElement>;
}

const HighlightedSearchResult = (props: Props) => {
  if (props.children == null) {
    return null;
  }

  return props.children?.split(' ').map((word: string, i: number) => {
    let akharClass = getVisraamClass({ akharIndex: i, visraams: props.visraams }) || ' ';

    if (props.highlightIndex && props.highlightIndex.length > 0) {
      if (props.highlightIndex.includes(`${i}`)) {
        akharClass += 'search-highlight-word';
      }
    }

    if (i === props.mahankoshIndex) {
      akharClass += ` ${props.selectedWordClassName || 'sui-mahankosh-word--selected'}`;
    }
    if (i === props.activeWordIndex) {
      akharClass += ` ${props.activeWordClassName || 'sui-mahankosh-word--active'}`;
    }

    // Get tooltip anchor props if mahankosh is enabled
    const tooltipAttrs = props.isShowMahankoshTooltip && props.getMahankoshAnchorProps
      ? props.getMahankoshAnchorProps(<MahankoshTooltipContent word={word} />)
      : {};

    return (
      <span
        key={i}
        {...tooltipAttrs}
        onMouseOver={() => {
          if (typeof props.onMouseOver === 'function') {
            props.onMouseOver(word, i);
          }
        }}
        onMouseEnter={() => {
          if (typeof props.onMouseEnter === 'function') {
            props.onMouseEnter(word, i);
          }
        }}
        onClick={(e) => {
          // Call tooltip onClick first (positions the tooltip)
          const handler = (tooltipAttrs as { onClick?: (e: React.MouseEvent) => void }).onClick;
          handler?.(e);
          // Then call the mahankosh state handler
          if (typeof props.onClick === 'function') {
            props.onClick();
          }
        }}
        onMouseLeave={props.onMouseLeave}
        className={akharClass}
        style={props.isShowMahankoshTooltip ? { cursor: 'pointer' } : undefined}
      >
        {' '}
        <UnicodeWord>{word}</UnicodeWord>
        {' '}
      </span>
    );
  });
};

export default HighlightedSearchResult;
