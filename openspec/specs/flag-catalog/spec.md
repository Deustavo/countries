# flag-catalog Specification

## Purpose

Fonte de verdade única com todos os países e territórios do mundo e suas bandeiras, consumida pelos jogos do site.

## Requirements

### Requirement: Cobertura de países e territórios
O catálogo SHALL conter todas as entidades com código ISO 3166-1 alfa-2 atribuído, incluindo Estados soberanos, territórios dependentes e ilhas (por exemplo Aruba, Groenlândia, Ilhas Malvinas, Polinésia Francesa), exceto as removidas pela regra de bandeiras duplicadas. O catálogo SHALL incluir também as nações constituintes do Reino Unido, que têm bandeira própria sem código ISO 3166-1.

#### Scenario: Países soberanos presentes
- **WHEN** o catálogo é carregado
- **THEN** ele contém os 193 Estados-membros da ONU

#### Scenario: Territórios e ilhas presentes
- **WHEN** o catálogo é carregado
- **THEN** ele contém territórios como Aruba (`AW`), Groenlândia (`GL`), Ilhas Malvinas (`FK`), Porto Rico (`PR`) e Ilhas Faroé (`FO`)

#### Scenario: Nações do Reino Unido presentes
- **WHEN** o catálogo é carregado
- **THEN** ele contém Inglaterra (`GB-ENG`), Escócia (`GB-SCT`), País de Gales (`GB-WLS`) e Irlanda do Norte (`GB-NIR`), além do Reino Unido (`GB`), todos com bandeiras diferentes entre si

### Requirement: Dados de cada entrada
Cada entrada do catálogo SHALL ter código único (ISO 3166-1 alfa-2, ou ISO 3166-2 para as nações do Reino Unido), nome em português do Brasil, região geográfica, indicação se é Estado soberano e uma bandeira em SVG disponível localmente (sem depender de serviço externo em tempo de execução).

#### Scenario: Entrada completa
- **WHEN** qualquer entrada do catálogo é inspecionada
- **THEN** ela possui código, nome pt-BR não vazio, região, indicação de soberania e uma bandeira que carrega a partir do próprio site

#### Scenario: Nomes únicos
- **WHEN** os nomes de todas as entradas são comparados
- **THEN** não há dois nomes iguais

### Requirement: Exclusão de bandeiras duplicadas
O catálogo MUST excluir territórios cuja bandeira é idêntica à de outra entrada (por exemplo Ilha Bouvet e Svalbard, que usam a bandeira da Noruega), mantendo a entrada soberana.

#### Scenario: Bandeira repetida não entra no catálogo
- **WHEN** duas entradas teriam exatamente a mesma imagem de bandeira
- **THEN** apenas a entrada do Estado soberano permanece no catálogo

### Requirement: Catálogo reprodutível
O catálogo SHALL ser gerado por um comando do repositório a partir das fontes de dados declaradas, e o resultado SHALL ser versionado, de modo que gerar de novo sem mudar as fontes produz o mesmo conteúdo.

#### Scenario: Regeneração sem mudanças
- **WHEN** o comando de geração é executado sem alterar as fontes
- **THEN** o catálogo versionado não muda
