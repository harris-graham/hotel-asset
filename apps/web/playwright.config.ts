import { defineConfig } from '@playwright/test';

const apiEnv = {
  DATABASE_URL: 'file:./e2e.db',
  PORT: '5000',
  CORS_ORIGIN: 'http://localhost:5173',
  JWT_ACCESS_SECRET: 'e2e-access-secret-0123456789',
  JWT_REFRESH_SECRET: 'e2e-refresh-secret-0123456789',
  SEED_ADMIN_USERNAME: 'admin',
  SEED_ADMIN_PASSWORD: 'e2e-password-1',
};

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  use: { baseURL: 'http://localhost:5173', trace: 'on-first-retry' },
  webServer: [
    {
      command: 'pnpm --filter @hotel-asset/api e2e:start',
      url: 'http://localhost:5000/entities',
      // 401 means the API is up (the route is protected).
      ignoreHTTPSErrors: true,
      reuseExistingServer: false,
      timeout: 120_000,
      env: apiEnv,
    },
    {
      command: 'pnpm --filter @hotel-asset/web dev',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
