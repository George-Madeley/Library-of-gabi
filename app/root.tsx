import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

import type { PropsWithChildren } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

import MenuBookIcon from "@mui/icons-material/MenuBook";
import type { Branding, Navigation } from "@toolpad/core";

import LoadingPage from "./pages/loading";
import ReactRouterAppProvider from "./providers/RouterRouterAppProvider";
import theme from "./style/theme";

const branding: Branding = {
  title: "Library of Gabi",
};

const navigation: Navigation = [
  {
    kind: "header",
    title: "Contents",
  },
  {
    segment: "library",
    title: "Library",
    icon: <MenuBookIcon />,
    pattern: "library/:isbn",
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
  return <Outlet />;
}
