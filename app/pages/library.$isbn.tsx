import { useEffect } from "react";
import { data, useLoaderData } from "react-router";
import z from "zod";
import ImageCarousel from "~/components/ImageCarousel";
import type { DataWithResponseInit } from "~/types/router";
import { bookSchema, workDataSchema } from "~/validation/books";

import BookmarkAddIcon from "@mui/icons-material/BookmarkAdd";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  Link,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { PageContainer, useNotifications } from "@toolpad/core";

import type { Route } from "./+types/library.$isbn";
import useBreadCrumbs from "~/hooks/useBreadcrumbs";

export async function clientLoader(args: Route.ClientLoaderArgs): Promise<
  DataWithResponseInit<{
    errors?: ReturnType<
      typeof z.flattenError<z.infer<typeof bookSchema>, string>
    >;
    data?: z.infer<typeof bookSchema>;
  }>
> {
  const bookRes = bookSchema.safeParse(
    await fetch(
      `https://openlibrary.org/search.json?isbn=${args.params.isbn}`
    ).then(async (res) => await res.json())
  );
  if (!bookRes.success) {
    return data({ errors: z.flattenError(bookRes.error) }, { status: 400 });
  }
  const bookData: z.infer<typeof bookSchema> = bookRes.data;

  const works = Object.fromEntries(
    await Promise.all(
      bookData.docs.map((doc) =>
        fetch(`https://openlibrary.org${doc.key}.json`)
          .then((res) => res.json())
          .then((work) => {
            const workRes = workDataSchema.safeParse(work);
            if (workRes.success) {
              return [doc.key, workRes.data] as const;
            } else {
              return [doc.key, undefined] as const;
            }
          })
      )
    )
  );

  bookData.docs = bookData.docs.map((doc) => ({
    ...doc,
    work: works[doc.key],
  }));

  return data({ data: bookData });
}

export default function Page({ params }: Route.ComponentProps) {
  const { show } = useNotifications();

  const loader = useLoaderData<typeof clientLoader>();
  const book = loader.data;
  const errors = loader.errors;

  const pageContainer = useBreadCrumbs(
    "isbn",
    () => book?.docs[0].title ?? "Unknown"
  );

  useEffect(() => {
    if (errors) {
      Object.entries(errors.fieldErrors).map(([key, value]) =>
        value.map((message) =>
          show(`${key}: ${message}`, { severity: "error" })
        )
      );
      Object.entries(errors.formErrors).map((message) =>
        show(`Form: ${message}`, { severity: "error" })
      );
    }
  }, [errors]);

  const addBook = async () => {
    if (!book?.docs?.[0]) return;
    const doc = book.docs[0];
    try {
      const res = await fetch(`/api/book/${params.isbn}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: doc.title }),
      });
      if (!res.ok) {
        const error = await res.json();
        show(`Error: ${error.error || "Unknown error"}`, { severity: "error" });
      } else {
        show(`Book added: ${doc.title}`, { severity: "success" });
      }
    } catch (err) {
      show(`Network error: ${String(err)}`, { severity: "error" });
    }
  };

  return (
    <PageContainer {...pageContainer}>
      <Stack gap={3}>
        {book?.docs.map((doc) => (
          <Card key={doc.key}>
            <CardContent>
              <Grid container gap={2}>
                {doc.work?.covers?.length && (
                  <Grid
                    container
                    size={{ xs: 12, sm: 4 }}
                    sx={{
                      position: "relative",
                      backgroundColor: (theme) =>
                        theme.vars?.palette.background.default,
                    }}
                    justifyContent="center"
                    alignItems="center"
                  >
                    <ImageCarousel
                      fallback={
                        <Skeleton
                          variant="rectangular"
                          sx={{ width: "100%", height: "100%" }}
                        />
                      }
                      errorElement={
                        <Alert
                          sx={{ width: "100%", aspectRatio: 1 / 1.5 }}
                          severity="error"
                        >
                          Failed to load image
                        </Alert>
                      }
                      sx={{ width: "100%", aspectRatio: 1 / 1.5 }}
                      imgs={doc.work.covers.map((cover) => ({
                        src: `https://covers.openlibrary.org/b/id/${cover}-L.jpg`,
                        alt: doc.title,
                      }))}
                    />
                  </Grid>
                )}
                <Grid size="grow">
                  <Stack gap={3}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="start"
                    >
                      <Stack>
                        <Typography variant="h2">{doc.title}</Typography>
                        <Typography variant="subtitle1">
                          {doc.author_name
                            ?.map((author) => `${author} (author)`)
                            .join(", ")}
                        </Typography>
                      </Stack>
                      <IconButton>
                        <BookmarkAddIcon onClick={addBook} />
                      </IconButton>
                    </Stack>
                    <Stack gap={1}>
                      <Stack direction="row" gap={2}>
                        <Typography>
                          <b>Data Published: </b>
                          {doc.first_publish_year ?? "Unknown"}
                        </Typography>
                        <Typography>
                          <b>Editions: </b>
                          {doc.edition_count ?? "Unknown"}
                        </Typography>
                      </Stack>
                      {doc.work?.subjects?.length && (
                        <Stack direction="row" gap={1} flexWrap="wrap">
                          {doc.work.subjects.slice(0, 5).map((subject) => (
                            <Chip key={subject} label={subject} />
                          ))}
                        </Stack>
                      )}
                    </Stack>
                    <Stack gap={1}>
                      <Typography variant="h5">About</Typography>
                      <Typography>
                        {doc.work?.description ?? "No description"}
                      </Typography>
                    </Stack>
                    {doc.work?.links?.length && (
                      <Stack gap={1}>
                        <Typography variant="h5">Links</Typography>
                        {doc.work.links.map((link) => (
                          <Link key={link.url} href={link.url}>
                            {link.title}
                          </Link>
                        ))}
                      </Stack>
                    )}
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        ))}
        {book && (
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>Book Data</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Box
                sx={{
                  backgroundColor: (theme) =>
                    theme.vars?.palette.background.default,
                  overflowX: "auto",
                }}
              >
                <pre>{JSON.stringify(book, null, 2)}</pre>
              </Box>
            </AccordionDetails>
          </Accordion>
        )}
      </Stack>
    </PageContainer>
  );
}
