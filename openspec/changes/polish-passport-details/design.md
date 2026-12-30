# Design

## Decisions

### 1. Capa clara `#d3dbe8`, e contorno na folha
A tabela do design usava `#e9edf4`, quase igual à ponta `#e4e9f4` do papel. Mudar o papel afetaria o tema escuro, então muda a capa. O contorno (`ring-line`) garante a borda onde os tons se aproximam.

### 2. Margem de rolagem em vez de `scroll-padding`
`scroll-padding` teria de ir no `html`, longe do rodapé que o motiva. `scroll-mb` nos itens do `main` fica no mesmo arquivo do rodapé. O checkbox de `SelectableTile` passa a ter o tamanho do bloco: com `sr-only`, o navegador só garantia a visibilidade de um ponto dele.

### 3. Variante `short`
Celulares com menos de 45rem de altura encolhem a bandeira conforme `svh`, que não varia com a barra do navegador, e usam opções e painel compactos. Rolar a página ao responder foi descartado: a tela precisa ficar estável.

Limite: com nomes muito longos, opções e mensagem ocupam mais linhas, e pode ser preciso rolar. O espaço reservado permite isso.

### 4. Máscara nos cantos de `FlagImage`
O recorte arredondado suaviza cada camada do SVG em separado, e o vermelho de baixo vaza pelo branco. Uma moldura branca por cima resolve para qualquer bandeira, sem alterar os SVGs gerados.
