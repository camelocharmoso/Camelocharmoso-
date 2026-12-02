# BSW | fashion soccer: site da marca

Página estática (HTML, CSS e JS puro, sem dependências) para a @loja_bsw. Para ver no computador: `python3 -m http.server` dentro desta pasta e abra `http://localhost:8000`.

## Seções

1. **Topo:** "Fashion Soccer BSW", logo girando sobre os raios amarelos, holofotes de estádio e os números da marca. A barra do topo tem um gramado que enche e uma bola que rola conforme a página desce.
2. **Campo interativo:** gramado com as linhas do campo e um gol. A pessoa arrasta e solta a bola pra chutar (ou só toca nela); se entrar, aparece "GOOOL!", a rede balança, sai confete e o placar sobe.
3. **História:** desde 1999, a cara da marca (@bola_bsw), linha do tempo e o símbolo das mãos.
4. **Coleção (A espera acabou):** 5 peças. Escolhe o tamanho e o botão abre o WhatsApp de vendas com peça e tamanho.
5. **A marca do X1:** fundo de gramado visto de cima; X1, X2 Futmesa, Torneio X2, X1 Boxe, Desfile e Convenção.
6. **Pênalti (Seu X1):** 5 cobranças contra um goleiro de uniforme BSW 99. Clica no canto, o goleiro pula, placar de gols e defesas e mensagem no final com botão "Vestir BSW".
7. **Quem usa:** cards de jogador com nota 99 (Neymar Jr. e Rivaldo na loja) que inclinam em 3D com o mouse ou o dedo.
8. **Revenda:** ficha rápida que monta a mensagem começando com "Gostaria de ser revendedor autorizado BSW!".
9. **YouTube (Bsw meu amor)**, chamada final "Comprar ou Revender" e rodapé. No celular, barra fixa com os dois botões.

Toda mensagem termina com "(Vim pelo site)". Os cliques, gols e pênaltis vão para `window.dataLayer` (prontos para Google Tag Manager ou Meta Pixel).

## Contatos (objeto `CONFIG` no começo de `app.js`)

- Vendas: (81) 97904-0350 → `whatsCompra: '5581979040350'`
- Revenda: (81) 99547-7872 → `whatsRevenda: '5581995477872'`, mensagem padrão "Gostaria de ser revendedor autorizado BSW!"
- YouTube: https://www.youtube.com/@Bswmeuamor

## Confirmar com o cliente

- Nomes das peças (dei nomes descritivos: Regata Authentic 99, Conjunto BSW Black, etc.) e tamanhos disponíveis (P a XG).
- Textos da história e das modalidades foram escritos a partir da bio e dos destaques; conferir se o @bola_bsw é o fundador.
- Uso das fotos do Neymar e do Rivaldo (estão fixadas no perfil da marca).
- Fotos e logo foram recortados dos prints do Instagram. Peça os arquivos originais em alta e o logo sem o gorro de Natal para depois das festas.
