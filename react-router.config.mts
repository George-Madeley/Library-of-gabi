import { type Config } from "@react-router/dev/config";

const SSR = process.env.RENDER_MODE === "ssr";

const csrConfig: Config = {
  ssr: false,
  buildDirectory: "dist/app",
};

const ssrConfig: Config = {
  ssr: true,
  buildDirectory: "dist/web",
};

if (SSR) {
  console.log("Using SSR config");
} else {
  console.log("Using CSR config");
}

export default SSR ? ssrConfig : csrConfig;
