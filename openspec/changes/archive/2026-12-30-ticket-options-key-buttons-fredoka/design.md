# Design

## Context

Motivação em `proposal.md`. O que condiciona a solução:

- `buttonClasses()` devolve só classes e é usada também em links (`page.tsx`, `FlagQuizGame`): a tecla não pode depender de um elemento interno.
- `OptionButton`, `ImageOptionButton` e `MatchTile` são botões com borda de 1 px e `inset-ring`. Os dois primeiros dividem `option-status.ts`, cujo estado já separa a opção escolhida (`selected-*`) da revelada (`reveal-correct`).
- Um e2e (`question-types.spec.ts`) mede a posição dos elementos a cada quadro, e outros conferem que as opções e o feedback cabem em 320 × 568.
- O redesenho de passaporte retirou as sombras 3D (decisão 3 dele). Esta mudança reverte aquilo por pedido do usuário; a regra "botões são planos" do `libs/ui/AGENTS.md` sai.
- Referência visual: o mostruário https://claude.ai/artifact/2d9HdkTSkM2A5GKeRxjsXD (privado do usuário), com Fredoka, "Tecla" e "Bilhete". Ele não mostra o canhoto destacado, que é novo.

## Goals / Non-Goals

**Goals:**
- Tecla e bilhete como formas do design system, sem lógica de domínio em `libs/ui`.
- Mesmas props públicas: os jogos não mudam para ganhar o visual novo.

**Non-Goals:**
- Novas cores de estado ou mudança nas regras de resposta.
- Transformar em tecla o que não tem cara de botão: `Switch`, `Disclosure`, `SelectableTile`, campos, fechar e `ThemeToggle`.

## Decisions

### 1. Tecla com `box-shadow` e deslocamento

Face com raio de 12 px (`--radius-key`, novo) e base de 4 px em `box-shadow: 0 4px 0`, que não ocupa espaço. Ao apertar, `translateY(4px)` e sombra zero. As alturas atuais (52 e 44 px) continuam sendo as da face, e os espaços abaixo dos botões precisam de pelo menos 4 px livres.

- `--radius-button` (4 px) fica para campos, blocos e esqueletos.
- Tokens novos para a base: `brand-edge`, `success-edge` e `danger-edge`, mais escuros que cada `*-strong`, declarados no escuro, no claro e no papel. A base do botão secundário usa `ink`.
- O secundário deixa de ser transparente e usa `canvas`, para a face se distinguir da base.
- Ao descer, os 4 px de cima do botão sairiam de baixo do ponteiro e o clique se perderia. Um pseudo-elemento transparente cobre essa faixa enquanto o botão está pressionado; os 4 px da base, embaixo, não fazem parte da área de clique.
- `aria-disabled`: esmaecido, sem base e sem deslocamento.
- `ToggleChip` e `SegmentedControl`: levantados quando desmarcados, afundados quando marcados, sem mudar de tamanho.

Alternativa: borda inferior grossa. Muda a altura ao apertar ou exige compensar com margem.

### 2. Bilhete em duas partes, dentro do mesmo botão

Um componente interno `Ticket` (não exportado em `index.ts`) desenha as duas partes, corpo e canhoto, cada uma com contorno e fundo próprios. Recebe a direção do picote (`left` para texto e pares, `bottom` para bandeiras) e se o canhoto está destacado. O `<button>` fica sem borda nem fundo: é a área de clique, o foco e a caixa que os testes medem.

- Recortes por `mask` com `radial-gradient`, em duas camadas (cor da linha e preenchimento), porque `border` não acompanha o recorte. O preenchimento é opaco: com transparência, a camada da linha aparece por baixo e escurece o bilhete (aconteceu no mostruário).
- A máscara fica nas camadas decorativas, nunca no botão: cortaria o contorno de foco.
- `optionStateClasses` e o mapa do `MatchTile` passam a definir cores de linha, fundo e texto, em vez de borda e `inset-ring`.
- Opções sem `shortcut` ficam sem canhoto e sem picote.

Alternativa: um SVG de fundo. Deforma os recortes quando o nome quebra em duas linhas.

### 3. Destacar o canhoto com `transform`

| Estado | Canhoto |
| --- | --- |
| `idle`, `disabled`, `reveal-correct`; par `idle`, `wrong` | preso |
| `selected-correct`, `selected-wrong`; par `selected`, `matched` | destacado |

O canhoto se afasta cerca de 6 px do corpo e gira cerca de 3°, em 200 ms (`motion-safe`). Com movimento reduzido, vai direto à posição final. `transform` não altera o layout, então a caixa do botão não muda. Os valores exatos se ajustam na tela, com um limite: em 320 px, o canhoto cabe na margem de 16 px e no espaço de 8 px entre as opções.

As animações atuais (`bounce-reveal`, `shake`) continuam no botão inteiro, e a do canhoto roda dentro dele.

O par errado volta a prender o canhoto porque pode ser escolhido de novo: um bilhete rasgado sugeriria uma escolha definitiva.

Alternativa: reduzir o corpo para abrir o vão. O nome poderia quebrar de outro jeito ao responder.

### 4. Fredoka variável, self-hosted

`@fontsource-variable/fredoka/wght.css`, importada em `global.css` e em `storybook.css`. Cobre os pesos 300 a 700, então `font-medium`, `font-semibold` e `font-bold` continuam valendo. Família: `Fredoka Variable`.

Ela é mais larga que Archivo Narrow, cujo texto base tem 18 px por ser estreita. Ponto de partida: base de 17 px e opções de 20 px. A largura reservada para "sua resposta" (`w-19`) também precisa crescer. O critério é caber em 320 × 568 com os testes atuais; se faltar espaço, reduzir a fonte só em `short:`.

## Risks / Trade-offs

- [Nomes que cabiam em uma linha passam a quebrar] → ajustar tamanhos com nomes longos reais e rodar os e2e de telas pequenas antes de mexer no visual dos botões.
- [Base da tecla cortada ou encostada em outro elemento, como no rodapé da configuração e no `FeedbackPanel`] → conferir cada uso de `Button` nos dois tamanhos de tela.
- [Contraste das bases novas] → incluir os tokens em `theme-contrast.spec.ts`; ele só lê hexadecimais de 6 dígitos.
- [Canhoto muito pequeno para girar nos pares em 320 px] → nesse tamanho, só afastar, sem girar.
- [`mask-composite` em navegadores antigos] → sem suporte, o bilhete perde os recortes, mas continua legível e clicável.
