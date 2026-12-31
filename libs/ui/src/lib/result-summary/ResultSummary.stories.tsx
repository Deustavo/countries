import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button/Button';
import { type ResultMistake, ResultSummary } from './ResultSummary';

const manyMistakes: ResultMistake[] = [
  { id: 'ki', imageSrc: '/flags/ki.svg', label: 'Quiribati' },
  { id: 'tv', imageSrc: '/flags/tv.svg', label: 'Tuvalu' },
  { id: 'nr', imageSrc: '/flags/nr.svg', label: 'Nauru' },
  { id: 'pw', imageSrc: '/flags/pw.svg', label: 'Palau' },
  { id: 'fm', imageSrc: '/flags/fm.svg', label: 'Micronésia' },
  { id: 'mh', imageSrc: '/flags/mh.svg', label: 'Ilhas Marshall' },
  { id: 'ws', imageSrc: '/flags/ws.svg', label: 'Samoa' },
  { id: 'to', imageSrc: '/flags/to.svg', label: 'Tonga' },
  { id: 'vc', imageSrc: '/flags/vc.svg', label: 'São Vicente e Granadinas' },
  { id: 'gs', imageSrc: '/flags/gs.svg', label: 'Ilhas Geórgia do Sul e Sandwich do Sul' },
  { id: 'cd', imageSrc: '/flags/cd.svg', label: 'República Democrática do Congo' },
  { id: 'li', imageSrc: '/flags/li.svg', label: 'Liechtenstein' },
  { id: 'tm', imageSrc: '/flags/tm.svg', label: 'Turcomenistão' },
  { id: 'kg', imageSrc: '/flags/kg.svg', label: 'Quirguistão' },
  { id: 'cf', imageSrc: '/flags/cf.svg', label: 'República Centro-Africana' },
  { id: 'ba', imageSrc: '/flags/ba.svg', label: 'Bósnia e Herzegovina' },
  { id: 'st', imageSrc: '/flags/st.svg', label: 'São Tomé e Príncipe' },
  { id: 'ag', imageSrc: '/flags/ag.svg', label: 'Antígua e Barbuda' },
  { id: 'pg', imageSrc: '/flags/pg.svg', label: 'Papua-Nova Guiné' },
  { id: 'gq', imageSrc: '/flags/gq.svg', label: 'Guiné Equatorial' },
];

const meta: Meta<typeof ResultSummary> = {
  title: 'Componentes/ResultSummary',
  component: ResultSummary,
  parameters: { layout: 'padded' },
  decorators: [(Story) => <div className="mx-auto max-w-5xl">{Story()}</div>],
  args: {
    total: 10,
    actions: <Button fullWidth>Jogar novamente</Button>,
  },
};
export default meta;
type Story = StoryObj<typeof ResultSummary>;

export const ComErros: Story = {
  args: {
    correct: 7,
    mistakes: [
      { id: 'md', imageSrc: '/flags/md.svg', label: 'Moldávia' },
      { id: 'td', imageSrc: '/flags/td.svg', label: 'Chade' },
      { id: 'gb-wls', imageSrc: '/flags/gb-wls.svg', label: 'País de Gales' },
    ],
  },
};
export const Perfeito: Story = { args: { correct: 10, mistakes: [] } };
export const MuitosErros: Story = {
  args: { correct: 30, total: 50, mistakes: manyMistakes },
};
/** Com título, placar e aviso próprios, como no resultado de uma partida. */
export const ComPlacar: Story = {
  args: {
    correct: 8,
    mistakes: [],
    headline: 'Você venceu!',
    details: <p>1.240 pontos contra 980</p>,
    emptyMessage: 'Nenhuma bandeira para revisar',
  },
};
