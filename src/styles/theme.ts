"use client";

import { ColorSystemOptions, createTheme } from "@mui/material/styles";
import NextLink from "next/link";

const lightTheme: ColorSystemOptions = {
  palette: {
    primary: {
      main: "#12401D",
    },
    secondary: {
      main: "#458C64",
    },
    background: {
      default: "#F5FFF7",
      paper: "#FAFFFB",
    },
  },
};

const darkTheme: ColorSystemOptions = {
  palette: {
    primary: {
      main: "#27732C",
    },
    secondary: {
      main: "#8FBFA9",
    },
  },
};

const initialTheme = createTheme({
  cssVariables: {
    colorSchemeSelector: "data-toolpad-color-scheme",
  },
  colorSchemes: {
    dark: darkTheme,
    light: lightTheme,
  },
  palette: lightTheme.palette,
  typography: {
    fontFamily: "var(--font-roboto)",
  },
});

const theme = createTheme(initialTheme, {
  components: {
    MuiTypography: {
      styleOverrides: {
        root: {
          variants: [
            {
              props: { variant: "body1" },
              style: {
                color: initialTheme.vars?.palette.text.secondary,
              },
            },
            {
              props: { variant: "body2" },
              style: {
                color: initialTheme.vars?.palette.text.secondary,
              },
            },
          ],
        },
      },
    },
    MuiLink: {
      defaultProps: {
        component: NextLink,
      },
    },
  },
});

export default theme;
