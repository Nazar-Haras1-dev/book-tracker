import { z } from 'zod';

const optionalNumber = (schema: z.ZodNumber) =>
  z
    .string()
    .trim()
    .transform((v) => (v === '' ? null : Number(v)))
    .pipe(schema.nullable());

export const entryFormSchema = z
  .object({
    status: z.enum(['want', 'reading', 'finished', 'dropped']),
    totalPages: optionalNumber(
      z
        .number('Введіть число')
        .int('Лише ціле число')
        .min(1, 'Мінімум 1 сторінка')
        .max(20000, 'Не більше 20 000 сторінок'),
    ),
    currentPage: optionalNumber(
      z.number('Введіть число').int('Лише ціле число').min(0, 'Не менше 0'),
    ).transform((v) => v ?? 0),
    rating: optionalNumber(z.number().int().min(1).max(5)),
    notes: z.string().trim().max(500, 'Нотатка не довша за 500 символів'),
  })
  .superRefine((data, ctx) => {
    if (data.totalPages !== null && data.currentPage > data.totalPages) {
      ctx.addIssue({
        code: 'custom',
        path: ['currentPage'],
        message: 'Поточна сторінка більша за загальну кількість',
      });
    }
    if (data.status === 'want' && data.currentPage > 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['currentPage'],
        message: 'Для книги в планах прогрес має бути 0',
      });
    }
    if (data.rating !== null && (data.status === 'want' || data.status === 'reading')) {
      ctx.addIssue({
        code: 'custom',
        path: ['rating'],
        message: 'Оцінити можна лише прочитану або відкладену книгу',
      });
    }
  });

export type EntryFormInput = z.input<typeof entryFormSchema>;
export type EntryFormOutput = z.output<typeof entryFormSchema>;
