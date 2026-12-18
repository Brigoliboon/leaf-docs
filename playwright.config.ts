import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3184";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.e2e.ts",
  timeout: 90000,
  expect: { timeout: 12000 },
  use: {
    baseURL,
    viewport: { width: 1440, height: 960 },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    proxy: process.env.HTTPS_PROXY
      ? { server: process.env.HTTPS_PROXY, bypass: "localhost,127.0.0.1" }
      : undefined,
  },
  webServer: {
    command: "python3 -m http.server 3184 --bind 127.0.0.1 --directory out",
    url: baseURL,
    reuseExistingServer: true,
    stderr: "ignore",
  },
});
