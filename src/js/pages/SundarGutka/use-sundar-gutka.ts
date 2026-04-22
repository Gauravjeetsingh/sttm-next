import { useState, useEffect } from 'react';

export interface SundarGutkaBaani {
  ID: number;
  gurmukhi: string;
  gurmukhiUni: string;
  transliteration: string;
}

let cachedBaanies: SundarGutkaBaani[] | null = null;

export function useSundarGutka() {
  const [baanies, setBaanies] = useState<SundarGutkaBaani[] | null>(cachedBaanies);
  const [isLoading, setIsLoading] = useState(cachedBaanies === null);

  useEffect(() => {
    if (cachedBaanies) return;

    fetch(process.env.BANIS_API_URL!)
      .then((r) => r.json())
      .then((data: SundarGutkaBaani[]) => {
        cachedBaanies = data;
        setBaanies(data);
        setIsLoading(false);
      })
      .catch(() => {
        setBaanies([]);
        setIsLoading(false);
      });
  }, []);

  return { baanies, isLoading };
}
