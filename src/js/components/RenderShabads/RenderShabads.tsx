import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';

import ShabadContent from '../ShabadContent';
import Fetch from '../Fetch';
import { pageView } from '../../util/analytics';
import { getBaaniUrl, getRouteValue, getPageView, getGurbani } from './utils';

interface IRenderShabadsProps {
  sundarGutkaBaaniId?: number;
}

export const RenderShabads: React.FC<IRenderShabadsProps> = ({
  sundarGutkaBaaniId,
}) => {
  const pathname = usePathname();

  // Extract shabadId from URL (e.g. /amrit-keertan/shabads/123 → 123)
  const pathParts = pathname.split('/');
  const shabadIdIndex = pathParts.indexOf('shabads') + 1;
  const shabadId = shabadIdIndex > 0 ? pathParts[shabadIdIndex] : undefined;

  const id = shabadId || sundarGutkaBaaniId;
  const routeValue = getRouteValue(pathname);
  const baaniUrl = getBaaniUrl({ id, routeValue });
  const pageViewUrl = getPageView({ id, routeValue });

  useEffect(() => {
    pageView(`${pageViewUrl}`);
    // Just making sure that we are always on top of page
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pageViewUrl]);

  return (
    <div className="baani">
      <Fetch url={`${baaniUrl}`}>
        {({ data, error, loading }) => {
          if (loading) {
            return <div className="spinner" />;
          }

          return (
            <ShabadContent
              type="shabad"
              info={data.baniInfo || data.shabadInfo}
              nav={data.nav}
              gurbani={getGurbani({ data, routeValue })}
              hideMeta
              controlProps={{
                disableSplitView: true,
              }}
            />
          );
        }}
      </Fetch>
    </div>
  );
};
