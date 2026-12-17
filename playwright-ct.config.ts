import { defineConfig, devices } from "@playwright/test";

const galleryURL = "http://127.0.0.1:3100/playwright/gallery/index.html";

export default defineConfig({
  testDir: "./tests/components",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: galleryURL,
    reuseContext: true,
    serviceWorkers: "block",
    trace: "on-first-retry",
  },
  webServer: {
    command: "vite --config playwright/vite.config.ts --host 127.0.0.1",
    reuseExistingServer: false,
    timeout: 120_000,
    url: galleryURL,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
