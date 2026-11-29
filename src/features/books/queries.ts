import { keepPreviousData, queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { bookRepository } from './api/bookRepository';
import type { CatalogParams } from './model/catalogParams';

export const bookKeys = {
  all: ['books'] as const,
  list: (params: CatalogParams) => [...bookKeys.all, 'list', params] as const,
  detail: (id: string) => [...bookKeys.all, 'detail', id] as const,
};

const bookListOptions = (params: CatalogParams) =>
  queryOptions({
    queryKey: bookKeys.list(params),
    queryFn: ({ signal }) => bookRepository.search(params, signal),
  });

const bookDetailsOptions = (id: string) =>
  queryOptions({
    queryKey: bookKeys.detail(id),
    queryFn: ({ signal }) => bookRepository.getById(id, signal),
  });

export function useBooks(params: CatalogParams) {
  return useQuery({ ...bookListOptions(params), placeholderData: keepPreviousData });
}

export function useBook(id: string) {
  return useQuery(bookDetailsOptions(id));
}

export function usePrefetchBook() {
  const client = useQueryClient();
  return useCallback((id: string) => void client.prefetchQuery(bookDetailsOptions(id)), [client]);
}

export function usePrefetchBookList() {
  const client = useQueryClient();
  return useCallback(
    (params: CatalogParams) => void client.prefetchQuery(bookListOptions(params)),
    [client],
  );
}
