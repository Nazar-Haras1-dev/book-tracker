import { cardClass } from '../../../shared/ui/styles';
import { ErrorState, Loader } from '../../../shared/ui/StateViews';
import { EMPTY_CHANGES, buildEntry } from '../model/entry';
import type { BookSnapshot } from '../model/types';
import { useLibrary, useLibraryMutation } from '../queries';
import { LibraryEntryForm } from './LibraryEntryForm';

export function LibraryEntrySection({ book }: { book: BookSnapshot }) {
  const library = useLibrary();
  const mutation = useLibraryMutation();
  const entry = library.data?.find((e) => e.bookId === book.bookId);

  return (
    <section className={`${cardClass} p-5`} aria-labelledby="my-reading">
      <h2 id="my-reading" className="mb-4 text-xl font-semibold">
        Моє читання
      </h2>
      {library.isPending ? (
        <Loader label="Завантажуємо вашу бібліотеку…" />
      ) : library.isError ? (
        <ErrorState error={library.error} onRetry={() => void library.refetch()} />
      ) : (
        <div className="space-y-4">
          {mutation.isError && (
            <ErrorState
              error={mutation.error}
              onRetry={() => mutation.mutate(mutation.variables)}
            />
          )}
          <LibraryEntryForm
            initial={entry ?? EMPTY_CHANGES}
            isNew={!entry}
            pending={mutation.isPending}
            onSubmit={(changes) =>
              mutation.mutate({ type: 'save', entry: buildEntry(book, changes, entry) })
            }
            onRemove={() => entry && mutation.mutate({ type: 'remove', entry })}
          />
        </div>
      )}
    </section>
  );
}
