import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  timeout: 60000,
  use: {
    baseURL: process.env.SV_URL || "http://localhost:5173",
    browserName:
      process.env.SV_BROWSER === "firefox"
        ? "firefox"
        : process.env.SV_BROWSER === "webkit"
          ? "webkit"
          : "chromium",
    channel: process.env.SV_BROWSER ? undefined : "chrome",
  },
  webServer: process.env.SV_URL
    ? undefined
    : {
        command: "npm run dev",
        url: "http://localhost:5173",
        reuseExistingServer: true,
      },
});
