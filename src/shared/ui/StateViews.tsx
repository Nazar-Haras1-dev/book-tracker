import type { ReactNode } from 'react';
import { errorMessage } from '../lib/errorMessage';
import { Button } from './Button';

export function Loader({ label = 'Завантаження…' }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-12">
      <span
        aria-hidden="true"
        className="size-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"
      />
      <span>{label}</span>
    </div>
  );
}

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  retrying?: boolean;
}

export function ErrorState({ error, onRetry, retrying }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-300 bg-red-50 p-6 text-center text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-100"
    >
      <p className="font-semibold">Не вдалося виконати операцію</p>
      <p className="mt-1">{errorMessage(error)}</p>
      {onRetry && (
        <Button className="mt-4" onClick={onRetry} pending={retrying}>
          Спробувати ще раз
        </Button>
      )}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-600">
      <p className="text-lg font-semibold">{title}</p>
      {description && <p className="mt-1 text-slate-600 dark:text-slate-400">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
