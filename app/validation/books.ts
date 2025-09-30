import { z } from "zod";

export const workDataSchema = z.object({
  description: z.string().optional(),
  title: z.string(),
  covers: z.array(z.number()).optional(),
  key: z.string(),
  authors: z
    .array(
      z.object({
        author: z.object({ key: z.string() }),
        type: z.object({ key: z.string() }),
      })
    )
    .optional(),
  type: z.object({ key: z.string() }),
  subjects: z.array(z.string()).optional(),
  links: z
    .array(
      z.object({
        title: z.string(),
        url: z.string(),
        type: z.object({ key: z.string() }),
      })
    )
    .optional(),
  latest_revision: z.number().optional(),
  revision: z.number().optional(),
  created: z
    .object({
      type: z.string(),
      value: z.string(),
    })
    .optional(),
  last_modified: z
    .object({
      type: z.string(),
      value: z.string(),
    })
    .optional(),
});

export const docSchema = z.object({
  author_key: z.array(z.string()),
  author_name: z.array(z.string()),
  cover_edition_key: z.string().optional(),
  cover_i: z.number().optional(),
  ebook_access: z.string().optional(),
  edition_count: z.number().optional(),
  first_publish_year: z.number().optional(),
  has_fulltext: z.boolean().optional(),
  ia: z.array(z.string()).optional(),
  ia_collection_s: z.string().optional(),
  key: z.string(),
  language: z.array(z.string()).optional(),
  lending_edition_s: z.string().optional(),
  lending_identifier_s: z.string().optional(),
  public_scan_b: z.boolean().optional(),
  title: z.string(),
  work: workDataSchema.optional(),
});

export const bookSchema = z.object({
  numFound: z.number(),
  start: z.number(),
  numFoundExact: z.boolean(),
  num_found: z.number(),
  documentation_url: z.string(),
  q: z.string(),
  offset: z.null().or(z.number()).optional(),
  docs: z.array(docSchema),
});
