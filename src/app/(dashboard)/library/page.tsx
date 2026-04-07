import AddIcon from "@mui/icons-material/Add";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";

import { getBookByIsbn } from "~/actions/get-book";

interface LibraryPageProps {
  searchParams?: Promise<{
    isbn?: string;
  }>;
}

export default async function Library({ searchParams }: LibraryPageProps) {
  const params = await searchParams;
  const isbn = params?.isbn?.trim() ?? "";
  const result = isbn ? await getBookByIsbn(isbn) : null;

  return (
    <Card>
      <CardContent>
        <Stack gap={3}>
          <form method="get">
            <Stack direction="row" gap={1}>
              <TextField
                defaultValue={isbn}
                fullWidth
                label="ISBN"
                name="isbn"
                type="text"
              />
              <Button startIcon={<AddIcon />} type="submit">
                Add
              </Button>
            </Stack>
          </form>
          {result ? <pre>{JSON.stringify(result, null, 2)}</pre> : null}
        </Stack>
      </CardContent>
    </Card>
  );
}
