import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpError } from '../../shared/api/httpClient';
import { bookRepository } from './api/bookRepository';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

afterEach(() => vi.unstubAllGlobals());

describe('bookRepository', () => {
  it('перетворює відповідь API на модель UI', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        json({
          numFound: 41,
          docs: [{ key: '/works/OL1W', title: 'Dune', cover_i: 5, ratings_average: 4.267 }],
        }),
      ),
    );

    const page = await bookRepository.search({ q: 'dune', subject: '', sort: 'relevance', page: 1 });

    expect(page.totalPages).toBe(3);
    expect(page.books[0]).toMatchObject({ id: 'OL1W', rating: 4.3, authors: [] });
    expect(page.books[0].coverUrl).toContain('/b/id/5-M.jpg');
  });

  it('переходить за перенаправленням обʼєднаного твору', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        json({ type: { key: '/type/redirect' }, location: '/works/OL2W', key: '/works/OL1W' }),
      )
      .mockResolvedValueOnce(
        json({ key: '/works/OL2W', title: 'Dune', description: { value: 'Пустеля' } }),
      );
    vi.stubGlobal('fetch', fetchMock);

    await expect(bookRepository.getById('OL1W')).resolves.toMatchObject({
      id: 'OL2W',
      description: 'Пустеля',
    });
  });

  it('повертає HttpError зі статусом', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({}, 404)));
    await expect(bookRepository.getById('OL0W')).rejects.toBeInstanceOf(HttpError);
  });
});
