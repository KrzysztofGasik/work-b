import { defineConfig } from "@playwright/test";

const webDir = process.env.REZERWO_WEB_DIR ?? "../rezerwo-app/web";
const bookingPort = process.env.REZERWO_BOOKING_PORT ?? "3000";
const adminPort = process.env.REZERWO_ADMIN_PORT ?? "3001";
const apiUrl = process.env.REZERWO_API_URL;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  reporter: "list",
  projects: [
    {
      name: "booking",
      testMatch: "**/booking.spec.ts",
      use: { baseURL: `http://localhost:${bookingPort}` },
    },
    {
      name: "admin",
      testMatch: "**/admin-rooms.spec.ts",
      use: { baseURL: `http://localhost:${adminPort}` },
    },
    ...(apiUrl
      ? [{ name: "api", testMatch: "**/api-rooms.spec.ts", use: { baseURL: apiUrl } }]
      : []),
  ],
  webServer: [
    {
      command: `npm run dev --workspace @rezerwo/booking -- -p ${bookingPort}`,
      cwd: webDir,
      env: { PORT: bookingPort },
      url: `http://localhost:${bookingPort}`,
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npm run dev --workspace @rezerwo/admin -- -p ${adminPort}`,
      cwd: webDir,
      env: { PORT: adminPort },
      url: `http://localhost:${adminPort}`,
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
  ],
  use: { trace: "on-first-retry" },
});
