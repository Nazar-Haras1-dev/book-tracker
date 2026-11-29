import { z } from 'zod';

export const SUBJECTS = [
  { value: '', label: 'Усі жанри' },
  { value: 'fantasy', label: 'Фентезі' },
  { value: 'science_fiction', label: 'Наукова фантастика' },
  { value: 'detective', label: 'Детектив' },
  { value: 'romance', label: 'Романтика' },
  { value: 'history', label: 'Історія' },
  { value: 'biography', label: 'Біографії' },
  { value: 'programming', label: 'Програмування' },
] as const;

export const SORT_OPTIONS = [
  { value: 'relevance', label: 'За релевантністю' },
  { value: 'rating', label: 'За рейтингом' },
  { value: 'new', label: 'Спочатку нові' },
  { value: 'old', label: 'Спочатку старі' },
  { value: 'editions', label: 'За кількістю видань' },
] as const;

export const subjectValues = SUBJECTS.map((s) => s.value);
export const sortValues = SORT_OPTIONS.map((s) => s.value);

export const searchFormSchema = z.object({
  q: z
    .string()
    .trim()
    .max(100, 'Запит не довший за 100 символів')
    .refine((v) => v === '' || v.length >= 3, 'Введіть щонайменше 3 символи'),
  subject: z.enum(subjectValues),
  sort: z.enum(sortValues),
});

export type SearchFormValues = z.infer<typeof searchFormSchema>;

export type CatalogParams = SearchFormValues & { page: number };

const urlSchema = z.object({
  q: searchFormSchema.shape.q.catch(''),
  subject: searchFormSchema.shape.subject.catch(''),
  sort: searchFormSchema.shape.sort.catch('relevance'),
  page: z.coerce.number().int().min(1).max(1000).catch(1),
});

export function parseCatalogParams(search: URLSearchParams): CatalogParams {
  return urlSchema.parse({
    q: search.get('q') ?? '',
    subject: search.get('subject') ?? '',
    sort: search.get('sort') ?? 'relevance',
    page: search.get('page') ?? 1,
  });
}

export function toSearchParams(params: CatalogParams): URLSearchParams {
  const search = new URLSearchParams();
  if (params.q) search.set('q', params.q);
  if (params.subject) search.set('subject', params.subject);
  if (params.sort !== 'relevance') search.set('sort', params.sort);
  if (params.page > 1) search.set('page', String(params.page));
  return search;
}
