'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// All old-site URLs are mapped into the new site, so a redirect from the old
// design lands on a real page. Anything that still isn't found (an unmapped old
// URL, or a stray link) is sent to the home page rather than a dead end — see
// issue #151.
export default function NextNotFound() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/');
  }, [router]);

  return null;
}
