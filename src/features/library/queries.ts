import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { errorMessage } from '../../shared/lib/errorMessage';
import { useToastStore } from '../../shared/store/toastStore';
import { libraryRepository } from './api';
import type { LibraryEntry } from './model/types';

export const libraryKeys = { all: ['library'] as const };
const mutationKey = ['library', 'change'] as const;

export function useLibrary() {
  return useQuery({ queryKey: libraryKeys.all, queryFn: () => libraryRepository.list() });
}

export type LibraryChange =
  | { type: 'save'; entry: LibraryEntry }
  | { type: 'remove'; entry: LibraryEntry };

function patchCache(client: QueryClient, bookId: string, next: LibraryEntry | undefined) {
  client.setQueryData<LibraryEntry[]>(libraryKeys.all, (entries) => {
    if (!entries) return entries;
    if (!next) return entries.filter((e) => e.bookId !== bookId);
    return entries.some((e) => e.bookId === bookId)
      ? entries.map((e) => (e.bookId === bookId ? next : e))
      : [...entries, next];
  });
}

export function useLibraryMutation() {
  const client = useQueryClient();
  const showToast = useToastStore((s) => s.show);

  const mutation = useMutation({
    mutationKey,
    scope: { id: 'library' },
    mutationFn: async (change: LibraryChange) => {
      if (change.type === 'save') await libraryRepository.save(change.entry);
      else await libraryRepository.remove(change.entry.bookId);
    },
    onMutate: async ({ type, entry }) => {
      await client.cancelQueries({ queryKey: libraryKeys.all });
      const previous = client
        .getQueryData<LibraryEntry[]>(libraryKeys.all)
        ?.find((e) => e.bookId === entry.bookId);
      patchCache(client, entry.bookId, type === 'save' ? entry : undefined);
      return { previous };
    },
    onError: (error, change, context) => {
      if (context) patchCache(client, change.entry.bookId, context.previous);
      showToast({
        tone: 'error',
        message: `«${change.entry.title}»: ${errorMessage(error)}`,
        action: { label: 'Повторити', run: () => mutation.mutate(change) },
      });
    },
    onSuccess: (_data, { type, entry }) => {
      showToast({
        tone: 'success',
        message: type === 'save' ? `«${entry.title}» збережено` : `«${entry.title}» видалено`,
      });
    },
    onSettled: () => {
      if (client.isMutating({ mutationKey }) === 1) {
        return client.invalidateQueries({ queryKey: libraryKeys.all });
      }
    },
  });

  return mutation;
}
