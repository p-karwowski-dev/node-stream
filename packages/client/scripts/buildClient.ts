import { build } from "vite";
import { applyClientServerUrl } from "./setupServerUrl.js";
import { createViteConfig } from "./viteConfig.js";
if (applyClientServerUrl(process.argv.slice(2))) {
  await build(createViteConfig());
}
