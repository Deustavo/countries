# libs/games/flag-quiz — jogo de bandeiras

Tag Nx: `type:feature`. Pode importar `type:ui` (`@countries/ui`) e `type:data`
(`@countries/countries`). Não importa o app nem outros jogos.

Este jogo é o **modelo** para os próximos: siga a mesma divisão.

## Divisão: lógica pura × tela

| Arquivo                     | O que é                                                                                                                    | Depende de React/DOM?    |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| `src/lib/rng.ts`            | `Rng`, `seededRng(seed)`, `shuffle`, `sample`                                                                              | não                      |
| `src/lib/round.ts`          | `createRound(catalog, rng, size = 10)`: sorteia as perguntas                                                               | não                      |
| `src/lib/round-state.ts`    | `roundReducer` + seletores (`currentQuestion`, `correctCount`…)                                                            | não                      |
| `src/lib/config.ts`         | `QuizConfig`, `DEFAULT_CONFIG`, `REGIONS`, `selectPool`, `effectiveRoundSize`, `canStart`, `regionCounts`, `matchesSearch` | não                      |
| `src/lib/config-storage.ts` | `CONFIG_STORAGE_KEY`, `parseStoredConfig`, `loadConfig`, `saveConfig`                                                      | não (recebe o `storage`) |
| `src/lib/FlagQuizSetup.tsx` | Tela de configuração da rodada (controlada: `config` + `onChange`)                                                         | sim                      |
| `src/lib/FlagQuizGame.tsx`  | Client Component: fases `setup`/`playing`, compõe `@countries/ui`                                                          | sim                      |

- **Toda regra do jogo fica nas funções puras** e é testada sem renderizar nada
  (`round.spec.ts`, `round-state.spec.ts`, `config.spec.ts`,
  `config-storage.spec.ts`). O componente só liga estado a UI:
  mapeia o estado para props (`optionState()`), despacha ações e cuida de
  teclado e foco.
- **Fases do jogo** (`useState` em `FlagQuizGame`, separado do reducer):
  `loading` (servidor e primeiro render) → `setup` (`FlagQuizSetup`) ou `playing`
  (a rodada), conforme a prop `startAt`:
  - `startAt="setup"` (padrão): abre na configuração.
  - `startAt="round"`: começa direto uma rodada com a configuração guardada, ou com a
    padrão se não houver nenhuma. Se `canStart` for falso, cai em `setup`, com a
    mensagem de bandeiras insuficientes.

  "Começar" salva a configuração e vai para `playing`; "Mudar configuração", no
  resultado, volta para `setup` com a mesma configuração, na mesma página.

- **Estado da rodada:** `loading` → `answering` → `feedback` → (`answering` |
  `finished`). Ações: `select`, `continue`, `restart`. Ação fora do estado
  esperado devolve o **mesmo** objeto de estado (o reducer ignora).
- **Visual vem de `@countries/ui`.** Se faltar um componente, crie-o lá (genérico,
  com story), não aqui.

## Configuração da rodada

- `QuizConfig = { regions, sovereignOnly, excluded, size }`, com `size` em
  `5 | 10 | 20 | 'all'`. Padrão: os 6 continentes, sem filtro, sem exclusões, 10.
- `filterCandidates` aplica continente + soberania (é o que a lista mostra);
  `selectPool` tira também os `excluded`. As exclusões são códigos guardados à
  parte dos filtros, por isso desmarcar e remarcar um continente não as perde.
- **Distratores só do conjunto:** a rodada é `createRound(selectPool(catalog, config),
rng, effectiveRoundSize(config, pool.length))`. Uma bandeira excluída nunca
  aparece, nem como opção errada. Por isso o conjunto precisa de pelo menos
  `MIN_POOL_SIZE` (4) bandeiras: `canStart(poolSize)`.
- `effectiveRoundSize`: `min(size, conjunto)`; `'all'` usa o conjunto inteiro.

### `localStorage`

- Chave `countries:flag-quiz:config` (`CONFIG_STORAGE_KEY`), valor JSON
  `{ "version": 1, "regions": [...], "sovereignOnly": false, "excluded": [...], "size": 10 }`.
- Só é gravada ao acionar "Começar": nem o início direto nem sair pelo "×" gravam.
  `parseStoredConfig` valida campo a campo: o
  campo inválido volta ao padrão; continentes e códigos desconhecidos são
  descartados; `regions` vazio volta ao padrão; JSON corrompido ou outra `version`
  → padrão inteiro. `loadConfig`/`saveConfig` nunca lançam.
