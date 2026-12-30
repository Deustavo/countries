import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { SearchField } from './SearchField';

describe('SearchField', () => {
  it('é uma caixa de busca com o rótulo como nome acessível', () => {
    render(<SearchField label="Buscar bandeira" value="" />);
    const input = screen.getByRole('searchbox', { name: 'Buscar bandeira' });
    expect(input).toHaveValue('');
  });

  it('chama onChange com o texto digitado', async () => {
    const onChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState('');
      return (
        <SearchField
          label="Buscar bandeira"
          value={value}
          onChange={(v) => {
            setValue(v);
            onChange(v);
          }}
        />
      );
    }
    render(<Controlled />);
    await userEvent.type(screen.getByRole('searchbox'), 'sao');
    expect(onChange).toHaveBeenLastCalledWith('sao');
    expect(screen.getByRole('searchbox')).toHaveValue('sao');
  });

  it('mostra o valor recebido', () => {
    render(<SearchField label="Buscar bandeira" value="ilhas" />);
    expect(screen.getByRole('searchbox')).toHaveValue('ilhas');
  });
});
