# FeedMaker: identidade + feed de lançamento

## Arquivos

| Pasta | O que tem |
|---|---|
| `identidade/` | prancha da identidade, logos em PNG transparente (horizontal e empilhado, versões escura e clara), símbolo em SVG e foto de perfil 1080×1080 |
| `feed/` | `01-filmagem.png`, `02-edicao.png`, `03-media-kit.png` (1080×1440), o panorama inteiro e `preview-perfil.png` (como fica o perfil) |
| `fonte/` | HTML/SVG gerados. Pra refazer tudo: `cd fonte && node render.js` |

## Identidade (Tarefa 1)

- **Símbolo:** a grade 3×3 do perfil. As 6 células cheias desenham um **F**. Na última célula fica uma **engrenagem**, o "maker".
- **Logo:** versão horizontal `FEEDMAKER` (com MAKER em volt) e versão empilhada **FEED / MAKER**, a mais clean.
- **Cores:** Ink `#0B0B0D` · Paper `#F2EFE6` · Volt `#C8FF2E` (marca) · Violeta `#7B6CFF` (apoio) · REC `#FF3B30` (só REC e playhead).
- **Tipografia:** Inter Display Black (títulos) · Inter Medium (apoio) · JetBrains Mono (interface, números). Todas gratuitas (Google Fonts).

## Ordem de postagem

Linha de baixo, da esquerda pra direita: **MC no palco · retrato luz dourada · retrato creator** (pasta `fotos/`, já em 1080×1440).
No Instagram, o post mais novo fica à esquerda. Então a ordem é:

1. `foto-3-retrato-creator.jpg`
2. `foto-2-retrato-luz-dourada.jpg`
3. `foto-1-mc-palco.jpg`
4. `03-media-kit.png` · 5. `02-edicao.png` · 6. `01-filmagem.png`

Depois **fixe as 3 artes** na ordem **MEDIA KIT → EDIÇÃO → FILMAGEM** (a última fixada vai pra esquerda).
O contador "01/03" fica afastado do canto direito pra não ficar embaixo do ícone 📌.

Cada foto ficou embaixo da etapa que ela mostra:
- **MC no palco** embaixo de FILMAGEM: cobertura de evento, ação real.
- **Luz dourada** embaixo de EDIÇÃO: cor e clima de cinema, é a prova do tratamento.
- **Creator sorrindo** embaixo de MEDIA KIT: retrato limpo, cara de quem fecha com marca.

> As fotos e o preview com fotos ficam **fora do GitHub** (`.gitignore`), porque o repositório é público.

## Legendas

**MEDIA KIT (03/03)**
> A gente fecha. ✓
> Teu media kit vira um site: números, formatos e pacotes num link só, pronto pra mandar pra marca e fechar publi.
> Quer o teu? Manda **KIT** no direct. 📩
> #mediakit #publi #creators #influenciadores

**EDIÇÃO (02/03)**
> A gente edita. ✂️
> Corte, cor e legenda no ritmo que segura o scroll. Teu conteúdo com cara de feed, não de rascunho.
> Manda **EDITA** no direct que a gente te mostra como funciona. 📩
> #edicaodevideo #reels #creators

**FILMAGEM (01/03)**
> A gente grava. ● REC
> Reels, stories e cobertura de evento com olhar de quem vive o feed. Do REC ao FECHOU, a FeedMaker cuida do processo inteiro.
> Bora gravar? Chama no direct. 📩
> #filmagem #reels #coberturadeevento #creators

**FOTO · MC no palco**
> Microfone na mão e a gente no pé do palco. 🎤
> Cobertura de evento é isso: pegar o momento que não volta.
> Teu show merece esse registro? Chama no direct. 📩
> 📸 FeedMaker · [@do artista]

**FOTO · Retrato luz dourada**
> Luz, cor e atitude. ✨
> Do clique ao tratamento final, cada retrato sai com a tua cara.
> Bora fazer o teu ensaio? Manda **ENSAIO** no direct. 📩
> 📸 FeedMaker · [@do creator]

**FOTO · Retrato creator**
> Foto boa abre porta. 🤍
> Retrato profissional pra perfil, media kit e proposta de marca.
> Quer o teu? Chama no direct. 📩
> 📸 FeedMaker · [@da creator]

## Banco de fotos pros próximos posts

- **Carrossel "bastidores de evento":** DJ de boné vermelho, garoto de camisa CBF azul-escura, retrato com neon "MUSIC", retrato do cabelo verde e amarelo.
- **Carrossel "retratos":** as duas da moça de top de pedras (uma de frente, uma com pose), loira de make verde e amarela, garota de vestido vermelho, rapaz de boné vermelho sorrindo.
- **Dupla / antes e depois:** as duas fotos do rapaz loiro de jaqueta azul da seleção (poses diferentes, mesma luz).
- **Ensaio externo / verão:** a da piscina, que é a única de dia e quebra bem a sequência escura.
- **Deixar de fora do portfólio:** a selfie no elevador. É foto de celular, sem a luz e o tratamento das outras.

## Prompt de logo (se quiser explorar outras versões numa IA de imagem)

> Minimal flat vector logo for "FEEDMAKER", a social media content agency. Symbol: a 3x3 grid of rounded squares like an Instagram profile grid; six filled squares form the letter F (top row full, middle row two, bottom row one), two empty outlined squares, and a small gear icon in the bottom-right cell. Wordmark in a heavy geometric sans-serif, "FEED" stacked above "MAKER", tight letter spacing. Colors: electric lime #C8FF2E on near-black #0B0B0D, off-white #F2EFE6 text. Clean, bold, modern, no gradients, no 3D, no mockup, centered on a plain background, vector style.

Variação só tipográfica:

> Minimal typographic logo, the words "FEED" over "MAKER" stacked in an ultra-bold grotesque sans-serif, the counter of the letter "A" in MAKER replaced by a small gear, lime green #C8FF2E and off-white on black, flat vector, no effects.
