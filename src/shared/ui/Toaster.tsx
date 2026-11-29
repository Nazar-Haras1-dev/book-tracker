import { useEffect } from 'react';
import { useToastStore, type Toast } from '../store/toastStore';

function ToastItem({ toast }: { toast: Toast }) {
  const dismiss = useToastStore((s) => s.dismiss);

  useEffect(() => {
    if (toast.action) return;
    const timer = setTimeout(() => dismiss(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [toast, dismiss]);

  const tone = toast.tone === 'success' ? 'bg-emerald-700' : 'bg-red-700';

  return (
    <li className={`${tone} flex items-center gap-3 rounded-lg px-4 py-3 text-white shadow-lg`}>
      <span className="grow">{toast.message}</span>
      {toast.action && (
        <button
          type="button"
          className="font-semibold underline"
          onClick={() => {
            dismiss(toast.id);
            toast.action?.run();
          }}
        >
          {toast.action.label}
        </button>
      )}
      <button type="button" aria-label="Закрити повідомлення" onClick={() => dismiss(toast.id)}>
        ✕
      </button>
    </li>
  );
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);

  return (
    <ul
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-96"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </ul>
  );
}
