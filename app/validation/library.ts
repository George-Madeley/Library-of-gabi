import { z } from "zod";

export const librarySchema = z.object({
  books: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      key: z.union([z.string(), z.number()]),
    })
  ),
});
