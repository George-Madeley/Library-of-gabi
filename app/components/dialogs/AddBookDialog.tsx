import { useState } from "react";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";
import z from "zod";
import usePlatform from "~/hooks/usePlatform";
import { zodResolver } from "@hookform/resolvers/zod";

import AddIcon from "@mui/icons-material/Add";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import CloseIcon from "@mui/icons-material/Close";
import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { type DialogProps, useNotifications } from "@toolpad/core";

export const addBookSchema = z.object({
  isbn: z
    .string()
    .min(10, {
      error: (iss) => `${iss.input} is too small`,
    })
    .max(13)
    .trim(),
});

export default function AddBookDialog(props: DialogProps<void, string | null>) {
  const { show } = useNotifications();
  const platform = usePlatform();
  const isMobile = platform === "android" || platform === "ios";
  const {
    handleSubmit,
    control,
    setValue,
    formState: { errors, isLoading, isSubmitting },
  } = useForm<z.infer<typeof addBookSchema>>({
    defaultValues: {
      isbn: "",
    },
    resolver: zodResolver(addBookSchema),
  });

  const [scanning, setScanning] = useState<boolean>(false);

  const loading = isLoading || isSubmitting || scanning;

  const onSubmit: SubmitHandler<z.infer<typeof addBookSchema>> = async (
    data
  ) => {
    await props.onClose(data.isbn);
  };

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
          setValue("isbn", result.content);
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

  return (
    <Dialog open={props.open} onClose={() => props.onClose(null)}>
      <DialogTitle>Add Book</DialogTitle>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2}>
            {errors.root && (
              <Grid size={12}>
                <Alert severity="error">
                  {errors.root.type}: {errors.root.message}
                </Alert>
              </Grid>
            )}
            <Grid size={12}>
              <Typography>Enter in the ISBN manually or Scan it in</Typography>
            </Grid>
            <Grid size="grow">
              <Controller
                control={control}
                name="isbn"
                render={(args) => (
                  <TextField
                    {...args.field}
                    size="small"
                    fullWidth
                    label="ISBN"
                    error={!!args.fieldState.error}
                    helperText={args.fieldState.error?.message}
                  />
                )}
              />
            </Grid>
            <Grid size="auto">
              <Button
                fullWidth
                startIcon={<CameraAltIcon />}
                loading={loading}
                onClick={handleScan}
              >
                Scan
              </Button>
            </Grid>
            <Grid size={12}>
              <Stack direction="row" gap={2}>
                <Button
                  fullWidth
                  type="submit"
                  startIcon={<AddIcon />}
                  loading={loading}
                >
                  Add
                </Button>
                <Button
                  fullWidth
                  startIcon={<CloseIcon />}
                  onClick={() => props.onClose(null)}
                  variant="outlined"
                >
                  Close
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </form>
      </DialogContent>
    </Dialog>
  );
}
