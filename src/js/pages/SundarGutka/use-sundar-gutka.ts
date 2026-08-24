import { useState, useEffect } from 'react';

export interface SundarGutkaBaani {
  ID: number;
  gurmukhi: string;
  gurmukhiUni: string;
  transliteration: string;
}

let cachedBaanies: SundarGutkaBaani[] | null = null;
let inFlightFetch: Promise<SundarGutkaBaani[]> | null = null;

// Shared fetch/cache so non-component callers (e.g. default-folder seeding
// in useSyncFolders) reuse the same request/cache as the hook below instead
// of issuing a second one.
export function getSundarGutkaBaanies(): Promise<SundarGutkaBaani[]> {
  if (cachedBaanies) return Promise.resolve(cachedBaanies);
  if (inFlightFetch) return inFlightFetch;

  inFlightFetch = fetch(process.env.BANIS_API_URL!)
    .then((r) => r.json())
    .then((data: SundarGutkaBaani[]) => {
      cachedBaanies = data;
      return data;
    })
    .catch(() => [])
    .finally(() => {
      inFlightFetch = null;
    });

  return inFlightFetch;
}

export function useSundarGutka() {
  const [baanies, setBaanies] = useState<SundarGutkaBaani[] | null>(cachedBaanies);
  const [isLoading, setIsLoading] = useState(cachedBaanies === null);

  useEffect(() => {
    if (cachedBaanies) return;

    getSundarGutkaBaanies().then((data) => {
      setBaanies(data);
      setIsLoading(false);
    });
  }, []);

  return { baanies, isLoading };
}
