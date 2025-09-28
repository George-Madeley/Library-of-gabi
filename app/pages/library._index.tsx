import { useNavigate } from "react-router";
import AddBookDialog from "~/components/dialogs/AddBookDialog";

import AddIcon from "@mui/icons-material/Add";
import { Box, Fab } from "@mui/material";
import { PageContainer, useDialogs } from "@toolpad/core";

export default function Page() {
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
