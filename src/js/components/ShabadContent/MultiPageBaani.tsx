import React from 'react';
import { useAppSelector } from '@/features/store/hooks';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { toAngURL } from '../../util';
import Baani from '../Baani';

interface MultiPageBaaniProps {
  pages: any[];
  isReadingMode?: boolean;
  [key: string]: any;
}

export const MultiPageBaani: React.FC<MultiPageBaaniProps> = React.memo(({ pages, isReadingMode, ...baaniProps }) => {
  const router = useRouter();
  const sehajPaathMode = useAppSelector((state) => state.sehajPaathMode);

  return (
    <>
      {pages.map(({ page: gurbani, source }) => (
        <div key={source.pageNo}>
          <Baani
            {...(baaniProps as React.ComponentProps<typeof Baani>)}
            source={source.sourceId}
            ang={source.pageNo}
            gurbani={gurbani}
            history={router}
            isParagraphMode={false}
            isSehajPaathMode={sehajPaathMode}
            isSundarGutkaRoute={false}
            isReadingMode={!!isReadingMode}
            onBaaniLineClick={(highlightVerseId: string | number) => () => {
              const newUrl = toAngURL({
                ang: source.pageNo,
                source: source.sourceId,
                highlight: highlightVerseId,
              });
              router.push(newUrl, { scroll: false });
            }}
          />
        </div>
      ))}
    </>
  );
});

MultiPageBaani.displayName = 'MultiPageBaani';
