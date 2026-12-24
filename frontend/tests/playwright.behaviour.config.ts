import { defineConfig, devices } from "@playwright/test";

// Behaviour tests: they assert what a reader can do, not pixels, so they run on
// any OS against a local production build (run `next build` first).
//
//   npx playwright test -c tests/playwright.behaviour.config.ts
//
// BEHAVIOUR_PORT      port for `next start` (default 4517)
// CHROMIUM_PATH       a Chromium to use when Playwright's own is not installed
// CHROMIUM_ARGS       extra browser flags, space separated; on macOS
//                     "--use-angle=metal" draws on the GPU and is much faster
const PORT = process.env.BEHAVIOUR_PORT ?? "4517";
const executablePath = process.env.CHROMIUM_PATH;

export default defineConfig({
  testDir: "./behaviour",
  testMatch: "**/*.behaviour.ts",
  outputDir: "../test-results/behaviour",
  fullyParallel: true,
  workers: 2,
  retries: 0,
  forbidOnly: !!process.env.CI,
  // The drawing is software-rendered in a headless browser and slow there.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    launchOptions: {
      ...(executablePath && { executablePath }),
      args: process.env.CHROMIUM_ARGS?.split(" ") ?? [],
    },
  },
  webServer: {
    command: `npx next start -p ${PORT}`,
    cwd: "..",
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      NEXT_PUBLIC_API_URL: "http://localhost:58846",
      API_URL_INTERNAL: "http://localhost:58846",
      NEXT_PUBLIC_SITE_URL: "https://estate.evinvest.ltd",
    },
  },
});
