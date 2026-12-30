# Design

## Context

Motivação em `proposal.md`; comportamento em `specs/`. O que já existe e molda a solução:

- `isAcceptedName` compara o texto com `name` e `aliases`, normalizados. `feedbackMessage` já mostra "No jogo: X" quando o acerto não foi com o nome principal.
- `aliases` é gerado a partir de `tools/scripts/name-aliases.ts`, e o gerador falha se um nome se repetir. O app já repassa `aliases` ao jogo (`catalog.ts`).
- No `roundReducer`, `submit-text` sempre termina em `respond()`, que leva a `feedback`. O texto digitado fica no estado local de `TypeNameQuestion`.
- `QuizConfig` é guardada na versão 2, e `parseStoredConfig` valida campo a campo.

Conferido no catálogo atual (241 entradas): o `name.common` do `world-countries` cobre todas, menos as 4 nações do Reino Unido, e nenhum desses nomes é igual ao de outra entrada. Em 98 entradas ele já é aceito hoje.

## Goals / Non-Goals

**Goals:**

- Regras no reducer e nas funções puras, sem depender da tela.
- Nomes em inglês gerados, sem uma lista manual de 241 itens.

**Non-Goals:**

- Mudar a comparação de nomes (`normalizeName`).
- Generalizar tentativas para outros tipos de pergunta.

## Decisions

### 1. Nomes em inglês entram em `aliases`

O gerador junta, nesta ordem, os nomes de `name-aliases.ts`, o `name.common` do `world-countries` e os de um arquivo novo, `tools/scripts/english-names.ts`. O jogo não precisa mudar para aceitá-los.

Alternativa: um campo `englishNames`. Descartada: nada no site precisa saber o idioma de um nome aceito, e cada consumidor teria de olhar dois campos.

### 2. Fonte: `world-countries`, com complemento manual

`name.common` traz as formas usuais ("Ivory Coast", "Hong Kong", "Saint Lucia"). O `Intl.DisplayNames('en')` traz formas que ninguém digita ("Hong Kong SAR China", "Congo - Kinshasa") e varia com o ICU do Node.

`english-names.ts` (`Record<string, string[]>`) cobre o que falta:

| Código | Nomes |
| --- | --- |
| `GB-ENG`, `GB-SCT`, `GB-WLS`, `GB-NIR` | England · Scotland · Wales · Northern Ireland |
| `US` | USA, United States of America |
| `GB` | UK, Great Britain |
| `AE` | UAE |
| `BS`, `GM` | The Bahamas · The Gambia |
| `CC` | Cocos Islands |
| `CD` | Democratic Republic of the Congo |
| `CZ` | Czech Republic |
| `GS` | South Georgia and the South Sandwich Islands |
| `KN`, `LC`, `VC` | St Kitts and Nevis · St Lucia · St Vincent and the Grenadines |
| `MM` | Burma |
| `NL` | Holland, The Netherlands |
| `SH` | Saint Helena, St Helena |
| `SZ` | Swaziland |
| `TF` | French Southern Territories |
| `TL` | East Timor |
| `VA` | Vatican, Holy See |
| `VI` | US Virgin Islands |

"Congo" sozinho continua fora, por servir a dois países.

### 3. Repetições no gerador

- Nome **automático** já aceito pela **mesma** entrada: ignorado, porque é o caso normal ("Argentina", "Kiribati").
- Nome **automático** que pertence a **outra** entrada: a geração falha, como hoje.
- Nome **manual**, nos dois arquivos: continua falhando em qualquer repetição, para as listas ficarem limpas.
- Entrada sem nenhum nome em inglês (nem na fonte, nem em `english-names.ts`): a geração falha com o código.

### 4. Tentativas no estado da rodada

- `restart` passa a receber `maxAttempts`, guardado em `OpenRound`. O reducer não conhece `QuizConfig`.
- `OpenRound` ganha `misses: string[]`, os textos errados da pergunta atual, zerado em `restart` e `continue`, como `pairs`.
- `submit-text`: vazio → mesmo estado; certo → `respond(true)`; repetido em `misses` (por `normalizeName`) → mesmo estado; errado com `misses.length + 1 < maxAttempts` → continua em `answering`, com o texto em `misses`; senão → `respond(false)`.
- Seletor `attemptsLeft(state)`: `maxAttempts - misses.length`.

