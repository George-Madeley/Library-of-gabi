import "react-router";

import express from "express";

import { createRequestHandler } from "@react-router/express";

declare module "react-router" {
  interface AppLoadContext {
    VALUE_FROM_EXPRESS: string;
  }
}

export const app = express();

app.use(
  createRequestHandler({
    // @ts-ignore: Cannot find module 'virtual:react-router/server-build' or its corresponding type declarations.
    build: () => import("virtual:react-router/server-build"),
    getLoadContext() {
      return {
        VALUE_FROM_EXPRESS: "Hello from Express",
      };
    },
  })
);
