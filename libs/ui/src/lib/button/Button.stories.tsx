import type { Meta, StoryObj } from '@storybook/react-vite';
import { GearIcon } from '../icons/GearIcon';
import { Button, ButtonCaption } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Componentes/Button',
  component: Button,
  args: { children: 'Continuar' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'success', 'danger'] },
  },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = { args: { variant: 'primary', children: 'Jogar' } };
export const Secondary: Story = { args: { variant: 'secondary', children: 'Voltar' } };
export const Success: Story = { args: { variant: 'success' } };
export const Danger: Story = { args: { variant: 'danger' } };
/** Só um ícone: o nome acessível vem de `aria-label`. */
export const Quadrado: Story = {
  args: {
    variant: 'secondary',
    shape: 'square',
    'aria-label': 'Configurar',
    children: <GearIcon />,
  },
};
/** Duas linhas na altura do botão comum: a ação e, menor, um detalhe dela. */
export const ComLegenda: Story = {
  args: {
    shape: 'stacked',
    children: (
      <>
        Jogar
        <ButtonCaption>Fácil</ButtonCaption>
      </>
    ),
  },
};
export const ComLegendaSecondary: Story = { args: { ...ComLegenda.args, variant: 'secondary' } };
export const ComLegendaDesabilitado: Story = {
  args: { ...ComLegenda.args, 'aria-disabled': true },
};
/** A legenda diz por que o botão não está disponível. */
export const ComLegendaSecondaryDesabilitado: Story = {
  args: {
    variant: 'secondary',
    shape: 'stacked',
    'aria-disabled': true,
    children: (
      <>
        Jogar online
        <ButtonCaption>Servidor offline</ButtonCaption>
      </>
    ),
  },
};
/** Mais baixo, com 44 px: cabe em cabeçalhos. */
export const Compacto: Story = {
  args: { variant: 'secondary', size: 'compact', children: 'Encerrar' },
};
export const CompactoDesabilitado: Story = {
  args: { ...Compacto.args, 'aria-disabled': true },
};
/** Continua focável; quem usa ignora o clique. */
export const Desabilitado: Story = { args: { 'aria-disabled': true } };
export const SecondaryDesabilitado: Story = {
  args: { ...Secondary.args, 'aria-disabled': true },
};
export const SuccessDesabilitado: Story = { args: { variant: 'success', 'aria-disabled': true } };
export const DangerDesabilitado: Story = { args: { variant: 'danger', 'aria-disabled': true } };
export const QuadradoDesabilitado: Story = { args: { ...Quadrado.args, 'aria-disabled': true } };
/** Com o `disabled` nativo, a aparência é a mesma. */
export const DisabledNativo: Story = { args: { variant: 'secondary', disabled: true } };
export const CompactoNaCapa: Story = { ...Compacto, parameters: { surface: 'cover' } };
export const PrimaryNaCapa: Story = { ...Primary, parameters: { surface: 'cover' } };
export const SecondaryNaCapa: Story = { ...Secondary, parameters: { surface: 'cover' } };
export const SuccessNaCapa: Story = { ...Success, parameters: { surface: 'cover' } };
export const DangerNaCapa: Story = { ...Danger, parameters: { surface: 'cover' } };
export const QuadradoNaCapa: Story = { ...Quadrado, parameters: { surface: 'cover' } };
export const ComLegendaNaCapa: Story = { ...ComLegenda, parameters: { surface: 'cover' } };
export const ComLegendaSecondaryDesabilitadoNaCapa: Story = {
  ...ComLegendaSecondaryDesabilitado,
  parameters: { surface: 'cover' },
};
export const FullWidth: Story = {
  args: { fullWidth: true },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
};
