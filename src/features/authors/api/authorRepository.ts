import { z } from 'zod';
import { getJson } from '../../../shared/api/httpClient';
import { API_URL, authorPhotoUrl, coverUrl, shortId, textValue } from '../../../shared/api/openLibrary';
import type { Author, AuthorWork } from '../model/types';

const authorSchema = z.object({
  key: z.string(),
  name: z.string().optional(),
  bio: z.union([z.string(), z.object({ value: z.string() })]).optional(),
  birth_date: z.string().optional(),
  death_date: z.string().optional(),
  photos: z.array(z.number().nullable()).optional(),
});

const worksSchema = z.object({
  entries: z.array(
    z.object({
      key: z.string(),
      title: z.string().optional(),
      covers: z.array(z.number().nullable()).optional(),
    }),
  ),
});

export interface AuthorRepository {
  getById(id: string, signal?: AbortSignal): Promise<Author>;
  getWorks(id: string, signal?: AbortSignal): Promise<AuthorWork[]>;
}

const authorUrl = (id: string) => `${API_URL}/authors/${encodeURIComponent(id)}`;

export const authorRepository: AuthorRepository = {
  async getById(id, signal) {
    const dto = authorSchema.parse(await getJson(`${authorUrl(id)}.json`, signal));
    const photo = dto.photos?.find((p) => p !== null && p > 0);
    return {
      id: shortId(dto.key),
      name: dto.name ?? 'Невідомий автор',
      bio: textValue(dto.bio),
      birthDate: dto.birth_date ?? null,
      deathDate: dto.death_date ?? null,
      photoUrl: authorPhotoUrl(photo),
    };
  },
  async getWorks(id, signal) {
    const raw = await getJson(`${authorUrl(id)}/works.json?limit=12`, signal);
    return worksSchema.parse(raw).entries.map((work) => ({
      id: shortId(work.key),
      title: work.title ?? 'Без назви',
      coverUrl: coverUrl(work.covers?.find((c) => c !== null && c > 0)),
    }));
  },
};