- `FlagQuizGame` recebe `storage?` (padrão `window.localStorage`, resolvido no
  `useEffect`). Testes e stories injetam um armazenamento em memória. **Mudou o
  formato?** Suba a `version` e trate a anterior em `parseStoredConfig`.

## Aleatoriedade injetável

Nada chama `Math.random()` diretamente: tudo recebe um `rng: () => number`.

```ts
import { getCountries } from '@countries/countries';
import { createRound, seededRng } from '@countries/flag-quiz';

const round = createRound(getCountries(), seededRng(42)); // sempre a mesma rodada
```

- Testes e stories usam `seededRng(n)`, por isso são determinísticos.
- `FlagQuizGame` recebe `rng` por prop (padrão `Math.random`).
- **Hidratação:** a configuração guardada é lida num `useEffect`, só no cliente, e é
  nele, ou ao "Começar", que a rodada é sorteada. O HTML do servidor mostra o esqueleto
  `loading`, então servidor e cliente nunca divergem, inclusive no início direto.

## Comportamentos que os testes garantem

- Respostas distintas, tantas quanto `effectiveRoundSize`; 4 opções distintas com
  exatamente uma correta, em posição aleatória; até 2 distratores da mesma região,
  o resto do conjunto. Respostas e distratores vêm só do conjunto (só Oceania →
  opções só da Oceania; conjunto de 4 → sempre essas 4; excluída nunca aparece).
- Configuração: abre com o padrão ou com o que está guardado; contagem por
  continente considera a soberania; busca ignora maiúsculas e acentos; "Incluir
  todas"/"Excluir todas" valem só para as visíveis; com menos de 4 bandeiras,
  "Começar" fica `aria-disabled` e aparece "Selecione pelo menos 4 bandeiras para
  começar"; o rodapé (`aria-live`) mostra "N bandeiras selecionadas · Rodada de X
  perguntas"; armazenamento que lança não quebra o jogo.
- Lista "Escolher bandeiras": é um `Disclosure`, fechado ao entrar; as bandeiras só são
  montadas na primeira abertura, e fechar não perde a busca nem as exclusões.
- A bandeira usa `alt="Bandeira a identificar"`: nunca o nome do país.
- Escolher já avalia (não há botão "Verificar"). Acerto: verde + "Mandou bem!".
  Erro: escolha em vermelho com `shake`, correta em verde com `bounce-reveal` (ou
  anel estático com movimento reduzido) + "Resposta correta: X".
- Teclado: `1`–`4` escolhem; `Enter` continua. Ao começar (também no início direto) e a cada pergunta, o foco
  vai para o título da pergunta; o foco vai para "Continuar" quando o
  feedback aparece; com o foco num botão, o Enter global é ignorado, para não
  avançar duas vezes.
- Tela final: "N de M acertos" (M = tamanho da rodada), lista de erros com bandeira
  e nome, "Jogar novamente" (nova rodada com a mesma configuração), "Mudar
  configuração" (volta à configuração preenchida, com foco no título) e "Voltar ao
  início".

## Como criar um novo jogo seguindo este modelo

1. Gere a lib:
   ```bash
   npx nx g @nx/react:lib libs/games/<nome> --name=<nome> --importPath=@countries/<nome> \
     --bundler=none --unitTestRunner=vitest --linter=eslint --style=none --component=false \
     --tags=type:feature --no-interactive
   ```
2. Copie de `libs/games/flag-quiz` o `src/test-setup.ts`, o `setupFiles` do
   `vite.config.mts` e o `tsconfig.storybook.json`, que também precisa constar nas
   `references` do `tsconfig.json`. Sem isso, o Storybook não resolve
   `@countries/*` nas stories.
3. Escreva primeiro a lógica pura (`round.ts`, `*-state.ts`) com `rng` injetável e
   os testes dela.
4. Escreva o Client Component (`'use client'`) compondo `@countries/ui`, com
   testes de Testing Library e stories em `Jogos/<Nome>/...` usando `seededRng`.
   As stories aparecem sozinhas no Storybook de `libs/ui`, que carrega
   `libs/games/*/src/**/*.stories.tsx`.
5. Exporte a API em `src/index.ts`.
6. No app: registre o jogo e crie a rota (veja `apps/web/AGENTS.md`).

## Comandos

```bash
npx nx test flag-quiz
npx nx lint flag-quiz
npx nx storybook ui   # stories em "Jogos/Bandeiras"
```
