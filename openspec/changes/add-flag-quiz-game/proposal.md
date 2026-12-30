# Proposal

## Why

Queremos um site de jogos educativos sobre países, começando por um jogo para decorar as bandeiras de todos os países e territórios do mundo. O formato curto e guiado do Duolingo (uma pergunta por vez, feedback imediato, rodadas curtas) torna a memorização leve e repetível. Como o repositório está vazio, esta mudança também cria a base (monorepo, biblioteca de componentes, convenções para agentes) sobre a qual os próximos jogos serão construídos.

## What Changes

- Criação de um monorepo Nx com:
  - uma aplicação Next.js (`apps/web`) que hospeda o site e os jogos;
  - uma biblioteca de componentes de UI (`libs/ui`) documentada em Storybook;
  - uma biblioteca de dados de países e bandeiras (`libs/countries`);
  - uma biblioteca com a lógica e a tela do jogo de bandeiras (`libs/games/flag-quiz`).
- Página inicial do site listando os jogos disponíveis (inicialmente só "Bandeiras").
- Jogo de bandeiras no estilo Duolingo:
  - rodada de 10 bandeiras distintas, sorteadas do catálogo completo;
  - cada pergunta mostra uma bandeira e 4 nomes de países, sendo exatamente um correto;
  - ao escolher, feedback imediato: acerto em verde; erro em vermelho com animação destacando a opção correta;
  - barra de progresso da rodada e tela de resultado com pontuação, erros e opção de jogar de novo.
- Catálogo com todos os países e territórios (ilhas e dependências incluídas) do padrão ISO 3166-1, mais Inglaterra, Escócia, País de Gales e Irlanda do Norte, com nomes em português do Brasil e bandeira em SVG.
- Arquivos `AGENTS.md` (raiz e por projeto) descrevendo arquitetura, convenções e comandos, para que próximos agentes continuem no mesmo padrão.

## Capabilities

### New Capabilities

- `games-hub`: página inicial do site que lista os jogos disponíveis e leva o usuário até cada um.
- `flag-catalog`: conjunto de países e territórios com nome em pt-BR, código, região e bandeira, usado como fonte de verdade pelos jogos.
- `flag-quiz`: o jogo de identificar bandeiras — rodadas, perguntas de múltipla escolha, feedback de acerto/erro, progresso e resultado.

### Modified Capabilities

_Nenhuma — projeto novo._

## Impact

- Repositório novo: estrutura Nx, `package.json` raiz (npm workspaces), configurações de TypeScript, ESLint, Prettier, Vitest, Playwright e Storybook.
- Novas dependências: `nx` e plugins (`@nx/next`, `@nx/react`, `@nx/storybook`, `@nx/vite`, `@nx/playwright`), `next`, `react`, `tailwindcss`, `storybook`, `flag-icons` (SVGs das bandeiras, MIT), `world-countries` (metadados de região/soberania, ODbL — somente em tempo de geração).
- Fora de escopo nesta mudança: contas de usuário, persistência de progresso, ranking, sons, modos de dificuldade, outros jogos e internacionalização além de pt-BR.
