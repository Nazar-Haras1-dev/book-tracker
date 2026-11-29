import { z } from 'zod';

export const searchResponseSchema = z.object({
  numFound: z.number(),
  docs: z.array(
    z.object({
      key: z.string(),
      title: z.string().optional(),
      author_name: z.array(z.string()).optional(),
      first_publish_year: z.number().optional(),
      cover_i: z.number().optional(),
      ratings_average: z.number().optional(),
      edition_count: z.number().optional(),
      number_of_pages_median: z.number().optional(),
    }),
  ),
});

const textSchema = z.union([z.string(), z.object({ value: z.string() })]);

export const workSchema = z.object({
  key: z.string(),
  title: z.string().optional(),
  description: textSchema.optional(),
  covers: z.array(z.number().nullable()).optional(),
  subjects: z.array(z.string()).optional(),
  first_publish_date: z.string().optional(),
  authors: z.array(z.object({ author: z.object({ key: z.string() }).optional() })).optional(),
});

export const redirectSchema = z.object({
  type: z.object({ key: z.literal('/type/redirect') }),
  location: z.string(),
});

export type SearchResponseDto = z.infer<typeof searchResponseSchema>;
export type WorkDto = z.infer<typeof workSchema>;
