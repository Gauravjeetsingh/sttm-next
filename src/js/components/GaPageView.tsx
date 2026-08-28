'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

type GtagFn = (command: string, ...args: unknown[]) => void;

// Fires a GA4 page_view on the initial load and on every SPA route change.
// gtag is configured with `send_page_view: false` in app/layout.tsx so this is
// the single source of page_view — it doesn't depend on GA4 "Enhanced
// Measurement" being enabled for the property. Mount inside a <Suspense>
// boundary (useSearchParams requires it in the App Router).
export function GaPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const gtag = (window as unknown as { gtag?: GtagFn }).gtag;
    if (!gtag) return;
    const qs = searchParams?.toString();
    gtag('event', 'page_view', {
      page_path: pathname + (qs ? `?${qs}` : ''),
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname, searchParams]);

  return null;
}
