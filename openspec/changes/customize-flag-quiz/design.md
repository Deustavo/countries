# Design

## Context

Veja `proposal.md` (Why). Estado atual relevante:

- `apps/web/src/app/jogos/bandeiras/page.tsx` (Server Component) passa `catalog` (`code`, `name`, `region`) a `FlagQuizGame`, um Client Component de `libs/games/flag-quiz`.
- `createRound(catalog, rng, size = 10)` já recebe o catálogo e o tamanho por parâmetro, sorteia respostas e distratores (até 2 da mesma região) **do catálogo recebido** e falha se o catálogo tiver menos de `max(size, 4)` entradas.
- `roundReducer` tem os estados `loading` → `answering` → `feedback` → `finished`; a rodada é sorteada num `useEffect`, só no cliente, para não divergir na hidratação.
- `libs/ui` só tem componentes para a rodada (`Button`, `OptionButton`, `ProgressBar`, `FlagImage`, `FeedbackPanel`, `GameCard`, `ResultSummary`); não há controles de formulário.
- Catálogo: 241 entradas, 194 soberanas; Antártida tem 3 (nenhuma soberana).
- Regras de fronteira: `type:ui` não conhece países; `type:feature` não importa o app.

## Goals / Non-Goals

**Goals:**
- Toda a regra de configuração (filtro, tamanho efetivo, validação, leitura do que está guardado) em funções puras testadas sem React.
- Reaproveitar `createRound` sem mudar seu algoritmo: basta passar o conjunto filtrado.
- Controles de formulário genéricos em `libs/ui`, reutilizáveis por jogos futuros.
- Manter a rota única `/jogos/bandeiras` e o padrão "sem divergência de hidratação".

**Non-Goals:**
- Filtro por sub-região (decidido com o usuário: só continente e soberania).
- Configuração na URL (links compartilháveis), perfis ou várias configurações salvas.
- Sincronizar a configuração entre abas ou dispositivos.
- Mudar o algoritmo de distratores ou as regras de feedback da rodada.

## Decisions

### 1. Configuração como uma fase dentro de `FlagQuizGame`, na mesma rota

`FlagQuizGame` passa a ter duas fases: `setup` (renderiza `FlagQuizSetup`) e `playing` (a rodada atual, com o `roundReducer` como hoje). "Começar" troca para `playing` com a configuração escolhida; "Mudar configuração" volta para `setup` com ela.

- **Por quê:** a configuração não é serializável como prop de Server Component de forma útil, e o fluxo (configurar → jogar → resultado → mudar configuração) é um só estado de cliente. Manter numa rota evita passar a configuração por URL ou armazenamento entre páginas.
- **Alternativa:** rota `/jogos/bandeiras/jogar?…` com a configuração na query string. Descartada: exigiria serializar exclusões (até 241 códigos) na URL e fica fora do escopo (links compartilháveis são Non-Goal). Pode ser feito depois sem mudar a lógica pura.
- O `roundReducer` não muda. A fase fica num `useState` à parte em `FlagQuizGame`, para não misturar a máquina da rodada com a navegação entre telas.

### 2. Modelo da configuração e lógica pura (`src/lib/config.ts`)

```ts
type RoundSizeOption = 5 | 10 | 20 | 'all';
type QuizConfig = {
  regions: Region[];        // continentes marcados
  sovereignOnly: boolean;
  excluded: string[];       // códigos excluídos individualmente
  size: RoundSizeOption;
};
const DEFAULT_CONFIG: QuizConfig = { regions: <as 6>, sovereignOnly: false, excluded: [], size: 10 };
const MIN_POOL_SIZE = 4;    // = OPTIONS_PER_QUESTION

filterCandidates(catalog, config)   // continente + soberania (sem exclusões): o que a lista mostra
selectPool(catalog, config)         // candidatos − excluídos: de onde a rodada sorteia
effectiveRoundSize(config, poolSize) // min(size, poolSize); 'all' → poolSize
canStart(poolSize)                  // poolSize >= MIN_POOL_SIZE
regionCounts(catalog, config)       // quantas bandeiras cada continente traz (com o filtro de soberania)
```

