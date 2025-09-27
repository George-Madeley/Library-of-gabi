import { ChangeEvent, useEffect, useState } from "react";
import { data, useFetcher } from "react-router";
import usePlatform from "~/hooks/usePlatform";

import AddIcon from "@mui/icons-material/Add";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {} from "@tauri-apps/plugin-barcode-scanner";
import { useNotifications } from "@toolpad/core";

import type { Route } from "./+types/dashboard.library";
import { bookSchema, workDataSchema } from "~/validation/books";
import z from "zod";
import { DataWithResponseInit } from "~/types/router";

export const formSchema = z.object({
  isbn: z
    .string()
    .min(10, {
      error: (iss) => `${iss.input} is too small`,
    })
    .max(13)
    .trim(),
});

export async function clientAction({
  request,
}: Route.ClientActionArgs): Promise<
  DataWithResponseInit<{
    errors?: {
      form?: ReturnType<
        typeof z.flattenError<z.infer<typeof formSchema>, string>
      >;
      book?: ReturnType<
        typeof z.flattenError<z.infer<typeof bookSchema>, string>
      >;
    };
    data?: z.infer<typeof bookSchema>;
  }>
> {
  const formTemp = await request.formData();
  const formRes = formSchema.safeParse(Object.fromEntries(formTemp.entries()));
  if (!formRes.success) {
    return data(
      { errors: { form: z.flattenError(formRes.error) } },
      { status: 400 }
    );
  }
  const formData = formRes.data;

  const bookRes = bookSchema.safeParse(
    await fetch(
      `https://openlibrary.org/search.json?isbn=${formData.isbn}`
    ).then(async (res) => await res.json())
  );
  if (!bookRes.success) {
    return data(
      { errors: { book: z.flattenError(bookRes.error) } },
      { status: 400 }
    );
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

export default function Library() {
  const platform = usePlatform();
  const isMobile = platform === "android" || platform === "ios";

  const { show } = useNotifications();

  const [scanning, setScanning] = useState<boolean>(false);
  const [isbn, setIsbn] = useState<string>("");

  const fetcher = useFetcher<typeof clientAction>();
  const formErrors = fetcher.data?.errors?.form;
  const bookErrors = fetcher.data?.errors?.book;
  const loading =
    fetcher.state === "submitting" || fetcher.state === "loading" || scanning;

  const book = fetcher.data?.data;

  const handleScan = async () => {
    if (isMobile) {
      setScanning(true);
      const { scan, Format, checkPermissions, requestPermissions } =
        await import("@tauri-apps/plugin-barcode-scanner");
      let permission = await checkPermissions();
      if (permission === "prompt") {
        permission = await requestPermissions();
      }
      if (permission === "granted") {
        const result = await scan({ windowed: false, formats: [Format.EAN13] });
        if (result.format === Format.EAN13) {
          setIsbn(result.content);
        } else {
          show(`Barcode ${result.content} not EAN-13 Format`, {
            severity: "warning",
          });
        }
      } else {
        show("Without permissions, you cannot scan", { severity: "warning" });
      }
    }
    setScanning(false);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setIsbn(event.target.value);
  };

  useEffect(() => {
    if (bookErrors) {
      Object.entries(bookErrors.fieldErrors).map(([key, value]) =>
        value.map((message) =>
          show(`${key}: ${message}`, { severity: "error" })
        )
      );
      Object.entries(bookErrors.formErrors).map((message) =>
        show(`Form: ${message}`, { severity: "error" })
      );
    }
  }, [bookErrors]);

  return (
    <Card>
      <CardContent>
        <Stack gap={3}>
          <fetcher.Form method="post">
            <Grid container spacing={2} alignItems="center">
              <Grid size="grow">
                <TextField
                  size="small"
                  fullWidth
                  label="ISBN"
                  name={"isbn" satisfies keyof z.infer<typeof formSchema>}
                  error={!!formErrors?.fieldErrors.isbn}
                  helperText={formErrors?.fieldErrors.isbn}
                  disabled={loading}
                  onChange={handleChange}
                  value={isbn}
                />
              </Grid>
              <Grid size="auto">
                <Button type="submit" startIcon={<AddIcon />} loading={loading}>
                  Add
                </Button>
              </Grid>
              {
                <Grid size={{ xs: 12, sm: "auto" }}>
                  <Button
                    fullWidth
                    startIcon={<CameraAltIcon />}
                    loading={loading}
                    onClick={handleScan}
                  >
                    Scan
                  </Button>
                </Grid>
              }
            </Grid>
            <Stack direction="row" gap={1}></Stack>
          </fetcher.Form>
          {book?.docs.map((doc) => (
            <Grid container gap={2} key={doc.key}>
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
      </CardContent>
    </Card>
  );
}
