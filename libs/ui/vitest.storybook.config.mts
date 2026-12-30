import { join, resolve } from 'node:path';
import { loadConfigFromFile } from 'vite';
import { defineConfig, mergeConfig } from 'vitest/config';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

// Runs the project's stories as tests in Chromium.
// See https://storybook.js.org/docs/writing-tests/integrations/vitest-addon
export default defineConfig(async (configEnv) => {
  // Storybook builds the stories with the project's Vite config, so the tests
  // use it too, without its unit test settings.
  const viteConfig = (
    await loadConfigFromFile(
      configEnv,
      resolve(import.meta.dirname, 'vite.config.mts'),
      import.meta.dirname,
    )
  )?.config;
  return mergeConfig(
    { ...viteConfig, test: undefined },
    {
      root: import.meta.dirname,
      plugins: [storybookTest({ configDir: join(import.meta.dirname, '.storybook') })],
      test: {
        name: 'storybook',
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({}),
          instances: [{ browser: 'chromium' }],
        },
      },
    },
  );
});
