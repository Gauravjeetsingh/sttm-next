import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { Skeleton } from '@sikhi-ui/core';
import SmartBanner from '@/components/SmartBanner';
import { FolderGridSkeleton } from './FolderGridSkeleton';
import { RenderShabads } from '@/components/RenderShabads';
import { FolderGrid } from './FolderGrid';
import { useSundarGutka } from './use-sundar-gutka';
import { pageView } from '@/util/analytics';
import { ROUTES } from '@/routes';
import { baaniNameToIdMapper, sanitizeBaani } from './utils';
import { useSyncFolders } from '@/hooks/use-sync-folders';

const SundarGutka: React.FC = () => {
  const pathname = usePathname();
  const { baanies, isLoading } = useSundarGutka();
  const prevPathname = useRef(pathname);
  useSyncFolders();

  const isSundarGutkaHome = pathname === ROUTES.SUNDAR_GUTKA;
  const baaniIdOrName = pathname.split('/')[2];
  const baaniId = baanies
    ? baaniNameToIdMapper(baanies, baaniIdOrName)
    : baaniIdOrName;
  const currentBaani = baanies?.find((b) => String(b.ID) === String(baaniId));

  useEffect(() => {
    if (isSundarGutkaHome) {
      pageView(ROUTES.SUNDAR_GUTKA);
    }
  }, []);

  useEffect(() => {
    if (prevPathname.current !== pathname) {
      if (isSundarGutkaHome) {
        pageView(ROUTES.SUNDAR_GUTKA);
      }
      window.scrollTo(0, 0);
      prevPathname.current = pathname;
    }
  }, [pathname, isSundarGutkaHome]);

  return (
    <>
      <SmartBanner key="sundarGutka" title="Sundar Gutka" />
      {isLoading ? (
        isSundarGutkaHome ? (
          <FolderGridSkeleton />
        ) : (
          <div className="sg-skeleton" aria-hidden="true">
            <Skeleton variant="text" count={8} />
          </div>
        )
      ) : isSundarGutkaHome ? (
        <FolderGrid />
      ) : (
        <>
          {currentBaani && (
            <div className="sg-bani-header">
              <h1 className="sg-bani-header__gurmukhi">{currentBaani.gurmukhiUni}</h1>
              <p className="sg-bani-header__latin">{sanitizeBaani(currentBaani.transliteration)}</p>
            </div>
          )}
          <RenderShabads sundarGutkaBaaniId={baaniId} />
        </>
      )}
    </>
  );
};

export default SundarGutka;
