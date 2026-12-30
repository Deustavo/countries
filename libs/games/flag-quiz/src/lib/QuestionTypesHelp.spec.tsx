import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QUESTION_TYPE_LABELS } from './config';
import { QuestionTypesHelp } from './QuestionTypesHelp';
import { QUESTION_TYPES } from './round';

describe('QuestionTypesHelp', () => {
  it('explica cada tipo, na ordem da configuração, e fecha no fim', async () => {
    const user = userEvent.setup();
    render(<QuestionTypesHelp />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Entenda os tipos de pergunta' }));
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Tipos de pergunta');

    for (const type of QUESTION_TYPES) {
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
        QUESTION_TYPE_LABELS[type],
      );
      await user.click(screen.getByRole('button', { name: /^(Próximo|Entendi)$/ }));
    }
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
