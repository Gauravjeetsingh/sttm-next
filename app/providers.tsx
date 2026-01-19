'use client';

import React, { useState, useEffect } from 'react';

// Lazy load all providers to ensure they only run on client
export function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [ProvidersComponent, setProvidersComponent] = useState<React.ComponentType<{ children: React.ReactNode }> | null>(null);

  useEffect(() => {
    // Dynamically import providers only on client
    Promise.all([
      import('react-redux'),
      import('react-query'),
      import('react-cookie'),
      import('@/features/store'),
    ]).then(([{ Provider }, { QueryClient, QueryClientProvider }, { CookiesProvider }, { default: store }]) => {
      const queryClient = new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
          },
        },
      });

      // Create a component that wraps all providers
      const AllProviders = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>
          <CookiesProvider>
            <Provider store={store}>{children}</Provider>
          </CookiesProvider>
        </QueryClientProvider>
      );

      setProvidersComponent(() => AllProviders);
      setMounted(true);
    });
  }, []);

  if (!mounted || !ProvidersComponent) {
    return <div id="app-root"><div className="spinner" /></div>;
  }

  return <ProvidersComponent>{children}</ProvidersComponent>;
}
