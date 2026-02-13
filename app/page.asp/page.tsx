'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

export default function PageAspRedirect() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const sourceID = searchParams.get('SourceID');
    const pageNo = searchParams.get('PageNo');
    const shabadID = searchParams.get('ShabadID');
    const random = searchParams.get('random');

    let url = '/';
    if (sourceID && pageNo) {
      url = `/ang?ang=${pageNo}&source=${sourceID}`;
    } else if (shabadID) {
      url = `/shabad?id=${shabadID}`;
    } else if (random !== null) {
      url = '/shabad?random';
    }

    window.location.replace(url);
  }, [searchParams]);

  return null;
}
