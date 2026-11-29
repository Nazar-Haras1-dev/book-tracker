import { Link } from 'react-router';
import { BookCover } from '../../../shared/ui/BookCover';
import { Button } from '../../../shared/ui/Button';
import { cardClass } from '../../../shared/ui/styles';
import { progressPercent } from '../model/entry';
import { STATUS_LABELS, type LibraryEntry } from '../model/types';
import { useLibraryMutation } from '../queries';

export function LibraryItem({ entry }: { entry: LibraryEntry }) {
  const mutation = useLibraryMutation();
  const percent = progressPercent(entry);

  return (
    <article className={`${cardClass} flex gap-4 p-4`}>
      <BookCover url={entry.coverUrl} title={entry.title} className="w-20 shrink-0 self-start" />
      <div className="flex grow flex-col gap-1">
        <h2 className="font-semibold">
          <Link to={`/books/${entry.bookId}`} className="hover:underline">
            {entry.title}
          </Link>
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {entry.authors.join(', ') || 'Автор невідомий'}
        </p>
        <p className="text-sm">
          {STATUS_LABELS[entry.status]}
          {entry.rating !== null && ` · ★ ${entry.rating}`}
        </p>
        {percent !== null && (
          <label className="flex items-center gap-2 text-sm">
            <progress value={percent} max={100} className="h-2 grow" />
            {percent}%
          </label>
        )}
        {entry.notes && <p className="text-sm italic">{entry.notes}</p>}
        <div className="mt-auto pt-2">
          <Button
            variant="secondary"
            pending={mutation.isPending}
            onClick={() => mutation.mutate({ type: 'remove', entry })}
            aria-label={`Видалити «${entry.title}»`}
          >
            Видалити
          </Button>
        </div>
      </div>
    </article>
  );
}
