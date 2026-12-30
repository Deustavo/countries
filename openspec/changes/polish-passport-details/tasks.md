# Tasks

## 1. Componentes

- [x] 1.1 Ajustar capa clara, `Paper`, bordas dos controles, `OptionButton`, `FeedbackPanel`, `Stamp`, `SelectableTile` e `FlagImage`; verificar com `npx nx test ui`, `npx nx test-storybook ui` e `npm run test:storybook:light`

## 2. Jogo

- [x] 2.1 Levar o foco ao resultado, compactar a pergunta em celulares baixos, afastar o feedback no desktop e manter o foco acima do rodapé da configuração; verificar com `npx nx test flag-quiz`
- [x] 2.2 Cobrir foco e celulares pequenos em `flag-quiz.spec.ts` e `flag-quiz-setup.spec.ts`; verificar com `npx nx e2e web-e2e`

## 3. Verificação final

- [x] 3.1 Atualizar os `AGENTS.md`, rodar `npx nx run-many -t lint test build` e `openspec validate polish-passport-details --strict`; verificar que tudo passa
