# Design

## Context

Os dois jogos usam o `RoundSetup` do `game-kit`, e o `Disclosure` do design system já cuida de animação, foco e leitura de seções recolhíveis.

## Goals / Non-Goals

**Goals:** encurtar a tela inicial da configuração e manter todas as opções a um toque.

**Non-Goals:** lembrar se a seção estava aberta; criar opções novas; mudar o formato guardado.

## Decisions

- **`Disclosure` em vez de abas ou títulos.** Reaproveita o componente e deixa só o básico à vista. Abas pediriam um componente novo, e títulos manteriam a tela longa. Escolha do usuário.
- **A lista continua num `Disclosure` próprio, dentro das avançadas.** São mais de 200 itens: abri-la junto esconderia as outras opções.
- **Começa aberta se faltam bandeiras ou países.** O aviso do rodapé pede para selecionar mais, e o controle que resolve isso está nas avançadas. A regra vale só ao abrir a tela: depois, quem abre e fecha é o usuário.
- **Rola até o topo ao abrir**, como a lista: a seção fica no fim da tela e abriria atrás do rodapé.

## Risks / Trade-offs

- Um filtro avançado ativo fica escondido com a seção fechada → "Customizado" marcado e o total no rodapé continuam visíveis.
- A lista perde largura por ficar dentro de outra seção → conferir em 320 px.
