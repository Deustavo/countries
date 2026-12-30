import type { Preview } from '@storybook/react-vite';
import './storybook.css';

const preview: Preview = {
  parameters: {
    layout: 'centered',
    a11y: {
      // Violações de acessibilidade falham os testes de story (nx test-storybook ui).
      test: 'error',
    },
  },
};

export default preview;
