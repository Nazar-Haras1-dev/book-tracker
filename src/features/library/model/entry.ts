import type { BookSnapshot, EntryChanges, LibraryEntry } from './types';

export const EMPTY_CHANGES: EntryChanges = {
  status: 'want',
  currentPage: 0,
  totalPages: null,
  rating: null,
  notes: '',
};

export function buildEntry(
  book: BookSnapshot,
  changes: EntryChanges,
  previous: LibraryEntry | undefined,
  now = new Date().toISOString(),
): LibraryEntry {
  const finished = changes.status === 'finished';
  return {
    ...book,
    ...changes,
    authors: book.authors.length > 0 ? book.authors : (previous?.authors ?? []),
    currentPage: finished && changes.totalPages ? changes.totalPages : changes.currentPage,
    addedAt: previous?.addedAt ?? now,
    updatedAt: now,
    finishedAt: finished ? (previous?.finishedAt ?? now) : null,
  };
}

export function progressPercent(entry: LibraryEntry): number | null {
  if (!entry.totalPages) return null;
  return Math.min(100, Math.round((entry.currentPage / entry.totalPages) * 100));
}

export function finishedInYear(entries: LibraryEntry[], year: number): number {
  return entries.filter((e) => e.finishedAt && new Date(e.finishedAt).getFullYear() === year).length;
}