- **Exclusões guardadas como códigos, independentes dos filtros.** Assim, desmarcar e remarcar um continente não perde as exclusões (cenário "Exclusão sobrevive à troca de filtros"). Um código excluído que está fora dos continentes marcados simplesmente não tem efeito.
- **`QuizCountry` ganha `sovereign`.** A página passa a enviar `{ code, name, region, sovereign }`. O tipo `Region` vem de `@countries/countries`.
- **Lista de continentes:** ordem fixa de exibição (`África`, `Américas`, `Ásia`, `Europa`, `Oceania`, `Antártida`), exportada da lógica do jogo, não derivada do catálogo, para a tela ser estável.
- **Busca:** `matchesSearch(name, query)` normaliza com `normalize('NFD')` + remoção de diacríticos + `toLocaleLowerCase('pt-BR')`, e testa `includes`. A busca é estado só da tela (não é guardada).
- "Incluir/Excluir todas" agem sobre os códigos visíveis (candidatos que passam na busca): adicionam ou removem esses códigos de `excluded`.

### 3. Persistência (`src/lib/config-storage.ts`)

- Chave `countries:flag-quiz:config`, valor JSON `{ version: 1, ...QuizConfig }`.
- `parseStoredConfig(raw: string | null, knownCodes: Set<string>): QuizConfig` é pura: `JSON.parse` em `try`, e cada campo é validado isoladamente — campo inválido vira o padrão daquele campo. Continentes desconhecidos e códigos fora do catálogo são descartados; `regions` vazio volta ao padrão (não se guarda uma configuração que não pode começar). `version` diferente de 1 → padrão inteiro.
- `loadConfig(storage, knownCodes)` / `saveConfig(storage, config)` envolvem `getItem`/`setItem` em `try/catch` (Safari privado, cota, armazenamento bloqueado) e nunca lançam.
- `FlagQuizGame` recebe `storage?: Pick<Storage, 'getItem' | 'setItem'>`; o padrão é `window.localStorage` resolvido **dentro do `useEffect`** (acessar `window.localStorage` pode lançar; também não existe no servidor). Testes e stories injetam um armazenamento em memória.
- **Quando salvar:** só ao acionar "Começar" (o requisito é lembrar a configuração *usada*). Mudanças sem começar não são gravadas.
- **Alternativa:** salvar a cada mudança. Descartada: gravaria configurações inválidas (ex.: nenhum continente) e não acrescenta valor ao requisito.

### 4. Hidratação

O servidor e o primeiro render do cliente mostram o esqueleto de carregamento já existente (`aria-busy`). Num `useEffect`, o cliente lê o armazenamento e então renderiza a configuração preenchida. Isso evita tanto divergência de hidratação quanto o "piscar" dos valores padrão sendo trocados pelos guardados.

### 5. Tela de configuração (`FlagQuizSetup`)

Client Component controlado (`config`, `onChange`, `onStart`, `catalog`, `exitHref`), sem estado próprio além do texto de busca. Estrutura, de cima para baixo, numa coluna como a rodada:

1. Cabeçalho com o "×" (sair) e o título "Configure sua rodada".
2. **Continentes** — `<fieldset>` com `legend`, um `ToggleChip` por continente com a contagem ("Europa · 56").
3. **Só países soberanos** — `Switch`.
4. **Tamanho da rodada** — `SegmentedControl` (radiogroup nativo) com 5, 10, 20, Todas.
5. **Bandeiras** — `<details>` nativo com o resumo "Escolher bandeiras (N de M)", fechado por padrão; dentro, `SearchField`, "Incluir todas"/"Excluir todas" e uma grade de `SelectableTile` (imagem + nome), agrupada por continente com subtítulos. As imagens usam `loading="lazy"`.
6. **Rodapé fixo** — texto em `aria-live="polite"`: "N bandeiras selecionadas · Rodada de X perguntas", ou "Selecione pelo menos 4 bandeiras para começar"; e o botão "Começar", com `aria-disabled="true"` (e clique ignorado) quando não pode começar, para continuar focável e o motivo ser lido.

