# Matuto do Queijo · Diagnóstico, rebrand e artes do Instagram

Conceito: **"O sol do sertão é de queijo."** Vacas reais no pôr do sol, na frente de um sol feito de queijo furadinho. É a mesma cena do logo, só que com fotos reais. Ela se repete na foto de perfil, nos destaques, nos fixados e no site (`web/matuto-do-queijo`).

## O que tem aqui

| Arquivo ou pasta | O que é |
|---|---|
| `Matuto-do-Queijo-Diagnostico-e-Rebrand.pdf` | Relatório de 16 páginas: diagnóstico do perfil, números dos reels, referência, SWOT, nota por área, plano de ação, rebrand, perfil novo, destaques, fixados, conteúdo, calendário, site e métricas |
| `avatar/foto-de-perfil.png` | Nova foto de perfil (1080 × 1080) |
| `avatar/previa-circulo.png` | Prévia da foto nos tamanhos em que o Instagram mostra |
| `destaques/01-precos.png` a `09-onde-fica.png` | 9 capas de destaque (1080 × 1920) |
| `destaques/00-previa-no-perfil.png` | Prévia das capas no perfil |
| `fixados/fixado-1.png` a `fixado-3.png` | 3 posts fixados (1080 × 1440, formato 3:4) que formam um panorama |
| `fixados/panorama-completo.jpg` | O panorama inteiro |
| `fixados/00-previa-na-grade.png` | Prévia dos fixados na grade |
| `site-prints/` | Prints do site no celular e no computador |
| `PROMPT-SITE.md` | O prompt melhorado que gerou o site |
| `fonte/` | Os HTMLs e os scripts que geram tudo isso |

## Como postar

1. **Perfil:** em Editar perfil, troque o nome para `Matuto do Queijo | Coalho` e a categoria para `Loja de queijos`. Cole a bio (está na pág. 10 do PDF) e troque a foto.
2. **Destaques:** suba as 9 capas e deixe o produto no centro do círculo. Use nomes de até 9 letras: Preços, Queijos, Coalho, Carnes, Manteiga, Bolos, Castanha, Clientes, Onde fica.
3. **Fixados:** poste primeiro o 3, depois o 2 e por último o 1, como posts de foto separados (não carrossel). Fixe na mesma ordem, 3, 2, 1. O último fixado aparece primeiro. As legendas estão na pág. 12.

## Confirmar com o cliente antes de publicar

- O número do WhatsApp, que vai no site (`CONFIG.whatsapp` em `web/matuto-do-queijo/app.js`) e no link da bio.
- O @ usa um zero (`matutodoqueij0`). Vale ver se dá para usar `matutodoqueijo`.
- Se segunda-feira é mesmo fechado.
- Se a barraca separa pedido para retirar, porque o site e a legenda do post 2 oferecem isso.
- Se aceita Pix.
- Os preços: o site mostra "preço do dia".

## Como gerar de novo

Rode de dentro de `fonte/`. Precisa de Node com Playwright e de Python com Pillow.

```bash
node render.js          # destaques, fixados, foto de perfil e prévias
python3 prep-pdf.py     # imagens leves para o PDF (img/pdf/)
node render-pdf.js      # o PDF
```

Os recortes de produto e a paisagem (vacas e morro) vêm de fotos do Unsplash. Os créditos estão no rodapé do site e no README do site. Quando houver fotos boas da barraca, troque os recortes em `fonte/img/` e gere de novo.
