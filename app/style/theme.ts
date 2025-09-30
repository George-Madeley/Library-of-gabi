import { createTheme, type ColorSystemOptions } from "@mui/material";
import { blue } from "@mui/material/colors";

const lightTheme: ColorSystemOptions = {
  palette: {
    primary: {
      main: blue[500],
    },
  },
};

const darkTheme: ColorSystemOptions = {
  palette: {
    primary: {
      main: blue[500],
    },
  },
};

const theme = createTheme({
  cssVariables: {
    colorSchemeSelector: "data-toolpad-color-scheme",
  },
  colorSchemes: {
    dark: darkTheme,
    light: lightTheme,
  },
  palette: lightTheme.palette,
  components: {
    MuiButton: {
      defaultProps: {
        variant: "contained",
      },
    },
  },
});

export default theme;
