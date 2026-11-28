import { createServer } from "vite";
import { applyClientServerUrl } from "./setupServerUrl.js";
import { createViteConfig } from "./viteConfig.js";
if (applyClientServerUrl(process.argv.slice(2))) {
  const server = await createServer(createViteConfig());
  await server.listen();
  server.printUrls();
}
