import { describe, expect, it } from 'vitest';
import { buildSearchUrl } from './api/bookRepository';
import { parseCatalogParams, toSearchParams } from './model/catalogParams';

describe('query-параметри каталогу', () => {
  it('замінює некоректні значення на безпечні', () => {
    const params = parseCatalogParams(new URLSearchParams('q=ab&sort=boom&page=-3&subject=x'));
    expect(params).toEqual({ q: '', subject: '', sort: 'relevance', page: 1 });
  });

  it('не записує в URL значення за замовчуванням', () => {
    const url = toSearchParams({ q: 'dune', subject: '', sort: 'relevance', page: 1 });
    expect(url.toString()).toBe('q=dune');
  });

  it('перетворює параметри на запит до API', () => {
    const url = new URL(
      buildSearchUrl({ q: 'dune', subject: 'fantasy', sort: 'new', page: 2 }),
    );
    expect(url.searchParams.get('q')).toBe('dune subject_key:fantasy');
    expect(url.searchParams.get('sort')).toBe('new');
    expect(url.searchParams.get('page')).toBe('2');
  });
});
