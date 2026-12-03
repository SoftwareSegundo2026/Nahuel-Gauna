import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PLAYWRIGHT_PORT ?? 3001);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  reporter: "list",
  use: { baseURL: `http://127.0.0.1:${port}`, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `corepack pnpm db:setup:e2e && corepack pnpm exec next dev --hostname 127.0.0.1 --port ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      SESSION_SECRET: "playwright-test-secret-that-is-at-least-32-chars",
      TURSO_DATABASE_URL: "file:./data/e2e.sqlite",
      TURSO_AUTH_TOKEN: "",
      PLAYWRIGHT_E2E: "1",
    },
  },
});
