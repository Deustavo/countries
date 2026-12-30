# Design

## Context

O repositório está vazio (só OpenSpec inicializado). Ver `proposal.md` (Why) para a motivação. O ambiente tem Node 24 e npm; pnpm não está instalado. O site será estático em sua maior parte (sem backend), e a base precisa acomodar novos jogos sem reestruturação.

## Goals / Non-Goals

**Goals:**
- Monorepo Nx com fronteiras claras entre app, UI, dados e jogos, aplicadas por tags e regras de lint.
- Componentes de UI desenvolvidos e documentados isoladamente no Storybook.
- Lógica do jogo como funções puras, testáveis sem React e sem DOM.
- Catálogo de bandeiras offline (servido pelo próprio site).
- `AGENTS.md` como fonte única das convenções para agentes e pessoas.

**Non-Goals:**
- Backend, banco de dados, autenticação ou persistência de progresso.
- Repetição espaçada / reaparecimento de bandeiras erradas na mesma rodada.
- Sons, vibração, modos de dificuldade, modo "digite o nome".
- Outros idiomas além de pt-BR (os nomes ficam em um campo próprio para facilitar isso depois).
- Impedir que o usuário descubra a resposta pelo nome do arquivo SVG nas ferramentas do navegador.

## Decisions

### 1. Estrutura do monorepo

```
apps/
  web/                    # Next.js (App Router) — rotas e composição
  web-e2e/                # Playwright
libs/
  ui/                     # design system + Storybook (tag: type:ui)
  countries/              # catálogo gerado + tipos + helpers (tag: type:data)
  games/flag-quiz/        # lógica pura + componentes do jogo (tag: type:feature)
tools/
  scripts/generate-countries.ts
AGENTS.md, CLAUDE.md (→ @AGENTS.md), apps/web/AGENTS.md, libs/*/AGENTS.md
```

Regras de dependência (`@nx/enforce-module-boundaries`):
- `type:app` → `type:feature`, `type:ui`, `type:data`
- `type:feature` → `type:ui`, `type:data`
- `type:ui` → nada interno (componentes "burros", sem conhecer países)
- `type:data` → nada interno

Cada jogo futuro vira uma lib em `libs/games/<nome>` e uma rota em `apps/web/app/jogos/<slug>`.

**Alternativas:** um app Storybook separado em `apps/storybook` — descartado; o Storybook vive em `libs/ui` (padrão do `@nx/storybook`) e também carrega as stories de `libs/games/*`, mantendo um único Storybook com todos os componentes.

### 2. Gerenciador de pacotes: npm workspaces
Já está disponível no ambiente; Nx funciona bem com ele. Alternativa pnpm (mais rápido/estrito) fica possível depois sem mudar a arquitetura.

### 3. Stack
- Next.js (versão estável mais recente suportada pelo `@nx/next`), App Router, TypeScript estrito, React Server Components para páginas e um Client Component para a tela do jogo.
- Tailwind CSS v4 com tokens (cores, raio, sombras) definidos em `libs/ui` e consumidos pelo app e pelo Storybook, garantindo o mesmo visual nos dois.
- Animações em CSS (`@keyframes` + `motion-safe:`/`motion-reduce:`), sem biblioteca de animação — o necessário é um "pulse/bounce" da opção correta e um "shake" da errada.
- Testes: Vitest + Testing Library nas libs; Playwright para o fluxo completo no app; Storybook com addon de acessibilidade.

**Alternativa:** Framer Motion — descartado por peso e por não ser necessário para duas animações simples.

