# Proposal

## Why

O visual atual segue o estilo Duolingo e não tem ligação com o assunto do site. A direção 05, "Passaporte", de `design/direcoes.html`, dá ao site uma narrativa de viagem: a página inicial é a capa, o jogo acontece nas páginas e cada resposta recebe um carimbo de visto.

## What Changes

- **Capa**: a página inicial passa a azul-marinho e dourado, com o cartão do jogo emoldurado e um brasão de linhas (guilhoché).
- **Páginas**: configuração, pergunta e resultado aparecem sobre papel de passaporte. No desktop, a pergunta e o resultado ocupam uma página dupla; no celular, uma página única.
- **Carimbo**: ao responder, a bandeira recebe "Visto concedido" ou "Visto negado", com o nome do país.
- **Progresso**: em rodadas de até 10 perguntas, uma marca por pergunta mostra acerto, erro e a pergunta atual. Rodadas maiores mantêm a barra. A posição ("4 de 10") passa a ser visível.
- **Opções**: depois da resposta, a certa e a escolhida ganham texto visível ("certa", "sua resposta"), além da cor.
- **Tipografia e controles**: Archivo Narrow no lugar de Nunito, Cousine na faixa de código do rodapé, e botões planos no lugar dos botões "3D".
- **Temas**: o escuro continua sendo o padrão e corresponde à capa azul-marinho da direção. O claro muda a capa e a mesa em volta do papel. O papel é igual nos dois.

Continuam iguais: rotas, regras do jogo, atalhos de teclado, dados guardados no navegador, lista "Escolher bandeiras" e os textos atuais de feedback e resultado.

Fora do escopo: coleção de vistos entre rodadas, animação de virar página e álbum de figurinhas. Essas ideias estão em `design/site-album-jogo-passaporte.html`, não na direção 05.

## Capabilities

### New Capabilities
- `visual-identity`: identidade de passaporte do site: capa, páginas, adaptação ao celular e tratamento dos elementos decorativos.

### Modified Capabilities
- `site-theme`: o tema claro deixa de preservar as cores antigas; a legibilidade passa a valer também sobre o papel.
- `flag-quiz`: carimbo, texto visível nas opções respondidas, progresso por marcas e estabilidade da tela ao responder.

## Impact

- `libs/ui`: tokens, todos os componentes visuais e quatro componentes novos (`Paper`, `Guilloche`, `Stamp`, `CodeStrip`), com testes e stories.
- `libs/games/flag-quiz`: composição das telas. A lógica pura não muda.
- `apps/web`: página inicial e fontes.
- `apps/web-e2e`: cores esperadas dos temas e testes novos do carimbo, do progresso e do layout.
- Dependências: entram `@fontsource-variable/archivo-narrow` e `@fontsource/cousine` (ambas OFL-1.1); sai `@fontsource-variable/nunito`.
- `AGENTS.md` da raiz, de `libs/ui`, de `libs/games/flag-quiz` e de `apps/web`.
