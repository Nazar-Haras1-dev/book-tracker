import { Link } from 'react-router';
import { Button } from '../../../shared/ui/Button';
import { linkClass } from '../../../shared/ui/styles';
import { EMPTY_CHANGES, buildEntry } from '../model/entry';
import { STATUS_LABELS, type BookSnapshot } from '../model/types';
import { useLibrary, useLibraryMutation } from '../queries';

interface QuickAddButtonProps {
  book: BookSnapshot;
  totalPages: number | null;
}

export function QuickAddButton({ book, totalPages }: QuickAddButtonProps) {
  const library = useLibrary();
  const mutation = useLibraryMutation();
  const entry = library.data?.find((e) => e.bookId === book.bookId);

  if (entry) {
    return (
      <Link to={`/books/${book.bookId}`} className={`text-sm font-medium ${linkClass}`}>
        ✓ {STATUS_LABELS[entry.status]}
      </Link>
    );
  }

  return (
    <Button
      variant="secondary"
      className="w-full"
      pending={mutation.isPending}
      disabled={!library.isSuccess}
      onClick={() =>
        mutation.mutate({
          type: 'save',
          entry: buildEntry(book, { ...EMPTY_CHANGES, totalPages }, undefined),
        })
      }
    >
      + У бібліотеку
    </Button>
  );
}
