import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:5173";
const apiURL = process.env.E2E_API_URL ?? "http://localhost:4000";

export default defineConfig({
  testDir: ".",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 90_000,
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: process.env.CI
    ? undefined
    : [
        {
          command: "npm run dev:backend",
          url: `${apiURL}/health`,
          reuseExistingServer: true,
          timeout: 120_000,
        },
        {
          command: "npm run dev:frontend",
          url: baseURL,
          reuseExistingServer: true,
          timeout: 120_000,
        },
      ],
});
