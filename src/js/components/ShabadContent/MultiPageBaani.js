import React from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { toAngURL } from '../../util';
import Baani from '../Baani';

export const MultiPageBaani = React.memo((props) => {
  const { pages, isReadingMode, ...baaniProps } = props;
  const router = useRouter();
  const sehajPaathMode = useSelector(state => state.sehajPaathMode);

  return (
    <React.Fragment>
      {pages.map(({ page: gurbani, source }) => {
        return (
          <div key={source.pageNo}>
            <Baani
              {...baaniProps}
              source={source.sourceId}
              ang={source.pageNo}
              gurbani={gurbani}
              history={router}
              isParagraphMode={false}
              isSehajPaathMode={sehajPaathMode}
              isSundarGutkaRoute={false}
              isReadingMode={isReadingMode}
              // offsetY={isLastPage ? lastScrollPosition : -1}
              onBaaniLineClick={(highlightVerseId) => () => {
                const newUrl = toAngURL({
                  ang: source.pageNo,
                  source: source.sourceId,
                  highlight: highlightVerseId,
                });

                router.push(newUrl);
              }}
            />
          </div>
        );
      })}
    </React.Fragment>
  );
});

MultiPageBaani.displayName = 'MultiPageBaani';
