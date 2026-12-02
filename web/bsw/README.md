# BSW | fashion soccer: site da marca

Página estática (HTML, CSS e JS puro, sem dependências) para a @loja_bsw. Para ver no computador: `python3 -m http.server` dentro desta pasta e abra `http://localhost:8000`.

## Seções

1. **Topo:** "Fashion Soccer BSW" com o logo das mãos em oração girando sobre os raios amarelos, e os números da marca (1999, 179 mil seguidores, 4.584 posts, varejo + atacado).
2. **História:** desde 1999, a cara da marca (@bola_bsw), linha do tempo e o significado do símbolo.
3. **Coleção (A espera acabou):** 5 peças do lançamento. A pessoa escolhe o tamanho e o botão abre o WhatsApp de vendas com a peça e o tamanho escritos.
4. **A marca do X1:** X1, X2 Futmesa, Torneio X2, X1 Boxe, Desfile e Convenção (os destaques do Instagram).
5. **Quem usa:** Neymar Jr. e Rivaldo na loja (posts fixados do perfil).
6. **Revenda:** ficha rápida (nome, cidade, como vende, quantidade) que monta a mensagem e abre o WhatsApp da revenda.
7. **Overtime / YouTube**, chamada final "Comprar ou Revender" e rodapé. No celular, uma barra fixa com os dois botões.

Toda mensagem termina com "(Vim pelo site)".

## O que falta preencher

No começo de `app.js`, objeto `CONFIG`:

- `whatsCompra`: WhatsApp de vendas (formato `55DDDNUMERO`, só dígitos).
- `whatsRevenda`: WhatsApp da revenda/atacado.
- `youtube`: link do canal.

Enquanto estiverem vazios, os botões de WhatsApp abrem o Direct do Instagram e o YouTube abre o Linktree.

## Confirmar com o cliente

- Nomes das peças (dei nomes descritivos: Regata Authentic 99, Conjunto BSW Black, etc.) e tamanhos disponíveis (P a XG).
- Textos da história e das modalidades foram escritos a partir da bio e dos destaques; conferir se o "Overtime" é mesmo o programa do YouTube e se o @bola_bsw é o fundador.
- Uso das fotos do Neymar e do Rivaldo (estão fixadas no perfil da marca).
- Fotos e logo foram recortados dos prints do Instagram. Peça os arquivos originais em alta e o logo sem o gorro de Natal para depois das festas.
