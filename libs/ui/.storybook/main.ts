import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  // Um único Storybook com o design system (libs/ui) e as telas dos jogos (libs/games/*).
  stories: [
    '../src/**/*.@(mdx|stories.@(ts|tsx))',
    '../../games/*/src/**/*.@(mdx|stories.@(ts|tsx))',
  ],
  addons: [getAbsolutePath('@storybook/addon-a11y'), getAbsolutePath('@storybook/addon-vitest')],
  framework: {
    name: getAbsolutePath('@storybook/react-vite'),
    options: {
      builder: {
        viteConfigPath: 'vite.config.mts',
      },
    },
  },
  // As bandeiras e o mapa do globo são servidos pelo app; o Storybook usa a mesma pasta.
  staticDirs: [
    { from: '../../../apps/web/public/flags', to: '/flags' },
    { from: '../../../apps/web/public/globe', to: '/globe' },
  ],
};

function getAbsolutePath(value: string): string {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}

export default config;
