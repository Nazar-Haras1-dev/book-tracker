import { coverUrl, shortId, textValue } from '../../../shared/api/openLibrary';
import type { BookDetails, BookSummary } from '../model/types';
import type { SearchResponseDto, WorkDto } from './dto';

export function toBookSummary(doc: SearchResponseDto['docs'][number]): BookSummary {
  return {
    id: shortId(doc.key),
    title: doc.title ?? 'Без назви',
    authors: doc.author_name ?? [],
    firstPublishYear: doc.first_publish_year ?? null,
    coverUrl: coverUrl(doc.cover_i),
    rating: doc.ratings_average ? Math.round(doc.ratings_average * 10) / 10 : null,
    editionCount: doc.edition_count ?? 0,
    pages: doc.number_of_pages_median ?? null,
  };
}

export function toBookDetails(dto: WorkDto): BookDetails {
  return {
    id: shortId(dto.key),
    title: dto.title ?? 'Без назви',
    description: textValue(dto.description),
    coverUrl: coverUrl(dto.covers?.find((id) => id !== null && id > 0), 'L'),
    subjects: (dto.subjects ?? []).slice(0, 12),
    authorIds: [
      ...new Set((dto.authors ?? []).flatMap((a) => (a.author ? [shortId(a.author.key)] : []))),
    ],
    firstPublished: dto.first_publish_date ?? null,
  };
}
