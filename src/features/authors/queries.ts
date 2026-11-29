import { queryOptions, useQueries, useQuery } from '@tanstack/react-query';
import { authorRepository } from './api/authorRepository';

export const authorKeys = {
  detail: (id: string) => ['authors', 'detail', id] as const,
  works: (id: string) => ['authors', 'works', id] as const,
};

const authorOptions = (id: string) =>
  queryOptions({
    queryKey: authorKeys.detail(id),
    queryFn: ({ signal }) => authorRepository.getById(id, signal),
  });

export function useAuthor(id: string) {
  return useQuery(authorOptions(id));
}

export function useAuthorsByIds(ids: string[]) {
  return useQueries({ queries: ids.map(authorOptions) });
}

export function useAuthorWorks(id: string, enabled: boolean) {
  return useQuery({
    queryKey: authorKeys.works(id),
    queryFn: ({ signal }) => authorRepository.getWorks(id, signal),
    enabled,
  });
}
