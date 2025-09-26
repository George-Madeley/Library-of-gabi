import { ChangeEvent, useState } from "react";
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
import {
  checkPermissions,
  requestPermissions,
} from "@tauri-apps/plugin-barcode-scanner";
import { useNotifications } from "@toolpad/core";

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
  const platform = usePlatform();
  const isMobile = platform === "android" || platform === "ios";

  const { show } = useNotifications();

  const [scanning, setScanning] = useState<boolean>(false);
  const [isbn, setIsbn] = useState<string>("");

  const fetcher = useFetcher<typeof clientAction>();
  const error = fetcher.data?.error;
  const loading =
    fetcher.state === "submitting" || fetcher.state === "loading" || scanning;

  const book = fetcher.data?.json?.docs?.at(0);

  const handleScan = async () => {
    if (isMobile) {
      setScanning(true);
      let permission = await checkPermissions();
      if (permission === "prompt") {
        permission = await requestPermissions();
      }
      if (permission === "granted") {
        const { scan, Format } = await import(
          "@tauri-apps/plugin-barcode-scanner"
        );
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
                onChange={handleChange}
                value={isbn}
              />
              <Button type="submit" startIcon={<AddIcon />} loading={loading}>
                Add
              </Button>
              {isMobile && (
                <Button
                  startIcon={<CameraAltIcon />}
                  loading={loading}
                  onClick={handleScan}
                >
                  Scan
                </Button>
              )}
            </Stack>
          </fetcher.Form>
          {book && (
            <Grid container gap={2}>
              <Grid
                container
                size={4}
                sx={{
                  backgroundColor: (theme) =>
                    theme.vars?.palette.background.default,
                }}
                justifyContent="center"
                alignItems="center"
              >
                {book.cover_i && (
                  <img
                    src={`https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`}
                    alt={book.title}
                    style={{ height: "100%", marginBottom: 16 }}
                  />
                )}
              </Grid>
              <Grid size="grow">
                <Stack gap={1}>
                  <Typography variant="h2">{book.title}</Typography>
                  <Typography variant="subtitle1">
                    {book.author_name?.join(", ")}
                  </Typography>
                </Stack>
              </Grid>
            </Grid>
          )}
          {fetcher.data?.json && (
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Raw Data</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Box
                  sx={{
                    backgroundColor: (theme) =>
                      theme.vars?.palette.background.default,
                    overflowX: "auto",
                  }}
                >
                  <pre>{JSON.stringify(fetcher.data.json, null, 2)}</pre>
                </Box>
              </AccordionDetails>
            </Accordion>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
