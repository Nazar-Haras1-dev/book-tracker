import { useSearchParams } from 'react-router';
import { BookCard } from '../features/books/components/BookCard';
import { SearchForm } from '../features/books/components/SearchForm';
import {
  parseCatalogParams,
  toSearchParams,
  type SearchFormValues,
} from '../features/books/model/catalogParams';
import { useBooks, usePrefetchBook, usePrefetchBookList } from '../features/books/queries';
import { QuickAddButton } from '../features/library/components/QuickAddButton';
import { useDocumentTitle } from '../shared/lib/useDocumentTitle';
import { usePreferencesStore } from '../shared/store/preferencesStore';
import { Button } from '../shared/ui/Button';
import { Pagination } from '../shared/ui/Pagination';
import { EmptyState, ErrorState, Loader } from '../shared/ui/StateViews';

export default function CatalogPage() {
  useDocumentTitle('Каталог');
  const [searchParams, setSearchParams] = useSearchParams();
  const params = parseCatalogParams(searchParams);
  const books = useBooks(params);
  const prefetchBook = usePrefetchBook();
  const prefetchList = usePrefetchBookList();

  const viewMode = usePreferencesStore((s) => s.viewMode);
  const setViewMode = usePreferencesStore((s) => s.setViewMode);
  const recent = usePreferencesStore((s) => s.recentSearches);
  const addRecent = usePreferencesStore((s) => s.addRecentSearch);
  const clearRecent = usePreferencesStore((s) => s.clearRecentSearches);

  const search = (values: SearchFormValues) => {
    if (values.q) addRecent(values.q);
    setSearchParams(toSearchParams({ ...values, page: 1 }));
  };

  const goToPage = (page: number) => {
    setSearchParams(toSearchParams({ ...params, page }));
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Каталог книг</h1>

      <SearchForm
        key={`${params.q}|${params.subject}|${params.sort}`}
        defaultValues={{ q: params.q, subject: params.subject, sort: params.sort }}
        onSearch={search}
      />

      {recent.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>Нещодавні запити:</span>
          {recent.map((q) => (
            <Button key={q} variant="secondary" onClick={() => search({ ...params, q })}>
              {q}
            </Button>
          ))}
          <button type="button" className="underline" onClick={clearRecent}>
            Очистити
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status">
          {books.isFetching
            ? 'Оновлення результатів…'
            : books.data && `Знайдено: ${books.data.total.toLocaleString('uk-UA')}`}
        </p>
        <div role="group" aria-label="Вигляд списку" className="flex gap-2">
          {(['grid', 'list'] as const).map((mode) => (
            <Button
              key={mode}
              variant={viewMode === mode ? 'primary' : 'secondary'}
              aria-pressed={viewMode === mode}
              onClick={() => setViewMode(mode)}
            >
              {mode === 'grid' ? 'Плитка' : 'Список'}
            </Button>
          ))}
        </div>
      </div>

      {books.isError && (
        <ErrorState
          error={books.error}
          onRetry={() => void books.refetch()}
          retrying={books.isFetching}
        />
      )}

      {books.isPending && <Loader label="Шукаємо книги…" />}

      {books.data && books.data.books.length === 0 && (
        <EmptyState
          title="Нічого не знайдено"
          description="Спробуйте інший запит або приберіть фільтри."
          action={<Button onClick={() => setSearchParams({})}>Скинути пошук</Button>}
        />
      )}

      {books.data && books.data.books.length > 0 && (
        <>
          <ul
            className={`${
              viewMode === 'grid'
                ? 'grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5'
                : 'space-y-3'
            } ${books.isPlaceholderData ? 'opacity-60' : ''}`}
          >
            {books.data.books.map((book) => (
              <li key={book.id}>
                <BookCard
                  book={book}
                  view={viewMode}
                  onPrefetch={prefetchBook}
                  actions={
                    <QuickAddButton
                      book={{
                        bookId: book.id,
                        title: book.title,
                        authors: book.authors,
                        coverUrl: book.coverUrl,
                      }}
                      totalPages={book.pages}
                    />
                  }
                />
              </li>
            ))}
          </ul>
          <Pagination
            page={params.page}
            totalPages={Math.min(books.data.totalPages, 1000)}
            onChange={goToPage}
            onPrefetchNext={() => prefetchList({ ...params, page: params.page + 1 })}
          />
        </>
      )}
    </div>
  );
}
