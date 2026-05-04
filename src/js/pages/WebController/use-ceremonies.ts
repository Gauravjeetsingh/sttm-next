import { useEffect, useState } from 'react';

export interface Ceremony {
  ID: number;
  token: string;
  gurmukhi: string;
  gurmukhiUni: string;
  transliteration: string;
}

let cachedCeremonies: Ceremony[] | null = null;

export function useCeremonies() {
  const [ceremonies, setCeremonies] = useState<Ceremony[] | null>(cachedCeremonies);
  const [isLoading, setIsLoading] = useState(cachedCeremonies === null);

  useEffect(() => {
    if (cachedCeremonies) return;

    fetch(process.env.CEREMONIES_URL as string)
      .then((r) => r.json())
      .then((data: Ceremony[]) => {
        cachedCeremonies = data;
        setCeremonies(data);
        setIsLoading(false);
      })
      .catch(() => {
        setCeremonies([]);
        setIsLoading(false);
      });
  }, []);

  return { ceremonies, isLoading };
}
