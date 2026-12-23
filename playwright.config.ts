import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://127.0.0.1:3377" },
  webServer: {
    command: "pnpm --filter web start -p 3377",
    url: "http://127.0.0.1:3377",
    timeout: 60000,
  },
});
