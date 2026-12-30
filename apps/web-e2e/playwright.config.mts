import { defineConfig, devices } from '@playwright/test';
import { nxE2EPreset } from '@nx/playwright/preset';
import { getReadyUrl, workspaceRoot } from '@nx/devkit';

const isCI = !!process.env['CI'];
// getReadyUrl usa a porta que a tarefa do servidor informou.
const webServerAddress = getReadyUrl(isCI ? 'http://localhost:3000' : 'http://127.0.0.1:3000');
const baseURL = process.env['BASE_URL'] || webServerAddress;

export default defineConfig({
  ...nxE2EPreset(import.meta.dirname, { testDir: './src' }),
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  webServer: {
    command: isCI ? 'npx nx run web:start' : 'npx nx run web:dev',
    url: webServerAddress,
    reuseExistingServer: !isCI,
    cwd: workspaceRoot,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] },
      // Testa a barra de rolagem que ocupa espaço, que só existe no desktop.
      testIgnore: '**/layout.spec.ts',
    },
  ],
});
