import { HttpError, getJson } from '../../../shared/api/httpClient';
import { API_URL, shortId } from '../../../shared/api/openLibrary';
import type { CatalogParams } from '../model/catalogParams';
import type { BookDetails, BookPage } from '../model/types';
import { redirectSchema, searchResponseSchema, workSchema } from './dto';
import { toBookDetails, toBookSummary } from './mappers';

export const PAGE_SIZE = 20;

const FIELDS = [
  'key',
  'title',
  'author_name',
  'first_publish_year',
  'cover_i',
  'ratings_average',
  'edition_count',
  'number_of_pages_median',
].join(',');

export interface BookRepository {
  search(params: CatalogParams, signal?: AbortSignal): Promise<BookPage>;
  getById(id: string, signal?: AbortSignal): Promise<BookDetails>;
}

export function buildSearchUrl({ q, subject, sort, page }: CatalogParams): string {
  const terms = [q, subject && `subject_key:${subject}`].filter(Boolean);
  const url = new URL('/search.json', API_URL);
  url.searchParams.set('q', terms.join(' ') || 'subject_key:fiction');
  if (sort !== 'relevance') url.searchParams.set('sort', sort);
  url.searchParams.set('page', String(page));
  url.searchParams.set('limit', String(PAGE_SIZE));
  url.searchParams.set('fields', FIELDS);
  return url.toString();
}

async function fetchWork(id: string, signal?: AbortSignal, redirects = 0): Promise<BookDetails> {
  const raw = await getJson(`${API_URL}/works/${encodeURIComponent(id)}.json`, signal);

  const redirect = redirectSchema.safeParse(raw);
  if (redirect.success) {
    if (redirects >= 3) throw new HttpError(404, 'Книгу не знайдено.');
    return fetchWork(shortId(redirect.data.location), signal, redirects + 1);
  }

  return toBookDetails(workSchema.parse(raw));
}

export const bookRepository: BookRepository = {
  async search(params, signal) {
    const dto = searchResponseSchema.parse(await getJson(buildSearchUrl(params), signal));
    return {
      books: dto.docs.map(toBookSummary),
      total: dto.numFound,
      page: params.page,
      totalPages: Math.ceil(dto.numFound / PAGE_SIZE),
    };
  },
  getById: (id, signal) => fetchWork(id, signal),
};
