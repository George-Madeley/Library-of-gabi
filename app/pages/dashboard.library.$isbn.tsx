import { useEffect } from "react";
import { data, useLoaderData } from "react-router";
import z from "zod";
import { DataWithResponseInit } from "~/types/router";
import { bookSchema, workDataSchema } from "~/validation/books";

import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Card,
  CardContent,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import { useNotifications } from "@toolpad/core";

import { Route } from "./+types/dashboard.library.$isbn";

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

export default function Book() {
  const { show } = useNotifications();

  const loader = useLoaderData<typeof clientLoader>();
  const book = loader.data;
  const errors = loader.errors;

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

  return (
    <Stack gap={3}>
      {book?.docs.map((doc) => (
        <Card key={doc.key}>
          <CardContent>
            <Grid container gap={2}>
              <Grid
                container
                size={{ xs: 12, sm: 4 }}
                sx={{
                  backgroundColor: (theme) =>
                    theme.vars?.palette.background.default,
                }}
                justifyContent="center"
                alignItems="center"
              >
                {doc.cover_i && (
                  <img
                    src={`https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`}
                    alt={doc.title}
                    style={{ width: "100%", marginBottom: 16 }}
                  />
                )}
              </Grid>
              <Grid size="grow">
                <Stack gap={1}>
                  <Typography variant="h2">{doc.title}</Typography>
                  <Typography variant="subtitle1">
                    {doc.author_name?.join(", ")}
                  </Typography>
                  <Typography>
                    {doc.work?.description ?? "No description"}
                  </Typography>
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
  );
}
