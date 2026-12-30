# Proposal

## Why

A revisão do redesenho de passaporte deixou sete detalhes em aberto: três de uso (foco escondido, foco perdido e opções cobertas) e quatro de aparência.

## What Changes

- Tema claro: capa um pouco mais escura e contorno fino na folha, para ela se destacar do fundo.
- Configuração: o rodapé fixo deixa de cobrir o item com foco do teclado.
- Fim da rodada: o foco vai para o título do resultado.
- Celulares pequenos: a pergunta se compacta, e o feedback deixa de cobrir as opções.
- Desktop: o feedback fica no pé da página, mais longe das opções, como no protótipo.
- Bordas de botões, chips e interruptor na cor do texto, e opções com 21 px em todas as larguras.
- Bandeiras sem fio colorido nos cantos (caso de Gibraltar).

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `visual-identity`: a folha se destaca do fundo nos dois temas.
- `flag-quiz`: foco no resultado e opções visíveis junto com o feedback em celulares pequenos.
- `flag-quiz-setup`: foco do teclado sempre visível acima do rodapé.

## Impact

- `libs/ui`: `theme.css` (cor e variante `short`), `Paper`, `Button`, `ToggleChip`, `SegmentedControl`, `Switch`, `SelectableTile`, `OptionButton`, `FeedbackPanel`, `FlagImage` e `Stamp`.
- `libs/games/flag-quiz`: `FlagQuizGame` e `FlagQuizSetup`.
- `apps/web-e2e`: testes de foco e de celulares pequenos.
