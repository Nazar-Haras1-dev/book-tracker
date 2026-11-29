import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { BookCover } from '../../../shared/ui/BookCover';
import { cardClass } from '../../../shared/ui/styles';
import type { ViewMode } from '../../../shared/store/preferencesStore';
import type { BookSummary } from '../model/types';

interface BookCardProps {
  book: BookSummary;
  view: ViewMode;
  onPrefetch: (id: string) => void;
  actions?: ReactNode;
}

export function BookCard({ book, view, onPrefetch, actions }: BookCardProps) {
  const list = view === 'list';

  return (
    <article className={`${cardClass} flex gap-3 p-3 ${list ? 'flex-row' : 'h-full flex-col'}`}>
      <BookCover
        url={book.coverUrl}
        title={book.title}
        className={list ? 'w-20 shrink-0 self-start' : 'w-full'}
      />
      <div className="flex grow flex-col gap-1">
        <h2 className="font-semibold leading-snug">
          <Link
            to={`/books/${book.id}`}
            className="hover:underline"
            onMouseEnter={() => onPrefetch(book.id)}
            onFocus={() => onPrefetch(book.id)}
          >
            {book.title}
          </Link>
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {book.authors.slice(0, 2).join(', ') || 'Автор невідомий'}
        </p>
        <p className="text-sm">
          {book.firstPublishYear ?? 'Рік невідомий'}
          {book.rating !== null && ` · ★ ${book.rating}`}
        </p>
        {actions && <div className="mt-auto pt-2">{actions}</div>}
      </div>
    </article>
  );
}
