import { Link, useParams } from 'react-router';
import { useAuthor, useAuthorWorks } from '../features/authors/queries';
import { useDocumentTitle } from '../shared/lib/useDocumentTitle';
import { BookCover } from '../shared/ui/BookCover';
import { EmptyState, ErrorState, Loader } from '../shared/ui/StateViews';
import { cardClass } from '../shared/ui/styles';

export default function AuthorPage() {
  const { authorId = '' } = useParams();
  const author = useAuthor(authorId);
  const works = useAuthorWorks(authorId, author.isSuccess);
  useDocumentTitle(author.data?.name ?? 'Автор');

  if (author.isPending) return <Loader label="Завантажуємо автора…" />;
  if (author.isError) {
    return <ErrorState error={author.error} onRetry={() => void author.refetch()} />;
  }

  const { name, bio, birthDate, deathDate, photoUrl } = author.data;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 sm:flex-row">
        {photoUrl && (
          <img src={photoUrl} alt={`Фото: ${name}`} className="w-40 self-start rounded-lg" />
        )}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">{name}</h1>
          {(birthDate || deathDate) && (
            <p>
              {birthDate ?? '?'} — {deathDate ?? ''}
            </p>
          )}
          <p className="whitespace-pre-line">{bio ?? 'Біографія поки що відсутня.'}</p>
        </div>
      </div>

      <section aria-labelledby="works-title" className="space-y-4">
        <h2 id="works-title" className="text-2xl font-semibold">
          Твори автора
        </h2>
        {works.isPending ? (
          <Loader label="Завантажуємо твори…" />
        ) : works.isError ? (
          <ErrorState error={works.error} onRetry={() => void works.refetch()} />
        ) : works.data.length === 0 ? (
          <EmptyState title="Творів не знайдено" />
        ) : (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
            {works.data.map((work) => (
              <li key={work.id} className={`${cardClass} p-3`}>
                <Link to={`/books/${work.id}`} className="flex flex-col gap-2 hover:underline">
                  <BookCover url={work.coverUrl} title={work.title} className="w-full" />
                  <span className="text-sm font-medium">{work.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
