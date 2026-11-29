import { QueryClient } from '@tanstack/react-query';
import { ZodError } from 'zod';
import { HttpError } from '../shared/api/httpClient';

export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ZodError) return false;
  if (error instanceof HttpError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 1;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: shouldRetry,
      refetchOnWindowFocus: false,
      networkMode: 'always',
    },
    mutations: { networkMode: 'always' },
  },
});
