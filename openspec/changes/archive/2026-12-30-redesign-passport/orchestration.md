# Orquestração multiagente

Quem faz o quê, em que ordem e como o trabalho é conferido. As tarefas estão em `tasks.md`; as decisões e os contratos, em `design.md`.

## Visão geral

```
Onda 0   A  Fundação                         (sozinho)
              │  portão 0
Onda 1   B  Papel ─┬─ C  Controles ─┬─ D  Jogo e cartões     (3 em paralelo)
              │  portão 1
Onda 2   E  Telas do jogo ─┬─ F  Site e temas                (2 em paralelo)
              │  portão 2
Onda 3   G  Fidelidade visual ─┬─ H  Acessibilidade e specs  (2 em paralelo, só leitura)
              │  correções pelo coordenador
           Verificação final
```

São 8 agentes, no máximo 3 ao mesmo tempo. O coordenador é a sessão principal: dispara as ondas, roda os portões, resolve conflitos de contrato e marca `tasks.md`.

## Posse dos arquivos

Cada agente só edita os seus arquivos. Componentes incluem `.tsx`, `.spec.tsx` e `.stories.tsx`.

| Agente | Tarefas | Edita |
| --- | --- | --- |
| **A** Fundação | 1.x | `libs/ui/src/styles/*`, `libs/ui/src/index.ts`, `libs/ui/.storybook/*`, `lib/tokens/`, esqueletos dos componentes novos, `package.json`, `package-lock.json`, `apps/web/src/app/global.css` |
| **B** Papel | 2.x | `libs/ui/src/lib/{paper,guilloche,stamp,code-strip}/` |
| **C** Controles | 3.x | `libs/ui/src/lib/{button,toggle-chip,segmented-control,switch,search-field,selectable-tile,disclosure,theme,icons}/` |
| **D** Jogo e cartões | 4.x | `libs/ui/src/lib/{option-button,progress-bar,feedback-panel,flag-image,result-summary,game-card}/` |
| **E** Telas do jogo | 5.x | `libs/games/flag-quiz/**`, `apps/web-e2e/src/flag-quiz*.spec.ts` |
| **F** Site e temas | 6.x | `apps/web/**`, `apps/web-e2e/src/{home,theme,layout}.spec.ts` |
| **G**, **H** Revisores | 7.x | nada |
| **Coordenador** | portões, 7.3 em diante | `AGENTS.md` da raiz e de `libs/ui`, `tasks.md`, e qualquer arquivo entre ondas |

Em `lib/theme/`, C só muda `ThemeToggle*`; `theme.ts` fica como está.

## Regras para todos os agentes

1. **Mesma pasta, sem worktrees.** A posse já evita conflitos. Com worktrees, cada um precisaria de `npm ci`, e os e2e poderiam testar o código errado: a porta 3000 é fixa e `reuseExistingServer` está ligado.
2. **Precisa de algo fora da sua posse?** Não edite. Termine o que der e relate ao coordenador.
3. **Verificação durante a onda:** só os seus testes unitários, `eslint` e `prettier` nos seus arquivos. Falha em arquivo de outro agente não é sua: relate, não corrija.
4. **Só o coordenador** roda `build`, `e2e`, `test-storybook` e `nx run-many`, sobe servidores ou usa o git. Nenhum agente faz commit.
5. **Testes:** adapte só o que a mudança visual exige. Não apague nem enfraqueça testes de papel ARIA, nome acessível, teclado, foco ou estabilidade.
6. **Protótipo:** não abra `design/direcoes.html` inteiro. Use os trechos indicados em `design.md` e as capturas de referência.

## Portões

O coordenador só dispara a onda seguinte com o portão verde.

| Portão | Comandos | Observação |
| --- | --- | --- |
| 0 | `npx nx run-many -t lint test build` | Sem `test-storybook`: os componentes ainda usam `text-white` sobre dourado |
| 1 | o anterior, `npx nx test-storybook ui` e `npm run test:storybook:light` | Buscar classes removidas em `libs/ui` |
| 2 | o anterior e `npx nx e2e web-e2e` | Buscar classes removidas no projeto todo |
| Final | tudo de novo e `openspec validate redesign-passport --strict` | Depois das correções da onda 3 |

Portão vermelho: devolva o erro ao agente dono do arquivo, na mesma conversa dele. Após duas tentativas sem sucesso, o coordenador corrige.

## Modelo de prompt

```
Você é o agente <LETRA> (<papel>) da mudança OpenSpec `redesign-passport`.

Leia, nesta ordem: AGENTS.md; o AGENTS.md do projeto que vai editar;
openspec/changes/redesign-passport/{design.md,orchestration.md}; o seu grupo
em tasks.md; e as specs citadas nele.
Referência visual: <caminhos das capturas>.

Faça as tarefas <N.x>. Edite somente: <arquivos da tabela de posse>.
Outros agentes estão editando outros arquivos desta mesma pasta agora: siga as
"Regras para todos os agentes" e não reverta mudanças que não são suas.

Ao terminar, responda com: tarefas concluídas; arquivos alterados; comandos
rodados e resultado; desvios do design e o motivo; pendências fora da sua posse.
```

Para **G** e **H**, troque o parágrafo das tarefas por:

```
Revise, sem editar nada. Para cada problema: arquivo e linha ou tela e largura,
o que se vê, o que era esperado (spec, decisão ou captura) e a gravidade
(bloqueia / corrigir / detalhe). Não relate preferências sem base nesses três.
```

- **G** recebe as capturas do site e as da direção, lado a lado.
- **H** recebe o diff, as specs e os resultados dos portões.
