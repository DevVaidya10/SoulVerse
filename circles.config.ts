import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "integration",
  timeout: 90000,
  use: { channel: "chrome", baseURL: "http://127.0.0.1:5218" },
  webServer: {
    command:
      "vite build --outDir evidence/circles-dist && vite preview --bypass-lock --outDir evidence/circles-dist --port 5218 --host 127.0.0.1 --strictPort",
    url: "http://127.0.0.1:5218",
    env: {
      VITE_SUPABASE_URL: "http://127.0.0.1:5219",
      VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_local_test_only",
    },
  },
});