- **Por que `<details>` para a lista:** a maioria dos usuários só mexe nos filtros; 241 bandeiras abertas por padrão deixariam a tela longa e carregariam todas as imagens.
- **Por que grade simples em vez de virtualização:** 241 itens com imagens `lazy` é leve; virtualizar complica teclado e leitor de tela.

### 6. Componentes novos em `libs/ui`

Todos genéricos (recebem `label`, `checked`, `value`…, nada de país), com testes, story para cada variação e export em `index.ts`. Seguem os tokens e o visual "3D" existentes.

| Componente         | Elemento nativo                                          | Variações (stories)                          |
| ------------------ | -------------------------------------------------------- | -------------------------------------------- |
| `ToggleChip`       | `<label>` + `<input type="checkbox">` visualmente oculto | `Desmarcado`, `Marcado`, `ComContagem`, `Desabilitado` |
| `Switch`           | `<button role="switch" aria-checked>` + rótulo/descrição | `Desligado`, `Ligado`, `ComDescricao`        |
| `SegmentedControl` | `<fieldset>` + `<legend>` + `<input type="radio">`       | `Padrao`, `ComOpcaoDesabilitada`             |
| `SearchField`      | `<label>` + `<input type="search">`                      | `Vazio`, `Preenchido`                        |
| `SelectableTile`   | `<label>` + `<input type="checkbox">` + `<img alt="">`   | `Marcado`, `Desmarcado`                      |

- `SelectableTile` usa a imagem como decorativa (`alt=""`): o nome no rótulo já identifica a bandeira (aqui não há resposta a esconder).
- Estado marcado/desmarcado não pode depender só de cor: chip e bloco mostram um ícone de visto e mudam de borda; o estado vem do `checked` nativo para leitores de tela.

### 7. Resultado

`ResultSummary` já aceita `actions: ReactNode`; `FlagQuizGame` acrescenta "Mudar configuração" (variante `secondary`) entre "Jogar novamente" e "Voltar ao início". O título "N de M acertos" já usa `total`, então só passa a refletir o tamanho real. "Jogar novamente" chama `createRound(selectPool(...), rng, effectiveRoundSize(...))` com a configuração atual.

## Risks / Trade-offs

- **[Conjunto com uma só região e distratores repetitivos]** Com 4–6 bandeiras, as mesmas opções se repetem a cada pergunta. → É consequência direta da decisão "distratores só do conjunto"; aceito.
- **[Rodada "Todas" longa]** Até 241 perguntas numa rodada. → É uma escolha explícita do usuário; o "×" continua permitindo sair a qualquer momento.
- **[Exclusões "fantasmas"]** Um código excluído fora dos continentes marcados continua guardado. → Sem efeito no jogo; reaparece desmarcado se o continente voltar, que é o comportamento desejado. O contador mostra só o conjunto atual.
- **[Catálogo regenerado remove um código]** → `parseStoredConfig` descarta códigos desconhecidos.
- **[Testes e2e existentes começam direto na rodada]** → Passam a clicar em "Começar" no `beforeEach`; contextos do Playwright são isolados, então o `localStorage` não vaza entre testes.
- **[Stories do `FlagQuizGame` dependem do `localStorage` do Storybook]** → Stories injetam armazenamento em memória; as da rodada clicam em "Começar" no `play`.

## Migration Plan

Mudança só de cliente, sem dados no servidor. Antes de aplicar, arquivar `add-flag-quiz-game` para os requisitos modificados existirem em `openspec/specs/`. Rollback: reverter o commit; o valor guardado no `localStorage` fica órfão e é inofensivo.
