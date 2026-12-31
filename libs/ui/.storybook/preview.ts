import type { Preview } from '@storybook/react-vite';
import { createElement } from 'react';
import { configure } from 'storybook/test';
import { applyTheme, parseTheme } from '../src/lib/theme/theme';
import './storybook.css';

// Com a máquina ocupada, um quadro pode demorar mais que o 1 s de espera padrão das histórias.
configure({ asyncUtilTimeout: 5_000 });

/**
 * Fundo da story, em `parameters.surface`:
 * - `paper` (padrão): dentro de `data-surface="paper"`. O fundo é liso porque o axe não
 *   calcula contraste sobre degradê.
 * - `cover`: sobre a capa, nas cores do tema.
 * - `none`: sem moldura, para telas e componentes que já trazem a própria superfície.
 */
type Surface = 'paper' | 'cover' | 'none';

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
    (Story, { parameters }) => {
      const surface: Surface = parameters['surface'] ?? 'paper';
      if (surface === 'none') return Story();
      return createElement(
        'div',
        {
          'data-surface': surface === 'paper' ? 'paper' : undefined,
          className: parameters['layout'] === 'fullscreen' ? 'bg-surface' : 'bg-surface p-6',
        },
        Story(),
      );
    },
    (Story, { globals }) => {
      applyTheme(parseTheme(globals['theme']));
      return Story();
    },
  ],
  parameters: {
    layout: 'centered',
    surface: 'paper' satisfies Surface,
    a11y: {
      // Violações de acessibilidade falham os testes de story (nx test-storybook ui).
      test: 'error',
    },
  },
};

export default preview;
