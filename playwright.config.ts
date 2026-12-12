import { defineConfig, devices } from "@playwright/test"

const localPlaywrightPort = 3000
const localPlaywrightBaseUrl = `http://127.0.0.1:${localPlaywrightPort}`
const isProtectedPreview = process.env.PLAYWRIGHT_VERCEL_TRUSTED_OIDC === "true"
const sharedPhaseSmokePattern =
  process.env.PLAYWRIGHT_PREVIEW_DEPLOYMENT_URL &&
  process.env.PLAYWRIGHT_DIRECT_SMOKE_GREP

export default defineConfig({
  testDir: "./e2e",
  grepInvert: sharedPhaseSmokePattern
    ? new RegExp(sharedPhaseSmokePattern)
    : undefined,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  ...(process.env.CI ? { workers: 2 } : {}),
  reporter: "html",
  use: {
    baseURL: process.env.PLAYWRIGHT_TEST_BASE_URL || localPlaywrightBaseUrl,
    trace: isProtectedPreview ? "off" : "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
  ...(process.env.PLAYWRIGHT_TEST_BASE_URL
    ? {}
    : {
        webServer: {
          command: `pnpm run dev --hostname 127.0.0.1 --port ${localPlaywrightPort}`,
          url: localPlaywrightBaseUrl,
          reuseExistingServer: false,
        },
      }),
})
