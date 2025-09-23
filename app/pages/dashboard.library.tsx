import { data, useFetcher } from "react-router";

import AddIcon from "@mui/icons-material/Add";
import { Button, Card, CardContent, Stack, TextField } from "@mui/material";

import type { Route } from "./+types/dashboard.library";

export async function clientAction({ request }: Route.ClientActionArgs) {
  const formData = await request.formData();
  const isbn = formData.get("isbn")?.toString().trim();

  if (!isbn) {
    return data({ error: "ISBN is required", json: null }, { status: 400 });
  }

  const book = await fetch(`https://openlibrary.org/search.json?isbn=${isbn}`);
  return { json: await book.json(), error: null };
}

export default function Library() {
  const fetcher = useFetcher<typeof clientAction>();
  const error = fetcher.data?.error;
  const loading = fetcher.state === "submitting" || fetcher.state === "loading";

  return (
    <Card>
      <CardContent>
        <Stack gap={3}>
          <fetcher.Form method="post">
            <Stack direction="row" gap={1}>
              <TextField
                fullWidth
                label="ISBN"
                name="isbn"
                error={!!error}
                helperText={error}
                disabled={loading}
              />
              <Button type="submit" startIcon={<AddIcon />} loading={loading}>
                Add
              </Button>
            </Stack>
          </fetcher.Form>
          {fetcher.data?.json && (
            <pre>{JSON.stringify(fetcher.data.json, null, 2)}</pre>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
