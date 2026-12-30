# Proposal

## Why

Algumas bandeiras são quase idênticas (Romênia e Chade, Indonésia e Mônaco), e hoje o jogador pode errar mesmo conhecendo a bandeira. O sorteio também pode pôr duas delas na mesma pergunta.

## What Changes

- Uma lista de grupos de bandeiras parecidas, feita à mão, com dois graus: **quase idênticas** (só mudam o tom ou a proporção) e **com detalhe** (um brasão, estrelas ou a ordem das cores as diferencia).
- As opções de uma pergunta deixam de misturar bandeiras do mesmo grupo. No nível difícil, só as quase idênticas são separadas. Se o conjunto configurado for pequeno demais, a mistura é permitida.
- Uma sigla do continente (AF, AM, AN, AS, EU, OC) no canto inferior direito da bandeira, só quando ela desempata:
  - em "Escrever o nome", se a bandeira tem uma parecida em outro continente;
  - nos outros tipos, se a própria pergunta tem uma parecida de outro continente.
- Passar o mouse na sigla, ou tocar nela, mostra o que significa ("Continente: América").
- A ajuda de "Escrever o nome" explica a sigla.

Fora do escopo: sigla em todas as bandeiras (seria uma dica em toda pergunta), opção para ligar ou desligar a sigla e aceitar o nome da bandeira parecida como resposta certa.

## Capabilities

### New Capabilities
- `flag-lookalikes`: grupos de bandeiras parecidas, separação delas nas perguntas e sigla do continente.

### Modified Capabilities
- `flag-quiz`: as opções incorretas de "Escolher o país" (regra que os outros tipos seguem) passam a respeitar os grupos.

## Impact

- `libs/games/flag-quiz`: lista de grupos, sorteio (`round.ts`), telas das perguntas e ajuda.
- `libs/ui`: sigla sobre a imagem em `FlagImage`, `ImageOptionButton` e `MatchTile`.
- `apps/web-e2e`: teste do fluxo com bandeiras parecidas.
- O catálogo, os SVGs e a configuração guardada não mudam.
