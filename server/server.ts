import compression from "compression";
import express from "express";
import morgan from "morgan";
import * as path from "path";
import { fileURLToPath, pathToFileURL } from "url";

import router from "./api/api.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Build the absolute file path
const BUILD_SERVER_URL = pathToFileURL(
  path.join(__dirname, "../web/server/index.js")
).href;
const BUILD_CLIENT_URL = pathToFileURL(
  path.join(__dirname, "../web/client/assets")
).href;
const DEVELOPMENT = process.env.NODE_ENV === "development";
const PORT = Number.parseInt(process.env.PORT || "3000");

const app = express();

app.use(compression());
app.use(morgan("tiny"));
app.use(express.json());
app.disable("x-powered-by");
console.log("Starting production server");

app.use("/api", router);

if (DEVELOPMENT) {
  const viteDevServer = await import("vite").then((vite) =>
    vite.createServer({
      server: { middlewareMode: true },
    })
  );
  app.use(viteDevServer.middlewares);
  app.use(async (req, res, next) => {
    try {
      const source = await viteDevServer.ssrLoadModule(
        path.join(__dirname, "/app/app.ts")
      );
      return await source.app(req, res, next);
    } catch (error) {
      if (typeof error === "object" && error instanceof Error) {
        viteDevServer.ssrFixStacktrace(error);
      }
      next(error);
    }
  });
} else {
  app.use(
    "/assets",
    express.static(BUILD_CLIENT_URL, {
      immutable: true,
      maxAge: "1y",
    })
  );
  app.use(
    express.static(BUILD_CLIENT_URL, {
      maxAge: "1h",
    })
  );
  // Use dynamic import with file URL
  app.use(await import(BUILD_SERVER_URL).then((mod) => mod.app));
}

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
