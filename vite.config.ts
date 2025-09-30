import * as path from "path";
import { fileURLToPath } from "url";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

import { reactRouter } from "@react-router/dev/vite";

const HOST = process.env.TAURI_DEV_HOST;
const SSR = process.env.SSR;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  build: {
    rollupOptions:
      isSsrBuild && SSR
        ? {
            input: `${__dirname}/server/app.ts`,
          }
        : undefined,
  },
  plugins: [reactRouter(), tsconfigPaths()],
  ssr: {
    // This tells Vite to treat CSS as external during SSR
    noExternal: ["@toolpad/core", "@mui/x-data-grid"], // or the package importing CSS
    // Optionally: externalize all CSS imports
    // external: /\.(css|less|sass|scss|styl)$/ // Vite v4+
  },

  // Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
  //
  // 1. prevent Vite from obscuring rust errors
  clearScreen: false,
  // 2. tauri expects a fixed port, fail if that port is not available
  server: {
    port: 1420,
    strictPort: true,
    host: HOST || false,
    hmr: HOST
      ? {
          protocol: "ws",
          host: HOST,
          port: 1421,
        }
      : undefined,
    watch: {
      // 3. tell Vite to ignore watching `src-tauri`
      ignored: ["**/src-tauri/**"],
    },
    proxy: {
      "/api": "http://localhost:3000", // replace with your Express port
    },
  },
}));
