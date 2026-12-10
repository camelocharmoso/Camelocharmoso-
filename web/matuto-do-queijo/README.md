# Matuto do Queijo · site "O sol do sertão é de queijo"

Site de uma página para o link da bio do Instagram do Matuto do Queijo (Av. Criciúma, 776, Barra de Jangada, Jaboatão dos Guararapes, PE).

**Conceito.** A logo do Matuto tem vacas pastando na frente de um queijo gigante. O site faz essa cena com fotos reais: vacas de verdade no pôr do sol, na frente de um sol feito de queijo furadinho. Ao rolar a página, o sol se põe atrás do morro, vira noite, sobem as brasas e o queijo coalho vai pro espeto.

## Como ver

Abra `index.html` no navegador. Para testar como no celular:

```bash
cd web/matuto-do-queijo
python3 -m http.server 8000
# abra http://localhost:8000
```

## Como publicar

É um site estático: não tem build.

- **Netlify Drop**: arraste a pasta `matuto-do-queijo` em app.netlify.com/drop.
- **Vercel** ou **GitHub Pages**: publique a pasta como está.

Depois, coloque o endereço no link da bio do Instagram.

Observação: o deploy automático do GitHub Pages deste repositório só publica a partir do branch `claude/claude-code-dark-themes-rbyade`, então este branch não vai ao ar sozinho.

## O que editar (tudo em `app.js`, no objeto `CONFIG`)

| Campo | O que é |
|---|---|
| `whatsapp` | Número só com números (55 + DDD + número). **Está vazio:** enquanto estiver assim, os botões abrem o WhatsApp com a mensagem pronta e a pessoa escolhe o contato. |
| `horarios` | Dias e horas de funcionamento. O selo "Aberto agora" usa a hora de Recife. |
| `produtos` | Nome, categoria, foto e texto de cada produto. |
| `mensagens` | Texto que cada botão manda no WhatsApp. Toda mensagem termina com "(Vim pelo site)". |

## Confirmar com o cliente antes de publicar

- [ ] **Número do WhatsApp**: não aparece nos prints.
- [ ] **@ do Instagram**: usei `matutodoqueij0`, com zero no final, como aparece no selo do Threads. Confirmar.
- [ ] **Segunda fechado**: a bio só lista terça a sábado (8h às 19h) e domingo (7h às 12h).
- [ ] **Separar pedido**: o site oferece "a gente separa pra você buscar". Confirmar se fazem isso.
- [ ] **Fotos de produto**: as fotos dos cards e as que flutuam são de banco de imagem (Unsplash). Trocar por fotos dos produtos deles assim que possível, com o mesmo nome de arquivo em `assets/`.
- [ ] **Preços**: o site não mostra preço ("Preço do dia"). Se quiserem preço fixo, dá para pôr no `CONFIG`.

## Medição

Cada clique empurra um evento para `window.dataLayer`, pronto para Google Tag Manager ou GA4:

| Evento | Quando dispara | Dados enviados |
|---|---|---|
| `whatsapp_clique` | Clique em botão de WhatsApp | `origem`: `topo`, `hero`, `coalho`, `pedido`, `separar`, `novidades` ou `rodape` |
| `sacola_adicionar` | Produto colocado na sacola | `produto` |
| `mapa_clique` | Clique em "Como chegar" | — |

## Técnica

- HTML, CSS e JS puros, sem dependências. Fontes do Google Fonts: Anton, Fraunces e DM Sans.
- Animações só com `transform` e `opacity`, mais um `<canvas>` para as brasas. Nenhum `filter` animado em imagem, porque isso quebra no navegador interno do Instagram.
- Respeita "reduzir movimento" (`prefers-reduced-motion`): a cena fica parada e as brasas desligam.
- A sacola fica salva no aparelho (`localStorage`).
- O mapa só carrega quando a pessoa chega perto da seção.
- SEO: `title`, `description`, Open Graph (`assets/og.jpg`) e dados estruturados `FoodEstablishment`, com endereço e horários.
- Testado em 390×844 (celular) e 1440×900. Sem rolagem lateral e sem erros no console.

## Fotos

- **Fotos da barraca** (varal de polaroides): prints do Instagram do próprio Matuto do Queijo.
- **Banco de imagem**: Unsplash, licença de uso livre. Os créditos estão no rodapé do site.

| Uso | Foto (Unsplash) | Autor |
|---|---|---|
| Espetos de coalho na brasa (`grelha`, `p-coalho`, `cut-espeto*`) | photo-1695754146526-5bab379f597a | Jason Leung |
| Vacas no pôr do sol (`morro`) | photo-1775222678831-6ff176ab4a58 | Uran Wang |
| Mandacaru (`mandacaru`) | photo-1647708830699-ec1f5e87c9c3 | Vitor Paladini |
| Caatinga (`sertao`) | photo-1736938181064-787474aba20f | SALEM. |
| Queijo furadinho (`sol`, `cut-queijo-*`, `p-furadinho`) | photo-1683314573422-649a3c6ad784 | David Foodphototasty |
| Queijo branco (`p-manteiga`) | photo-1632200751394-832eb7d4ce5d | Aleksey Melkomukov |
| Carne com sal grosso (`p-carne`) | photo-1580980906245-af3b357dcc84 | Studio Crevettes |
| Linguiça (`p-linguica`, `cut-linguica`) | photo-1766589152317-2bafe6f2923c | Diego Arenas de Rodrigo |
| Manteiga no pote (`p-pote`, `cut-ghee`) | photo-1573812461383-e5f8b759d12e | Megumi Nachev |
| Bolo de milho (`p-bolo`) | photo-1664339031047-970bf639e43f | Holly Spangler |
| Castanha na mesa (`p-castanha`) | photo-1723466998040-78d7e2ef6d72 | Emma Miller |
| Castanha no prato (`cut-castanha`) | photo-1615485925873-7ecbbe90a866 | Mockup Graphics |

Os recortes (`cut-*.webp`), o sol de queijo e o morro com as vacas foram montados a partir dessas fotos.
