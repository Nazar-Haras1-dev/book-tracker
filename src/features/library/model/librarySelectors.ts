import { progressPercent } from './entry';
import { STATUSES, type LibraryEntry, type ReadingStatus } from './types';

export const LIBRARY_SORT_OPTIONS = [
  { value: 'updated', label: 'Нещодавно змінені' },
  { value: 'title', label: 'За назвою' },
  { value: 'rating', label: 'За моєю оцінкою' },
  { value: 'progress', label: 'За прогресом' },
] as const;

export type LibrarySort = (typeof LIBRARY_SORT_OPTIONS)[number]['value'];

export interface LibraryFilters {
  status: ReadingStatus | 'all';
  sort: LibrarySort;
  q: string;
}

export function parseLibraryFilters(search: URLSearchParams): LibraryFilters {
  const status = search.get('status');
  const sort = search.get('sort');
  return {
    status: STATUSES.find((s) => s === status) ?? 'all',
    sort: LIBRARY_SORT_OPTIONS.find((o) => o.value === sort)?.value ?? 'updated',
    q: search.get('q') ?? '',
  };
}

const comparators: Record<LibrarySort, (a: LibraryEntry, b: LibraryEntry) => number> = {
  updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  title: (a, b) => a.title.localeCompare(b.title, 'uk'),
  rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
  progress: (a, b) => (progressPercent(b) ?? -1) - (progressPercent(a) ?? -1),
};

export function selectEntries(entries: LibraryEntry[], filters: LibraryFilters): LibraryEntry[] {
  const query = filters.q.trim().toLowerCase();
  return entries
    .filter((e) => filters.status === 'all' || e.status === filters.status)
    .filter((e) => !query || `${e.title} ${e.authors.join(' ')}`.toLowerCase().includes(query))
    .toSorted(comparators[filters.sort]);
}
