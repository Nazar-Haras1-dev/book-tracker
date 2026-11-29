import { Link } from 'react-router';
import { useDocumentTitle } from '../shared/lib/useDocumentTitle';
import { EmptyState } from '../shared/ui/StateViews';
import { buttonVariants } from '../shared/ui/styles';

export default function NotFoundPage() {
  useDocumentTitle('Сторінку не знайдено');
  return (
    <EmptyState
      title="404 — сторінку не знайдено"
      description="Перевірте адресу або поверніться до каталогу."
      action={
        <Link to="/" className={buttonVariants.primary}>
          До каталогу
        </Link>
      }
    />
  );
}
