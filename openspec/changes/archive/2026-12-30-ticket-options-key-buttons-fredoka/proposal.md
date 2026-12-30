# Proposal

## Why

Os botões são planos e a fonte é estreita e séria: o clique tem pouca resposta visual, e as opções da partida se parecem com qualquer outro botão. O usuário comparou variações em um mostruário e escolheu um visual mais lúdico, sem abandonar o tema de viagem.

## What Changes

- **Opções da partida em forma de bilhete:** as respostas de "Escolher o país" e "Escolher a bandeira" e os blocos de "Ligar os pares" ganham recortes nas laterais e um canhoto com o número, separado por um picote.
- **Canhoto destacado:** a opção que o usuário escolhe se separa do número, como um bilhete rasgado no picote. Nas outras, inclusive a correta revelada depois de um erro, o canhoto continua preso.
- **Demais botões em forma de tecla:** base grossa que afunda ao apertar. Vale para botões e links com cara de botão, e para as escolhas em forma de botão da configuração.
- **Fonte Fredoka** em todo o site, no lugar de Archivo Narrow. A faixa de código decorativa continua em Cousine.

Não mudam: cores, textos, atalhos, regras do jogo, campos de texto, interruptor, seções recolhíveis, blocos de seleção de bandeiras e botões só com ícone e sem moldura (fechar e tema).

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `visual-identity`: fonte do site e botões em forma de tecla.
- `flag-quiz`: opções em forma de bilhete, com o canhoto da escolhida destacado; a regra de tela estável passa a permitir esse movimento.

## Impact

- `libs/ui`: `theme.css`, `Button`, `ToggleChip`, `SegmentedControl`, `OptionButton`, `ImageOptionButton`, `MatchTile`, `option-status.ts`, stories e testes.
- `libs/games/flag-quiz`: espaçamentos e esqueleto de carregamento, se a nova fonte ou a base da tecla exigirem.
- `apps/web` e Storybook: importação da fonte.
- `apps/web-e2e`: testes do bilhete e das telas pequenas.
- Dependências: entra `@fontsource-variable/fredoka` (OFL-1.1) e sai `@fontsource-variable/archivo-narrow`.
- Documentação: `README.md`, `libs/ui/AGENTS.md` e `apps/web/AGENTS.md`.
