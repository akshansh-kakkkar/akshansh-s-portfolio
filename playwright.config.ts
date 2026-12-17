import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
if (existsSync(".local/test.env")) process.loadEnvFile(".local/test.env");
export default defineConfig({
  testDir: "tests",
  workers: 1,
  timeout: 90000,
  use: {
    actionTimeout: 9000,
    baseURL: process.env.SITE_URL || "http://localhost:3001",
    channel: "chromium",
    launchOptions: {
      executablePath: process.env.TEST_BROWSER,
      args: ["--enable-unsafe-swiftshader"],
    },
  },
});
