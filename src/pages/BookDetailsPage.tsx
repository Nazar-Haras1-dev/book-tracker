import { Link, useNavigate, useParams } from 'react-router';
import { useAuthorsByIds } from '../features/authors/queries';
import { useBook } from '../features/books/queries';
import { LibraryEntrySection } from '../features/library/components/LibraryEntrySection';
import { useDocumentTitle } from '../shared/lib/useDocumentTitle';
import { BookCover } from '../shared/ui/BookCover';
import { Button } from '../shared/ui/Button';
import { ErrorState, Loader } from '../shared/ui/StateViews';
import { linkClass } from '../shared/ui/styles';

export default function BookDetailsPage() {
  const { bookId = '' } = useParams();
  const navigate = useNavigate();
  const book = useBook(bookId);
  const authors = useAuthorsByIds(book.data?.authorIds ?? []);
  useDocumentTitle(book.data?.title ?? 'Книга');

  if (book.isPending) return <Loader label="Завантажуємо книгу…" />;
  if (book.isError) {
    return (
      <ErrorState
        error={book.error}
        onRetry={() => void book.refetch()}
        retrying={book.isFetching}
      />
    );
  }

  const data = book.data;
  const authorsLoading = authors.some((a) => a.isPending);
  const failedAuthors = authors.filter((a) => a.isError);
  const authorNames = authors.flatMap((a) => (a.data ? [a.data.name] : []));

  return (
    <div className="space-y-6">
      <Button
        variant="secondary"
        onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))}
      >
        ← Назад
      </Button>
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <BookCover url={data.coverUrl} title={data.title} className="w-full max-w-[220px]" />
        <div className="space-y-3">
          <h1 className="text-3xl font-bold">{data.title}</h1>
          <p>
            <span className="font-medium">Автори: </span>
            {authorsLoading && 'завантаження…'}
            {authors.map(
              (a) =>
                a.data && (
                  <Link key={a.data.id} to={`/authors/${a.data.id}`} className={`mr-3 ${linkClass}`}>
                    {a.data.name}
                  </Link>
                ),
            )}
            {data.authorIds.length === 0 && 'невідомі'}
            {failedAuthors.length > 0 && (
              <button
                type="button"
                className="underline"
                onClick={() => failedAuthors.forEach((a) => void a.refetch())}
              >
                Не вдалося завантажити, повторити
              </button>
            )}
          </p>
          {data.firstPublished && <p>Вперше опубліковано: {data.firstPublished}</p>}
          <p className="whitespace-pre-line">{data.description ?? 'Опис поки що відсутній.'}</p>
          {data.subjects.length > 0 && (
            <ul aria-label="Теми" className="flex flex-wrap gap-2">
              {data.subjects.map((subject) => (
                <li
                  key={subject}
                  className="rounded-full bg-slate-200 px-3 py-1 text-sm dark:bg-slate-700"
                >
                  {subject}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {}
      {authorsLoading ? (
        <Loader label="Готуємо форму…" />
      ) : (
        <LibraryEntrySection
          key={data.id}
          book={{
            bookId,
            title: data.title,
            authors: authorNames,
            coverUrl: data.coverUrl,
          }}
        />
      )}
    </div>
  );
}
