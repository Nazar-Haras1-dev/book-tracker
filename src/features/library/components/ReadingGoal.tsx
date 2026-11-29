import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { usePreferencesStore } from '../../../shared/store/preferencesStore';
import { useToastStore } from '../../../shared/store/toastStore';
import { Button } from '../../../shared/ui/Button';
import { Field } from '../../../shared/ui/Field';
import { cardClass, inputClass } from '../../../shared/ui/styles';

const goalSchema = z.object({
  goal: z
    .number('Введіть число')
    .int('Лише ціле число')
    .min(1, 'Щонайменше 1 книга')
    .max(500, 'Не більше 500 книг'),
});

type GoalValues = z.infer<typeof goalSchema>;

export function ReadingGoal({ finished, year }: { finished: number; year: number }) {
  const goal = usePreferencesStore((s) => s.yearlyGoal);
  const setGoal = usePreferencesStore((s) => s.setYearlyGoal);
  const showToast = useToastStore((s) => s.show);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GoalValues>({ resolver: zodResolver(goalSchema), defaultValues: { goal } });

  const onSubmit = (values: GoalValues) => {
    setGoal(values.goal);
    showToast({ tone: 'success', message: 'Ціль на рік оновлено' });
  };

  return (
    <section className={`${cardClass} grid gap-4 p-5 md:grid-cols-2`} aria-labelledby="goal-title">
      <div>
        <h2 id="goal-title" className="text-lg font-semibold">
          Ціль на {year} рік
        </h2>
        <p className="my-2">
          Прочитано {finished} з {goal}
        </p>
        <progress
          value={Math.min(finished, goal)}
          max={goal}
          aria-label="Прогрес річної цілі"
          className="h-3 w-full"
        />
      </div>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex items-start gap-3">
        <div className="grow">
          <Field id="goal" label="Книг за рік" error={errors.goal?.message}>
            <input
              id="goal"
              type="number"
              className={inputClass}
              aria-invalid={Boolean(errors.goal)}
              aria-describedby={errors.goal ? 'goal-error' : undefined}
              {...register('goal', { valueAsNumber: true })}
            />
          </Field>
        </div>
        <Button type="submit" className="mt-6 h-[42px]">
          Оновити
        </Button>
      </form>
    </section>
  );
}
