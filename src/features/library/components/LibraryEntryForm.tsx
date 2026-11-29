import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '../../../shared/ui/Button';
import { Field } from '../../../shared/ui/Field';
import { inputClass } from '../../../shared/ui/styles';
import {
  entryFormSchema,
  type EntryFormInput,
  type EntryFormOutput,
} from '../model/entryFormSchema';
import { STATUSES, STATUS_LABELS, type EntryChanges } from '../model/types';

interface LibraryEntryFormProps {
  initial: EntryChanges;
  isNew: boolean;
  pending: boolean;
  onSubmit: (changes: EntryChanges) => void;
  onRemove: () => void;
}

const toText = (value: number | null) => (value === null ? '' : String(value));

export function LibraryEntryForm({
  initial,
  isNew,
  pending,
  onSubmit,
  onRemove,
}: LibraryEntryFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EntryFormInput, unknown, EntryFormOutput>({
    resolver: zodResolver(entryFormSchema),
    values: {
      status: initial.status,
      totalPages: toText(initial.totalPages),
      currentPage: String(initial.currentPage),
      rating: toText(initial.rating),
      notes: initial.notes,
    },
  });

  const fieldProps = (name: keyof EntryFormInput) => ({
    id: name,
    className: inputClass,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
    ...register(name),
  });

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <Field id="status" label="Статус читання" error={errors.status?.message}>
        <select {...fieldProps('status')}>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </Field>
      <Field id="rating" label="Моя оцінка" error={errors.rating?.message}>
        <select {...fieldProps('rating')}>
          <option value="">Без оцінки</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {'★'.repeat(n)} ({n})
            </option>
          ))}
        </select>
      </Field>
      <Field id="currentPage" label="Поточна сторінка" error={errors.currentPage?.message}>
        <input inputMode="numeric" {...fieldProps('currentPage')} />
      </Field>
      <Field id="totalPages" label="Усього сторінок" error={errors.totalPages?.message}>
        <input inputMode="numeric" {...fieldProps('totalPages')} />
      </Field>
      <div className="sm:col-span-2">
        <Field id="notes" label="Нотатки" error={errors.notes?.message}>
          <textarea rows={3} {...fieldProps('notes')} />
        </Field>
      </div>
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <Button type="submit" pending={pending}>
          {isNew ? 'Додати в бібліотеку' : 'Зберегти зміни'}
        </Button>
        {!isNew && (
          <Button variant="danger" disabled={pending} onClick={onRemove}>
            Видалити з бібліотеки
          </Button>
        )}
      </div>
    </form>
  );
}
