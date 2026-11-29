import { z } from 'zod';
import { libraryEntrySchema, type LibraryEntry } from '../model/types';

export interface LibraryRepository {
  list(): Promise<LibraryEntry[]>;
  save(entry: LibraryEntry): Promise<LibraryEntry>;
  remove(bookId: string): Promise<void>;
}

interface Options {
  storage: Pick<Storage, 'getItem' | 'setItem'>;
  delayMs?: number;
  shouldFail?: () => boolean;
}

export const LIBRARY_STORAGE_KEY = 'book-tracker:library';

export function createLibraryRepository({
  storage,
  delayMs = 0,
  shouldFail = () => false,
}: Options): LibraryRepository {
  const wait = () => new Promise((resolve) => setTimeout(resolve, delayMs));

  const read = (): LibraryEntry[] => {
    const raw = storage.getItem(LIBRARY_STORAGE_KEY);
    if (!raw) return [];
    try {
      return z.array(libraryEntrySchema).parse(JSON.parse(raw));
    } catch {
      throw new Error('Збережені дані бібліотеки пошкоджені.');
    }
  };

  const write = (entries: LibraryEntry[]) => {
    try {
      storage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      throw new Error('Сховище браузера переповнене або недоступне.');
    }
  };

  const assertAvailable = () => {
    if (shouldFail()) throw new Error('Сервіс збереження недоступний (імітація помилки).');
  };

  return {
    async list() {
      await wait();
      return read();
    },
    async save(entry) {
      await wait();
      assertAvailable();
      const valid = libraryEntrySchema.parse(entry);
      const entries = read();
      const exists = entries.some((e) => e.bookId === valid.bookId);
      write(
        exists
          ? entries.map((e) => (e.bookId === valid.bookId ? valid : e))
          : [...entries, valid],
      );
      return valid;
    },
    async remove(bookId) {
      await wait();
      assertAvailable();
      write(read().filter((e) => e.bookId !== bookId));
    },
  };
}
