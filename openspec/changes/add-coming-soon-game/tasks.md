# Tasks

## 1. Componentes

- [ ] 1.1 Acrescentar `inactive` a `GameCard` e criar `MapIcon`, com testes e a story `Inativo`; verificar com `npx nx test ui`, `npx nx test-storybook ui` e `npm run test:storybook:light`

## 2. Site

- [ ] 2.1 Acrescentar `comingSoon` ao registro e o cartão "Países no mapa" à página inicial, trocar o nome no cabeçalho e o subtítulo e atualizar `apps/web/AGENTS.md`; verificar com `npx nx build web`
- [ ] 2.2 Testar o cartão inativo em `home.spec.ts`; verificar com `npx nx e2e web-e2e`

## 3. Verificação final

- [ ] 3.1 Rodar `npx nx run-many -t lint test build` e `openspec validate add-coming-soon-game --strict`; verificar que tudo passa
