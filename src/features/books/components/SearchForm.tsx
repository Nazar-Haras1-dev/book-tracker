import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '../../../shared/ui/Button';
import { Field } from '../../../shared/ui/Field';
import { inputClass } from '../../../shared/ui/styles';
import {
  SORT_OPTIONS,
  SUBJECTS,
  searchFormSchema,
  type SearchFormValues,
} from '../model/catalogParams';

interface SearchFormProps {
  defaultValues: SearchFormValues;
  onSearch: (values: SearchFormValues) => void;
}

export function SearchForm({ defaultValues, onSearch }: SearchFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SearchFormValues>({ resolver: zodResolver(searchFormSchema), defaultValues });

  const submit = handleSubmit(onSearch);

  return (
    <form
      role="search"
      noValidate
      onSubmit={submit}
      className="grid items-start gap-3 md:grid-cols-[1fr_auto_auto_auto]"
    >
      <Field id="q" label="Назва, автор або ISBN" error={errors.q?.message}>
        <input
          id="q"
          type="search"
          placeholder="Наприклад, Tolkien"
          className={inputClass}
          aria-invalid={Boolean(errors.q)}
          aria-describedby={errors.q ? 'q-error' : undefined}
          {...register('q')}
        />
      </Field>
      <Field id="subject" label="Жанр">
        <select id="subject" className={inputClass} {...register('subject', { onChange: submit })}>
          {SUBJECTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </Field>
      <Field id="sort" label="Сортування">
        <select id="sort" className={inputClass} {...register('sort', { onChange: submit })}>
          {SORT_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </Field>
      <Button type="submit" className="md:mt-6 md:h-[42px]">
        Знайти
      </Button>
    </form>
  );
}
