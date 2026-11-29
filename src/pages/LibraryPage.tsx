import { Link, useSearchParams } from 'react-router';
import { LibraryItem } from '../features/library/components/LibraryItem';
import { ReadingGoal } from '../features/library/components/ReadingGoal';
import { finishedInYear } from '../features/library/model/entry';
import {
  LIBRARY_SORT_OPTIONS,
  parseLibraryFilters,
  selectEntries,
} from '../features/library/model/librarySelectors';
import { STATUSES, STATUS_LABELS } from '../features/library/model/types';
import { useLibrary } from '../features/library/queries';
import { useDocumentTitle } from '../shared/lib/useDocumentTitle';
import { Button } from '../shared/ui/Button';
import { Field } from '../shared/ui/Field';
import { EmptyState, ErrorState, Loader } from '../shared/ui/StateViews';
import { buttonVariants, inputClass } from '../shared/ui/styles';

export default function LibraryPage() {
  useDocumentTitle('Моя бібліотека');
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = parseLibraryFilters(searchParams);
  const library = useLibrary();

  const setParam = (name: string, value: string, fallback: string) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value === fallback) next.delete(name);
        else next.set(name, value);
        return next;
      },
      { replace: name === 'q', flushSync: true, preventScrollReset: true },
    );
  };

  if (library.isPending) return <Loader label="Завантажуємо бібліотеку…" />;
  if (library.isError) {
    return <ErrorState error={library.error} onRetry={() => void library.refetch()} />;
  }

  const entries = library.data;
  const visible = selectEntries(entries, filters);
  const year = new Date().getFullYear();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Моя бібліотека</h1>
      <ReadingGoal year={year} finished={finishedInYear(entries, year)} />

      {entries.length === 0 ? (
        <EmptyState
          title="Бібліотека порожня"
          description="Додайте першу книгу з каталогу."
          action={
            <Link to="/" className={buttonVariants.primary}>
              Перейти до каталогу
            </Link>
          }
        />
      ) : (
        <>
          <div role="group" aria-label="Фільтр за статусом" className="flex flex-wrap gap-2">
            {(['all', ...STATUSES] as const).map((status) => {
              const count =
                status === 'all'
                  ? entries.length
                  : entries.filter((e) => e.status === status).length;
              return (
                <Button
                  key={status}
                  variant={filters.status === status ? 'primary' : 'secondary'}
                  aria-pressed={filters.status === status}
                  onClick={() => setParam('status', status, 'all')}
                >
                  {status === 'all' ? 'Усі' : STATUS_LABELS[status]} ({count})
                </Button>
              );
            })}
          </div>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <Field id="library-q" label="Пошук у бібліотеці">
              <input
                id="library-q"
                type="search"
                className={inputClass}
                value={filters.q}
                onChange={(e) => setParam('q', e.target.value, '')}
              />
            </Field>
            <Field id="library-sort" label="Сортування">
              <select
                id="library-sort"
                className={inputClass}
                value={filters.sort}
                onChange={(e) => setParam('sort', e.target.value, 'updated')}
              >
                {LIBRARY_SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          {visible.length === 0 ? (
            <EmptyState
              title="Немає книг за цими умовами"
              action={<Button onClick={() => setSearchParams({})}>Скинути фільтри</Button>}
            />
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {visible.map((entry) => (
                <li key={entry.bookId}>
                  <LibraryItem entry={entry} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
