import { getCountries, getCountry } from '@countries/countries';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { CONFIG_STORAGE_KEY, type ConfigStorage } from '../config-storage';
import { FlagQuizGame } from '../FlagQuizGame';
import { seededRng } from '../rng';
import type { MaxAttemptsOption } from '../config';
import type { QuestionType } from '../round';

const catalog = getCountries();

/** Configuração em memória só com um tipo de pergunta e, se for o caso, só alguns países. */
function onlyType(
  type: QuestionType,
  only?: string[],
  maxAttempts: MaxAttemptsOption = 3,
): ConfigStorage {
  const excluded = only ? catalog.map((c) => c.code).filter((c) => !only.includes(c)) : [];
  const config = JSON.stringify({
    version: 3,
    questionTypes: [type],
    excluded,
    size: 5,
    maxAttempts,
  });
  return {
    getItem: (key) => (key === CONFIG_STORAGE_KEY ? config : null),
    setItem: () => undefined,
  };
}

/** Romênia e Chade, quase idênticas, na mesma pergunta: as duas mostram a sigla do continente. */
const lookalikes = ['RO', 'TD', 'BR', 'JP'];

/** Os 4 maiores nomes do catálogo. */
const longest = [...catalog]
  .sort((a, b) => b.name.length - a.name.length)
  .slice(0, 4)
  .map((c) => c.code);

/** Uma rodada só de cada tipo de pergunta. "Escolher o país" está nas stories de `FlagQuizGame`. */
const meta: Meta<typeof FlagQuizGame> = {
  title: 'Jogos/Bandeiras/Perguntas',
  component: FlagQuizGame,
  parameters: { layout: 'fullscreen', surface: 'none' },
  render: (args) => <FlagQuizGame {...args} rng={seededRng(2026)} />,
  args: { catalog, exitHref: '#', startAt: 'round' },
};
export default meta;
type Story = StoryObj<typeof FlagQuizGame>;

type Canvas = ReturnType<typeof within>;

function flagName(element: Element): string {
  const src = (element.matches('img') ? element : element.querySelector('img'))?.getAttribute(
    'src',
  );
  return getCountry((src ?? '').replace('/flags/', '').replace('.svg', ''))?.name ?? '';
}

/** Texto do painel de resultado; o aviso das tentativas também tem o papel `status`. */
const feedback = (canvas: Canvas) =>
  within(canvas.getByRole('region', { name: 'Resultado da resposta' })).getByRole('status');

const group = async (canvas: Canvas, name: string) =>
  within(await canvas.findByRole('group', { name })).getAllByRole('button');

/** Liga a bandeira ao nome dela ou, com `correct` falso, ao de outro país. */
async function link(canvas: Canvas, index: number, correct = true) {
  const flag = (await group(canvas, 'Bandeiras'))[index];
  const name = (await group(canvas, 'Países')).find(
    (b) => (b.textContent?.includes(flagName(flag)) ?? false) === correct,
  );
  if (!name) throw new Error('nome não encontrado');
  await userEvent.click(flag);
  await userEvent.click(name);
}

export const EscolherBandeira: Story = {
  args: { storage: onlyType('name-to-flag') },
  play: async ({ canvasElement }) => {
    await expect(await group(within(canvasElement), 'Opções de resposta')).toHaveLength(4);
  },
};

export const EscolherBandeiraErro: Story = {
  args: { storage: onlyType('name-to-flag') },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const options = await group(canvas, 'Opções de resposta');
    const wrong = options.find((b) => !canvas.queryByText(flagName(b)));
    if (!wrong) throw new Error('opção não encontrada');
    await userEvent.click(wrong);
    await expect(feedback(canvas)).toHaveTextContent('Você escolheu:');
    await expect(canvas.getByText(/^Visto negado/)).toBeInTheDocument();
  },
};

export const EscolherBandeiraNomeLongo: Story = {
  args: { storage: onlyType('name-to-flag', longest) },
  play: async ({ canvasElement }) => {
    await userEvent.click((await group(within(canvasElement), 'Opções de resposta'))[0]);
  },
};

