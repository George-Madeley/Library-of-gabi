import { data, useLoaderData, useNavigate } from "react-router";
import z from "zod";
import AddBookDialog from "~/components/dialogs/AddBookDialog";
import ImageCarousel from "~/components/ImageCarousel";
import { bookSchema, workDataSchema } from "~/validation/books";
import { librarySchema } from "~/validation/library";

import AddIcon from "@mui/icons-material/Add";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import Box from "@mui/material/Box";
import Fab from "@mui/material/Fab";
import { PageContainer, useDialogs } from "@toolpad/core";

export async function clientLoader() {
  const libraryRes = await fetch("/api/books", { cache: "no-store" });
  if (libraryRes.ok) {
    const json = await libraryRes.json();

    console.dir(json);

    const libraryParse = librarySchema.safeParse(json);
    if (!libraryParse.success) {
      console.error(libraryParse.error);
      return data(
        { errors: z.flattenError(libraryParse.error) },
        { status: 400 }
      );
    }
    const library = libraryParse.data;

    const books = (
      await Promise.all(
        library.books.map(async (book) => {
          const res = await fetch(
            `https://openlibrary.org/search.json?isbn=${book.key}`
          );
          const json = await res.json();

          const bookParse = bookSchema.safeParse(json);
          if (!bookParse.success) {
            return null;
          }
          if (bookParse.data.docs.length) {
            const doc = bookParse.data.docs[0];
            const workRes = await fetch(
              `https://openlibrary.org${doc.key}.json`
            );
            const workJson = await workRes.json();
            const workParse = workDataSchema.safeParse(workJson);
            if (workParse.success) {
              return {
                ...bookParse.data,
                work: workParse.data,
                isbn: book.key,
              };
            }
          }
          return {
            ...bookParse.data,
            work: null,
            isbn: book.key,
          };
        })
      )
    ).filter((book) => book !== null);

    return data({ books });
  }
  return data({ errors: "Failed oto fetch from server" });
}

export default function Page() {
  const loader = useLoaderData<typeof clientLoader>();
  const dialogs = useDialogs();
  const navigate = useNavigate();

  const handleFabClick = async () => {
    await dialogs.open(AddBookDialog, undefined, {
      onClose: async (result) => {
        if (result) {
          await navigate(`/library/${result}`);
        }
      },
    });
  };

  return (
    <PageContainer>
      <Box sx={{ minHeight: "100%", width: "100%", position: "relative" }}>
        {"books" in loader && (
          <Grid container spacing={2} alignItems="stretch">
            {loader.books.map((book) => {
              if (book.docs.length) {
                const doc = book.docs[0];
                return (
                  <Grid key={book.isbn} size={3}>
                    <Card sx={{ height: "100%" }}>
                      <Stack sx={{ height: "100%" }}>
                        <CardMedia
                          sx={{
                            width: "100%",
                            aspectRatio: 1 / 1.5,
                            position: "relative",
                          }}
                        >
                          {book.work?.covers?.length && (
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
                              imgs={
                                book.work?.covers?.map((cover) => ({
                                  src: `https://covers.openlibrary.org/b/id/${cover}-L.jpg`,
                                  alt: doc.title,
                                })) ?? []
                              }
                            />
                          )}
                        </CardMedia>
                        <CardContent sx={{ height: "100%" }}>
                          <Stack
                            justifyContent="space-between"
                            sx={{ height: "100%" }}
                            gap={2}
                          >
                            <Stack>
                              <Typography>{doc.title}</Typography>
                              <Typography>
                                {doc.author_name?.join(", ")}
                              </Typography>
                            </Stack>
                            <Button
                              fullWidth
                              onClick={() => navigate(`/library/${book.isbn}`)}
                            >
                              Learn more
                            </Button>
                          </Stack>
                        </CardContent>
                      </Stack>
                    </Card>
                  </Grid>
                );
              }
              return null;
            })}
          </Grid>
        )}
        <Fab
          onClick={handleFabClick}
          color="primary"
          aria-label="add"
          sx={{ position: "absolute", bottom: 16, right: 16 }}
        >
          <AddIcon />
        </Fab>
      </Box>
    </PageContainer>
  );
}
