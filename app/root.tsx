import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

import { PropsWithChildren } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

import DashboardIcon from "@mui/icons-material/Dashboard";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import { Branding, Navigation } from "@toolpad/core";

import LoadingPage from "./pages/loading";
import ReactRouterAppProvider from "./providers/RouterRouterAppProvider";
import theme from "./style/theme";
import { Box } from "@mui/material";

const branding: Branding = {
  title: "Library of Gabi",
};

const navigation: Navigation = [
  {
    kind: "header",
    title: "Contents",
  },
  {
    segment: "dashboard",
    title: "Dashboard",
    icon: <DashboardIcon />,
  },
  {
    segment: "dashboard/library",
    title: "Library",
    icon: <MenuBookIcon />,
  },
];

export function Layout(props: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <ReactRouterAppProvider
          theme={theme}
          branding={branding}
          navigation={navigation}
        >
          {props.children}
        </ReactRouterAppProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export function HydrateFallback() {
  return <LoadingPage />;
}

export default function App() {
  return (
    <Box>
      <Outlet />
    </Box>
  );
}
