# libs/games/flag-quiz — jogo de bandeiras

Tag Nx: `type:feature`. Pode importar `type:ui` (`@countries/ui`) e `type:data`
(`@countries/countries`). Não importa o app nem outros jogos.

Este jogo é o **modelo** para os próximos: siga a mesma divisão.

## Divisão: lógica pura × tela

| Arquivo                    | O que é                                                         | Depende de React/DOM? |
| -------------------------- | --------------------------------------------------------------- | --------------------- |
| `src/lib/rng.ts`           | `Rng`, `seededRng(seed)`, `shuffle`, `sample`                   | não                   |
| `src/lib/round.ts`         | `createRound(catalog, rng, size = 10)`: sorteia as perguntas    | não                   |
| `src/lib/round-state.ts`   | `roundReducer` + seletores (`currentQuestion`, `correctCount`…) | não                   |
| `src/lib/FlagQuizGame.tsx` | Client Component que compõe os componentes de `@countries/ui`   | sim                   |

- **Toda regra do jogo fica nas funções puras** e é testada sem renderizar nada
  (`round.spec.ts`, `round-state.spec.ts`). O componente só liga estado a UI:
  mapeia o estado para props (`optionState()`), despacha ações e cuida de
  teclado e foco.
- **Estado da rodada:** `loading` → `answering` → `feedback` → (`answering` |
  `finished`). Ações: `select`, `continue`, `restart`. Ação fora do estado
  esperado devolve o **mesmo** objeto de estado (o reducer ignora).
- **Visual vem de `@countries/ui`.** Se faltar um componente, crie-o lá (genérico,
  com story), não aqui.

## Aleatoriedade injetável

Nada chama `Math.random()` diretamente: tudo recebe um `rng: () => number`.

```ts
import { getCountries } from '@countries/countries';
import { createRound, seededRng } from '@countries/flag-quiz';

const round = createRound(getCountries(), seededRng(42)); // sempre a mesma rodada
```

- Testes e stories usam `seededRng(n)`, por isso são determinísticos.
- `FlagQuizGame` recebe `rng` por prop (padrão `Math.random`).
- **Hidratação:** a rodada é sorteada num `useEffect`, só no cliente. O HTML do
  servidor mostra o estado `loading`, então servidor e cliente nunca divergem.

## Comportamentos que os testes garantem

- 10 respostas distintas; 4 opções distintas com exatamente uma correta, em
  posição aleatória; até 2 distratores da mesma região, o resto do catálogo geral.
- A bandeira usa `alt="Bandeira a identificar"`: nunca o nome do país.
- Escolher já avalia (não há botão "Verificar"). Acerto: verde + "Mandou bem!".
  Erro: escolha em vermelho com `shake`, correta em verde com `bounce-reveal` (ou
  anel estático com movimento reduzido) + "Resposta correta: X".
- Teclado: `1`–`4` escolhem; `Enter` continua. O foco vai para "Continuar" quando o
  feedback aparece; com o foco num botão, o Enter global é ignorado, para não
  avançar duas vezes.
- Tela final: "N de 10 acertos", lista de erros com bandeira e nome, "Jogar
  novamente" (nova rodada) e "Voltar ao início".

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