export const EscreverNome: Story = {
  args: { storage: onlyType('type-name') },
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByRole('textbox')).toHaveFocus();
  },
};

export const EscreverNomeOutroNome: Story = {
  args: { storage: onlyType('type-name', ['NL', 'US', 'CZ', 'GB']) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = flagName(await canvas.findByRole('img', { name: /^Bandeira a identificar/ }));
    const alias = catalog.find((c) => c.name === name)?.aliases?.[0] ?? '';
    await userEvent.type(canvas.getByRole('textbox'), `${alias}{Enter}`);
    await expect(feedback(canvas)).toHaveTextContent(`No jogo: ${name}`);
  },
};

/** Um nome errado, com tentativas restantes: a pergunta continua aberta. */
export const EscreverNomeDepoisDeErrar: Story = {
  args: { storage: onlyType('type-name') },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = await canvas.findByRole('textbox');
    await userEvent.type(field, 'Atlântida{Enter}');
    await expect(canvas.getByText('Nome errado. Restam 2 tentativas')).toBeVisible();
    await expect(field).toHaveFocus();
  },
};

export const EscreverNomeTentativasInfinitas: Story = {
  args: { storage: onlyType('type-name', undefined, 'unlimited') },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByRole('textbox'), 'Atlântida{Enter}');
    await expect(canvas.getByText('Nome errado. Tente de novo')).toBeVisible();
  },
};

export const EscreverNomeErro: Story = {
  args: { storage: onlyType('type-name', undefined, 1) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByRole('textbox'), 'Atlântida{Enter}');
    await expect(feedback(canvas)).toHaveTextContent('Resposta correta:');
  },
};

export const LigarParesInicio: Story = {
  args: { storage: onlyType('match-pairs') },
  play: async ({ canvasElement }) => {
    await expect(await group(within(canvasElement), 'Bandeiras')).toHaveLength(4);
  },
};

/** Dois pares ligados e uma bandeira selecionada. */
export const LigarParesMeio: Story = {
  args: { storage: onlyType('match-pairs') },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await link(canvas, 0);
    await link(canvas, 1);
    await userEvent.click((await group(canvas, 'Bandeiras'))[2]);
    await expect(canvas.getAllByRole('button', { name: /\(par [AB]\)/ })).toHaveLength(4);
  },
};

export const LigarParesErrado: Story = {
  args: { storage: onlyType('match-pairs') },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await link(canvas, 0, false);
    await expect(canvas.getAllByRole('button', { name: /\(par errado\)/ })).toHaveLength(2);
  },
};

export const LigarParesFimNomesLongos: Story = {
  args: { storage: onlyType('match-pairs', longest) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await link(canvas, 0, false);
    for (let i = 0; i < 4; i++) await link(canvas, i);
    await expect(feedback(canvas)).toHaveTextContent('Você errou 1 ligação');
  },
};

const tags = (element: Element) =>
  [...element.querySelectorAll('[data-image-tag]')].map((tag) => tag.textContent).sort();

export const EscolherBandeiraParecidas: Story = {
  args: { storage: onlyType('name-to-flag', lookalikes) },
  play: async ({ canvasElement }) => {
    await group(within(canvasElement), 'Opções de resposta');
    await expect(tags(canvasElement)).toEqual(['AF', 'EU']);
  },
};

export const LigarParesParecidas: Story = {
  args: { storage: onlyType('match-pairs', lookalikes) },
  play: async ({ canvasElement }) => {
    await group(within(canvasElement), 'Bandeiras');
    await expect(tags(canvasElement)).toEqual(['AF', 'EU']);
  },
};

/** Só bandeiras com uma parecida em outro continente: a perguntada sempre traz a sigla. */
export const EscreverNomeParecida: Story = {
  args: { storage: onlyType('type-name', ['RO', 'TD', 'ID', 'MC']) },
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByRole('textbox');
    await expect(tags(canvasElement)).toHaveLength(1);
  },
};