O `AnswerRecord` não muda: guarda só o último texto. O resultado não distingue em que tentativa veio o acerto.

Ignorar repetições resolve dois problemas com uma regra: o Enter mantido pressionado, que reenvia o formulário várias vezes, e o reenvio por engano. Alternativa: bloquear `event.repeat` no campo. Descartada, porque não cobre o clique duplo em "Verificar".

Alternativa para o estado: contar em `TypeNameQuestion`. Descartada: é regra do jogo, e o modelo do projeto a quer testável sem renderizar.

### 5. Aviso junto ao campo

`TextField` ganha `hint?: string`: uma linha sob o campo, ligada por `aria-describedby` e com `role="status"`, para ser anunciada quando muda. Quando `hint` é passado, mesmo vazio, a linha ocupa altura fixa; sem a prop, o componente fica como hoje.

| Situação | `hint` | `status` |
| --- | --- | --- |
| Sem erros | "Você tem 3 tentativas" / "Você tem 1 tentativa" | `idle` |
| Depois de errar | "Nome errado. Restam 2 tentativas" / "Nome errado. Resta 1 tentativa" | `error` até o texto mudar |
| Texto mudado depois de errar | "Restam 2 tentativas" / "Resta 1 tentativa" | `idle` |
| Sem limite, sem erros ou texto mudado | "Você tem tentativas infinitas" | `idle` |
| Sem limite, depois de errar | "Nome errado. Tente de novo" | `error` até o texto mudar |
| Pergunta respondida | vazio | `success` ou `error` |

Os textos saem de uma função pura, `attemptsHint`. Todos cabem em uma linha a 320 px. Reenviar um nome repetido volta à situação "depois de errar".

Para isso, `TypeNameQuestion` guarda se o texto mudou desde o último envio. Depois de um envio errado com tentativas restantes, ele devolve o foco ao campo. O efeito de foco de `FlagQuizGame` não ajuda aqui, porque depende de `state.status`, que não muda.

Alternativa: usar o `FeedbackPanel`. Descartada: ele traz "Continuar", recebe o foco e, no celular, cobre o rodapé, onde o jogador ainda precisa dos botões.

### 6. Configuração

- `QuizConfig.maxAttempts: 1 | 2 | 3 | 'unlimited'`, com `MAX_ATTEMPTS_OPTIONS` e padrão 3. `'unlimited'` aparece como "Infinitas" e vira `Infinity` no `restart`, porque o JSON não guarda `Infinity`. Poucas opções permitem usar o `SegmentedControl`, sem campo numérico nem validação de texto.
- Legenda: "Tentativas para escrever o nome". O controle fica sempre visível e ativo, mesmo sem o tipo marcado: a legenda já diz a que se aplica, e a tela não muda de altura ao marcar tipos.
- Fica ao lado de "Tamanho da rodada" a partir de `sm`, e embaixo dele no celular. Assim a configuração continua cabendo em 1000 × 1000 sem rolar, o que `layout.spec.ts` já verifica.

### 7. Gravação na versão 3

O valor ganha `maxAttempts`. As versões 1 e 2 continuam legíveis: a falta do campo vira 3, pela validação campo a campo. A regravação acontece só ao "Começar", como hoje.

## Risks / Trade-offs

- [A linha do `hint` aumenta a tela no celular baixo, e o feedback pode cobrir o campo] → Conferir em 320 × 568 com os testes de estabilidade, e compactar com `short:` se preciso.
- [`countries.json` cresce cerca de 140 nomes, que vão para o cliente] → São poucos KB antes da compressão; aceitável.
- [Uma atualização do `world-countries` pode mudar um nome ou criar conflito] → O gerador falha no conflito, e o diff do catálogo mostra a mudança.
- [Mais tentativas deixam o jogo mais fácil] → É o pedido; quem quiser o modo rígido escolhe 1.

## Migration Plan

Não há passo de implantação. Se a versão anterior do site voltar ao ar, ela não reconhece a versão 3 e usa a configuração padrão, sem erro.
