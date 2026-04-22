import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { buildApiUrl } from '@sttm/banidb';
import { ROUTES } from '@/routes';

interface ShabadNav {
  previous: number | null;
  next: number | null;
}

export const useShabadNavigation = (shabadId: string) => {
  const router = useRouter();
  const [nav, setNav] = useState<ShabadNav>({ previous: null, next: null });

  useEffect(() => {
    if (!shabadId) return;
    const url = buildApiUrl({ id: Number(shabadId), API_URL: process.env.API_URL });
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data?.navigation) {
          setNav(data.navigation);
        }
      })
      .catch(() => {});
  }, [shabadId]);

  const goToPrevious = () => {
    if (nav.previous) router.push(`${ROUTES.SHABAD}?id=${nav.previous}`);
  };

  const goToNext = () => {
    if (nav.next) router.push(`${ROUTES.SHABAD}?id=${nav.next}`);
  };

  return {
    hasPrevious: !!nav.previous,
    hasNext: !!nav.next,
    goToPrevious,
    goToNext,
  };
};