### 4. Fonte dos dados das bandeiras
- **Bandeiras:** pacote `flag-icons` (MIT), SVGs 4x3. O script copia os SVGs usados para `apps/web/public/flags/<code>.svg`, então nada depende de CDN.
- **Lista e metadados:** `world-countries` (código, região, `independent`, `unMember`) usado só no script de geração.
- **Nomes pt-BR:** `Intl.DisplayNames('pt-BR', { type: 'region' })` no momento da geração, com um mapa de correções manuais (`name-overrides.ts`) para casos onde o ICU diverge do uso comum no Brasil.
- **Nações do Reino Unido:** o script adiciona `GB-ENG`, `GB-SCT`, `GB-WLS` e `GB-NIR` (SVGs `gb-eng`, `gb-sct`, `gb-wls`, `gb-nir` do `flag-icons`) com região Europa e `sovereign: false`, a partir de uma lista fixa de entradas extras no próprio script. Os nomes vêm do mapa de overrides, pois o `Intl` não cobre subdivisões.
- **Duplicadas:** o script calcula hash do SVG e remove entradas não soberanas cujo hash coincide com o de outra entrada (ex.: `BV`, `SJ`, `HM`, `UM`, `MF`).
- **Saída:** `libs/countries/src/data/countries.json` versionado + `type Country = { code; name; region; subregion; sovereign }`. Ordenação estável por código garante saída determinística.

**Alternativas:** calcular nomes com `Intl` em tempo de execução (resultado varia por navegador); CDN tipo flagcdn (dependência externa e offline quebra).

### 5. Lógica do jogo (funções puras em `libs/games/flag-quiz`)
- `createRound(catalog, rng, size = 10)` → 10 perguntas; cada uma com `answer` e `options` (4), embaralhadas.
- Distratores: até 2 da mesma região da resposta, o restante do catálogo geral; sem repetição.
- `rng` injetável (`() => number`), permitindo testes determinísticos com seed.
- Estado da rodada via `useReducer` com estados `answering` → `feedback` → (`answering` | `finished`) e ações `select`, `continue`, `restart`. O reducer é puro e testado diretamente.
- A rodada só é sorteada no cliente (após montar), evitando divergência de hidratação entre servidor e cliente.

### 6. Experiência estilo Duolingo
Layout de coluna única, centralizado, mobile-first:
- Topo: botão "×" (sair) + `ProgressBar`.
- Centro: título "Qual é o país desta bandeira?", `FlagImage` grande com borda arredondada.
- Opções: grade 2x2 (1 coluna no mobile) de `OptionButton` com número do atalho (1–4).
- Rodapé: `FeedbackPanel` desliza de baixo — verde "Mandou bem!" ou vermelho "Resposta correta: <país>" — com botão "Continuar".
- Seleção avalia imediatamente (não há botão "Verificar"), conforme o pedido: escolher a opção errada já dispara o feedback.

Componentes em `libs/ui` (todos com stories cobrindo cada estado): `Button`, `OptionButton` (`idle | selected-correct | selected-wrong | reveal-correct | disabled`), `ProgressBar`, `FeedbackPanel`, `FlagImage`, `GameCard`, `ResultSummary`.

## Risks / Trade-offs

- [Nomes do ICU diferentes do uso no Brasil, ex. "Chéquia" vs "Tchéquia"] → mapa de overrides revisado + teste que garante nomes únicos e não vazios.
- [Bandeiras muito parecidas mas não idênticas (Chade/Romênia, Indonésia/Mônaco)] → aceitável; é parte do desafio. Só idênticas são removidas.
- [Licença ODbL do `world-countries`] → usado apenas em tempo de geração para metadados; registrar atribuição no README.
- [Atualizações de versão do Nx/Next quebrarem geradores] → fixar versões no `package.json` e documentar comandos no `AGENTS.md`.
- [A Irlanda do Norte não tem bandeira oficial atual; o `flag-icons` usa a Ulster Banner (1953–1972), que é politicamente sensível] → manter, por ser a bandeira mais associada à região, e registrar a ressalva em `libs/countries/AGENTS.md`; trocar ou remover depois é só mexer na lista de entradas extras.
- [Catálogo de ~245 SVGs aumentar o build] → SVGs são pequenos e servidos como arquivos estáticos sob demanda, sem entrar no bundle JS.

## Migration Plan

Projeto novo; não há migração. Deploy previsto como site estático/Node (ex.: Vercel) — fora desta mudança.
