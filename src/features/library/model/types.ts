import { z } from 'zod';

export const STATUS_LABELS = {
  want: 'Хочу прочитати',
  reading: 'Читаю',
  finished: 'Прочитано',
  dropped: 'Відкладено',
} as const;

export type ReadingStatus = keyof typeof STATUS_LABELS;

export const STATUSES = Object.keys(STATUS_LABELS) as ReadingStatus[];

export const libraryEntrySchema = z.object({
  bookId: z.string().min(1),
  title: z.string(),
  authors: z.array(z.string()),
  coverUrl: z.string().nullable(),
  status: z.enum(['want', 'reading', 'finished', 'dropped']),
  currentPage: z.number().int().min(0),
  totalPages: z.number().int().positive().nullable(),
  rating: z.number().int().min(1).max(5).nullable(),
  notes: z.string(),
  addedAt: z.string(),
  updatedAt: z.string(),
  finishedAt: z.string().nullable(),
});

export type LibraryEntry = z.infer<typeof libraryEntrySchema>;

export type BookSnapshot = Pick<LibraryEntry, 'bookId' | 'title' | 'authors' | 'coverUrl'>;

export type EntryChanges = Pick<
  LibraryEntry,
  'status' | 'currentPage' | 'totalPages' | 'rating' | 'notes'
>;
