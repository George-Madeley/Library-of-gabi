import "./globals.css";

import LinearProgress from "@mui/material/LinearProgress";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { NextAppProvider } from "@toolpad/core/nextjs";
import { Roboto } from "next/font/google";
import { PropsWithChildren, Suspense } from "react";

import branding from "~/styles/branding";
import theme from "~/styles/theme";

import { navigation } from "./routes";

const roboto = Roboto({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-roboto",
});

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html className={`${roboto.variable}`} lang="en" suppressHydrationWarning>
      <body>
        <AppRouterCacheProvider options={{ enableCssLayer: true }}>
          <Suspense fallback={<LinearProgress />}>
            <NextAppProvider
              branding={branding}
              navigation={navigation}
              theme={theme}
            >
              {children}
            </NextAppProvider>
          </Suspense>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
