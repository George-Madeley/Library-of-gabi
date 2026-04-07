import z from "zod";

const getBookSchema = z.object({
  isbn: z.string().trim().min(1, "ISBN is required"),
});

type GetBookSchema = z.infer<typeof getBookSchema>;

export type GetBookResult =
  | {
      data: unknown;
      error: null;
      isbn: string;
    }
  | {
      data: null;
      error: string | z.core.$ZodFlattenedError<GetBookSchema, string>;
      isbn: null;
    };

export async function getBookByIsbn(isbn: unknown): Promise<GetBookResult> {
  const result = getBookSchema.safeParse({ isbn });

  if (!result.success) {
    return {
      data: null,
      error: result.error.flatten(),
      isbn: null,
    };
  }

  const response = await fetch(
    `https://openlibrary.org/search.json?isbn=${encodeURIComponent(result.data.isbn)}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    return {
      data: null,
      error: "Failed to fetch book data",
      isbn: null,
    };
  }

  return {
    data: await response.json(),
    error: null,
    isbn: result.data.isbn,
  };
}
