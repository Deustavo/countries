# Proposal

## Why

Quem chega ao jogo Bandeiras começa com as 241 bandeiras do catálogo, de Brasil a Tokelau: difícil demais para iniciantes. Ajustar isso exige excluir bandeiras uma a uma na configuração.

## What Changes

- **Níveis de dificuldade**: "Fácil", "Médio" e "Difícil" preenchem a configuração inteira. O fácil traz só os países mais conhecidos; o médio acrescenta países menos conhecidos e algumas ilhas; o difícil usa o catálogo completo.
- **Menos tentativas conforme o nível**: 3 no fácil, 2 no médio e 1 no difícil, em "Escrever o nome".
- **Seleção no topo da configuração**: um grupo "Dificuldade" com os três níveis e "Customizado". Editar qualquer opção muda para "Customizado", que lembra os últimos ajustes do usuário.
- **BREAKING: o padrão passa a ser o fácil**: sem nada guardado, a rodada usa os países mais conhecidos, e não mais o catálogo inteiro.
- **Nível na página inicial**: o botão "Jogar" mostra, numa segunda linha menor, o nível da próxima rodada.
- **Quem já jogava não perde nada**: a configuração guardada continua valendo, como "Customizado".
- **Contagem por continente**: passa a descontar as bandeiras excluídas, para refletir o conjunto do nível.

Fora do escopo: níveis em outros jogos, mudar tipos de pergunta ou tamanho da rodada conforme o nível, progressão automática e recordes por nível.

## Capabilities

### New Capabilities

- `flag-quiz-difficulty`: níveis de dificuldade do jogo Bandeiras: o que cada um configura, a seleção, a passagem para "Customizado" e como a escolha é lembrada.

### Modified Capabilities

- `flag-quiz-setup`: o padrão da configuração passa a ser o nível fácil; as contagens por continente descontam as exclusões.
- `games-hub`: o cartão de Bandeiras mostra a dificuldade dentro do botão "Jogar".

## Impact

- `libs/games/flag-quiz`: níveis, gravação (versão 4, que ainda lê as anteriores), telas, testes, stories e `AGENTS.md`.
- `apps/web`: cartão da página inicial, registro de jogos e `AGENTS.md`.
- `apps/web-e2e`: testes novos e ajuste dos que dependem do padrão antigo.
- `libs/ui`: `Button` ganha o formato de duas linhas, com legenda.
- `libs/countries` não muda. Sem dependências novas.
