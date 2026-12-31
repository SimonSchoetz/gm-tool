import { createElement, type ReactNode } from 'react';
import type { QueryClient } from '@tanstack/react-query';
import { QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from 'react-error-boundary';

// A failed mutation throws while rendering, as it does in the app; without a boundary the test itself would fail.
export const boundedWrapper =
  (queryClient: QueryClient) =>
  ({ children }: { children: ReactNode }) =>
    createElement(
      ErrorBoundary,
      { fallback: null },
      createElement(QueryClientProvider, { client: queryClient }, children),
    );
