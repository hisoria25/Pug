import React, { useState } from 'react';
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { errorMessage, useToast } from './toast';
import { Sentry } from './sentry';

/**
 * Wraps the app in a react-query client whose cache-level onError
 * pushes into the shared toast — screens no longer need their own
 * try/catch + Alert.alert for read/write failures.
 */
export function QueryProvider({ children }: { children: React.ReactNode }) {
  const toast = useToast();
  const [client] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error) => {
            toast.show(errorMessage(error));
            Sentry.captureException(error);
          },
        }),
        mutationCache: new MutationCache({
          onError: (error) => {
            toast.show(errorMessage(error));
            Sentry.captureException(error);
          },
        }),
        defaultOptions: {
          queries: { retry: 1, staleTime: 15_000 },
        },
      }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
