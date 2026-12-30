import type { Preview } from '@storybook/react-vite';
import { applyTheme, parseTheme } from '../src/lib/theme/theme';
import './storybook.css';

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Tema',
      toolbar: {
        title: 'Tema',
        icon: 'contrast',
        items: [
          { value: 'dark', title: 'Escuro' },
          { value: 'light', title: 'Claro' },
        ],
        dynamicTitle: true,
      },
    },
  },
  // `npm run test:storybook:light` define a variável para rodar as stories no claro.
  initialGlobals: { theme: parseTheme(import.meta.env['VITE_STORYBOOK_THEME']) },
  decorators: [
    (Story, { globals }) => {
      applyTheme(parseTheme(globals['theme']));
      return Story();
    },
  ],
  parameters: {
    layout: 'centered',
    a11y: {
      // Violações de acessibilidade falham os testes de story (nx test-storybook ui).
      test: 'error',
    },
  },
};

export default preview;
