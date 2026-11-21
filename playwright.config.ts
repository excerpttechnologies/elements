import path from "node:path";
import { defineConfig } from "@playwright/test";

try {
  process.loadEnvFile(path.resolve(process.cwd(), ".env"));
} catch {
  // CI can provide environment variables directly.
}

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3100";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL,
    channel: "chrome",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npx next start -p 3100",
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
    env: {
      NEXTAUTH_URL: baseURL,
      NEXT_PUBLIC_SITE_URL: baseURL,
      INQUIRY_RATE_LIMIT_PER_HOUR: "100",
    },
  },
});
