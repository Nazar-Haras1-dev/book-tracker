export interface BookSummary {
  id: string;
  title: string;
  authors: string[];
  firstPublishYear: number | null;
  coverUrl: string | null;
  rating: number | null;
  editionCount: number;
  pages: number | null;
}

export interface BookDetails {
  id: string;
  title: string;
  description: string | null;
  coverUrl: string | null;
  subjects: string[];
  authorIds: string[];
  firstPublished: string | null;
}

export interface BookPage {
  books: BookSummary[];
  total: number;
  page: number;
  totalPages: number;
}
