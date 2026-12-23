import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://127.0.0.1:3377" },
  webServer: {
    env: { PORT: "3377" },
    command: "node --import tsx apps/api/public.ts",
    url: "http://127.0.0.1:3377",
    timeout: 60000,
  },
});
