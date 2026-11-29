import { describe, expect, it } from 'vitest';
import { createLibraryRepository } from './api/libraryRepository';
import { EMPTY_CHANGES, buildEntry, progressPercent } from './model/entry';
import { entryFormSchema } from './model/entryFormSchema';
import { parseLibraryFilters, selectEntries } from './model/librarySelectors';

const book = (bookId: string, title: string) => ({ bookId, title, authors: [], coverUrl: null });
const valid = { status: 'reading', totalPages: '300', currentPage: '30', rating: '', notes: '' };

describe('валідація форми читання', () => {
  it('перетворює рядки на числа', () => {
    expect(entryFormSchema.parse(valid)).toMatchObject({
      totalPages: 300,
      currentPage: 30,
      rating: null,
    });
  });

  it.each([
    [{ currentPage: '301' }, 'currentPage'],
    [{ status: 'want' }, 'currentPage'],
    [{ rating: '5' }, 'rating'],
    [{ totalPages: 'abc' }, 'totalPages'],
  ])('відхиляє %o', (patch, field) => {
    const result = entryFormSchema.safeParse({ ...valid, ...patch });
    expect(result.error?.issues.map((i) => i.path[0])).toContain(field);
  });
});

describe('модель бібліотеки', () => {
  it('для прочитаної книги виставляє 100% і дату завершення', () => {
    const entry = buildEntry(
      book('1', 'A'),
      { ...EMPTY_CHANGES, status: 'finished', totalPages: 200 },
      undefined,
    );
    expect(progressPercent(entry)).toBe(100);
    expect(entry.finishedAt).not.toBeNull();
  });

  it('фільтрує та сортує записи', () => {
    const entries = [
      buildEntry(book('1', 'Бета'), EMPTY_CHANGES, undefined),
      buildEntry(book('2', 'Альфа'), EMPTY_CHANGES, undefined),
      buildEntry(book('3', 'Гама'), { ...EMPTY_CHANGES, status: 'reading' }, undefined),
    ];
    const filters = parseLibraryFilters(new URLSearchParams('status=want&sort=title'));
    expect(selectEntries(entries, filters).map((e) => e.title)).toEqual(['Альфа', 'Бета']);
  });
});

describe('LibraryRepository', () => {
  it('створює, оновлює та видаляє записи', async () => {
    const repository = createLibraryRepository({ storage: localStorage });
    const entry = buildEntry(book('1', 'A'), EMPTY_CHANGES, undefined);

    await repository.save(entry);
    await repository.save({ ...entry, notes: 'нотатка' });
    expect(await repository.list()).toEqual([{ ...entry, notes: 'нотатка' }]);

    await repository.remove('1');
    expect(await repository.list()).toEqual([]);
  });

  it('нічого не записує, якщо збереження недоступне', async () => {
    const repository = createLibraryRepository({ storage: localStorage, shouldFail: () => true });
    const entry = buildEntry(book('1', 'A'), EMPTY_CHANGES, undefined);

    await expect(repository.save(entry)).rejects.toThrow('імітація');
    expect(await repository.list()).toEqual([]);
  });
});
