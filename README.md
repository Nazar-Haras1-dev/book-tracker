Book Tracker

SPA для пошуку книг і ведення власної бібліотеки: каталог, деталі книги та автора, статус і прогрес читання, оцінки, нотатки та річна ціль.

**Предметна область:** книги (варіант 3). **Джерело даних:** [Open Library API](https://openlibrary.org/developers/api) 

**Deployed version:** https://Nazar-Haras1-dev.github.io/book-tracker/
## Запуск

Потрібен Node.js 22.22.2 або новіший (`.nvmrc`).

```bash
npm ci
npm run dev       
npm run check     
npm run preview   
```
## Стек

React 19, TypeScript, React Router 8, TanStack Query 5, Zustand 5, React Hook Form + Zod, Tailwind CSS 4, Vite, Vitest + Testing Library.

## Маршрути

| Маршрут | Сторінка | Параметри |
|---|---|---|
| `/` | каталог | `q`, `subject`, `sort`, `page` |
| `/books/:bookId` | деталі книги та форма читання | |
| `/authors/:authorId` | автор і його твори | |
| `/library` | власна бібліотека | `status`, `q`, `sort` |
| `/settings` | тема та демонстрація помилок | |
| `*` | 404 | |

## Архітектура

Обрано **feature-first**: код однієї предметної області (API, модель, запити, компоненти) лежить разом, тому зміни локальні.

```
src/
  app/        провайдери, router, QueryClient, layout
  pages/      сторінки — поєднують кілька features
  features/
    books/    api (repository, DTO, mappers), model, queries, components
    authors/  api, model, queries
    library/  api (repository), model, queries, components
  shared/     httpClient, спільні UI-компоненти, Zustand stores, утиліти
```

Напрямок залежностей: `app → pages → features → shared`. ESLint забороняє `shared` імпортувати вищі рівні, а `features` — імпортувати `pages` та `app`. `books` не залежить від `library`: сторінка каталогу передає кнопку бібліотеки в `BookCard` через проп `actions`.

### Data-access

`UI → query hook → Repository → httpClient → Open Library`

- `shared/api/httpClient.ts` — єдине місце з `fetch`: таймаут, скасування, перетворення помилок на `HttpError`.
- Repository перевіряє відповідь Zod-схемою та перетворює DTO API на модель UI (`cover_i` → `coverUrl`, `/works/OL1W` → `OL1W`, перенаправлення обʼєднаних творів).
- `LibraryRepository` зберігає бібліотеку в `localStorage` з асинхронним інтерфейсом. Open Library не приймає змін без авторизації, тому це власна сутність; реалізацію можна замінити на HTTP без змін в UI.

### Розподіл state

| State | Де зберігається |
|---|---|
| Книги, автори (server state) | TanStack Query |
| Бібліотека (дані за асинхронним repository) | TanStack Query, persistence — `LibraryRepository` |
| Тема, вигляд списку, історія пошуку, річна ціль, режим помилок | Zustand + `persist` |
| Повідомлення (toasts) | Zustand без persistence |
| Пошук, фільтри, сортування, сторінка | URL (query params) |
| Значення форм | React Hook Form |

Дані не дублюються: бібліотека не копіюється в Zustand, а лічильники та відфільтрований список обчислюються під час рендеру.

### Mutations

`useLibraryMutation`: optimistic update кешу → виклик repository → у разі помилки rollback саме цього запису та повідомлення з кнопкою «Повторити» → інвалідація після останньої зміни в черзі.

## Реалізовані розширення

- optimistic update з rollback;
- lazy routes (code splitting);
- prefetch деталей книги та наступної сторінки;
- dependent queries (книга → автори → твори);
- темна тема з persistence;
- component та unit tests;
- клавіатурна доступність (skip link, ARIA, видимий фокус).

