import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { usePreferencesStore } from '../../shared/store/preferencesStore';
import { useToastStore } from '../../shared/store/toastStore';
import { EMPTY_CHANGES, buildEntry } from './model/entry';
import { libraryKeys, useLibraryMutation } from './queries';

describe('optimistic update бібліотеки', () => {
  it('одразу змінює кеш, а після помилки відкочує зміну й пропонує повтор', async () => {
    usePreferencesStore.getState().setSimulateSaveErrors(true);
    const client = new QueryClient();
    client.setQueryData(libraryKeys.all, []);
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useLibraryMutation(), { wrapper });
    const entry = buildEntry(
      { bookId: '1', title: 'A', authors: [], coverUrl: null },
      EMPTY_CHANGES,
      undefined,
    );

    act(() => result.current.mutate({ type: 'save', entry }));
    await vi.waitFor(() => expect(client.getQueryData(libraryKeys.all)).toEqual([entry]));

    await waitFor(() => expect(result.current.isError).toBe(true), { timeout: 3000 });
    expect(client.getQueryData(libraryKeys.all)).toEqual([]);
    expect(useToastStore.getState().toasts.at(-1)?.action?.label).toBe('Повторити');
    usePreferencesStore.getState().setSimulateSaveErrors(false);
  });
});
