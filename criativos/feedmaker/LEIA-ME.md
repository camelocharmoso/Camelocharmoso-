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

Linha de baixo, da esquerda pra direita: **MC no palco · retrato luz dourada · bolo JR** (pasta `fotos/`, já em 1080×1440).
No Instagram, o post mais novo fica à esquerda. Então a ordem é:

1. `foto-3-bolo-jr.jpg`
2. `foto-2-retrato-luz-dourada.jpg`
3. `foto-1-mc-palco.jpg`
4. `03-media-kit.png` · 5. `02-edicao.png` · 6. `01-filmagem.png`

Depois **fixe as 3 artes** na ordem **MEDIA KIT → EDIÇÃO → FILMAGEM** (a última fixada vai pra esquerda).
O contador "01/03" fica afastado do canto direito pra não ficar embaixo do ícone 📌.

Cada foto ficou embaixo da etapa que ela mostra:
- **MC no palco** embaixo de FILMAGEM: cobertura de evento, ação real.
- **Luz dourada** embaixo de EDIÇÃO: cor e clima de cinema, é a prova do tratamento.
- **Bolo JR** embaixo de MEDIA KIT: a comemoração do "FECHOU". Creator com a própria marca no bolo, energia de quem fechou.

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

**FOTO · Bolo JR**
> Fechou? Então comemora. 🎂
> Quando a marca é tua até o bolo tem assinatura. A gente registra cada conquista com a cara que ela merece.
> Bora fazer a tua? Chama no direct. 📩
> 📸 FeedMaker · [@do creator]

## Banco de fotos pros próximos posts

Todas as fotos estão em `fotos/banco/`, já recortadas em 1080×1440 e numeradas. A visão geral está em `fotos/folha-de-contato.jpg`.

Próximas 3 linhas do feed (cada linha = 3 posts, postar da direita pra esquerda):

| Linha | Esquerda | Meio | Direita | Ideia |
|---|---|---|---|---|
| 1 · Noite de evento | 08 DJ boné vermelho | 16 pizza de ouro | 09 neon MUSIC | bastidor, conteúdo que para o scroll |
| 2 · Retratos de cor | 07 loira make Brasil | 18 parede verde neon | 12 cabelo verde e amarelo | o verde puxa a cor da marca |
| 3 · Carrosséis | 01+02+14 top de pedras | 03+04 loiro jaqueta | 20 Teaser joinha | carrossel de ensaio + exemplo de publi de roupa |
| 4 · Brasil | 33 bucket Brasil amarelo | 31+30 camisa 01 (carrossel) | 28 ruiva top Brazil | linha temática verde e amarelo, bate com o limão da marca |

Reserva: 22 retrato creator cacheado (saiu da linha de lançamento, ótima pra abrir a linha 2), 05 vestido vermelho, 10 CBF azul-escuro, 11 boné vermelho sorrindo, 15 bucket hat, 19 rosa, 13 loira com copo, 29 CBF azul de óculos, 23 e 27 corset branco (boas pra um carrossel "mesma modelo, 2 cenários"), 25 óculos regata branca.
Fora do portfólio: 21 selfie no elevador (celular) e 06 piscina (destoa, melhor num post de "ensaio externo").

Atenção:
- **17 tem marca d'água "Coimbra Visual"**. Só postar se a foto for tua ou com autorização e crédito do estúdio.
- **19 tinha crachá com nome e QR code** do evento. Já recortei pra ficar fora da foto.
- **16 (pizza) mostra o @ de uma marca no boné** e **20 mostra a marca Teaser**. Ótimo se forem parceiras; se não, marque ou evite.
- **26 (renda preta transparente)**: risco de o Instagram derrubar ou limitar o alcance por nudez. Melhor deixar fora do perfil da agência.
- **24 (ruiva de boné)**: o gesto da mão perto do queixo pode ser lido como dedo do meio. Confere antes de postar.
- **32 mostra a marca "Attitude"** na camisa. Mesma regra das marcas acima.

## Prompt de logo (se quiser explorar outras versões numa IA de imagem)

> Minimal flat vector logo for "FEEDMAKER", a social media content agency. Symbol: a 3x3 grid of rounded squares like an Instagram profile grid; six filled squares form the letter F (top row full, middle row two, bottom row one), two empty outlined squares, and a small gear icon in the bottom-right cell. Wordmark in a heavy geometric sans-serif, "FEED" stacked above "MAKER", tight letter spacing. Colors: electric lime #C8FF2E on near-black #0B0B0D, off-white #F2EFE6 text. Clean, bold, modern, no gradients, no 3D, no mockup, centered on a plain background, vector style.

Variação só tipográfica:

> Minimal typographic logo, the words "FEED" over "MAKER" stacked in an ultra-bold grotesque sans-serif, the counter of the letter "A" in MAKER replaced by a small gear, lime green #C8FF2E and off-white on black, flat vector, no effects.

## Versão 2 "real" (fotos de banco de imagem)

Mesmas 3 artes, agora com fotos reais por trás no lugar das ilustrações. Arquivos em `feed/v2-real/`. Gerar de novo com `cd fonte && node real.js`.

- 01 GRAVA: câmera filmando um show, com a interface de gravação (REC, timecode, foco) por cima.
- 02 EDITA: editor no estúdio escuro, com a linha do tempo por cima (os clipes da timeline são as próprias fotos das 3 artes).
- 03 FECHA: mão segurando o celular, com o media kit colado na tela em perspectiva, mais a notificação "Publi fechada".

Fotos do Unsplash (uso comercial livre, crédito não obrigatório mas é de bom tom):
- Filmagem: Pranav Gavali — unsplash.com/photos/Ogbe44tpabk
- Edição: Nubelson Fernandes — unsplash.com/photos/ZdOsQiwp0Ss
- Celular: Wasis Riyan — unsplash.com/photos/ZLG6zrR9mXg

## Tratamento das fotos

Todas as fotos do banco passam pelo mesmo tratamento, pra o feed parecer uma coisa só: `python3 fonte/tratar-fotos.py` grava em `fotos/tratadas/` (fica só local, como as outras fotos).

O que ele faz, igual em todas: tira a dominante de cor sem apagar a luz da festa, puxa as sombras pro violeta da marca e deixa a pele quente, realça cores apagadas (protegendo a pele) e dá nitidez fina. **A luz fica como foi fotografada** (brilho, contraste e vinheta desligados; pra voltar, `LUZ = True` no script).

**Decisão atual: as fotos vão pro feed originais, como foram fotografadas** (só recortadas em 3:4). O tratamento fica guardado aqui caso queira usar depois. Comparação em `fotos/antes-depois.jpg`, e o perfil montado em `fotos/preview-feed-tratado.jpg`.

## Versão 3: feed completo (18 posts) e mockup do perfil

`cd fonte && node perfil.js` gera tudo em `feed/v3/`. Essa pasta fica só local, fora do git, porque tem foto de gente.

O feed intercala fileiras: 3 fotos, 3 artes, 3 fotos, 3 artes, 3 fotos, 3 artes. Cada trio de artes é sobre um serviço. As 3 peças se ligam pela barra de progresso e pelo título, que lido em sequência conta o processo:

| Trio | 01 | 02 | 03 | Barra |
|---|---|---|---|---|
| Videomaker | A GENTE GRAVA. | A GENTE EDITA. | VOCÊ POSTA. | GRAVA → EDITA → POSTA |
| Fotografia | FOTO QUE VENDE. | SÓ AS MELHORES. (seleção do ensaio) | FEED PRONTO. | CLICA → SELECIONA → POSTA |
| Media kit | TEU ALCANCE. | TEU SITE. | TUA PUBLI. | DADOS → SITE → FECHOU ✓ |

Ordem de postagem (a primeira postada fica embaixo na grade; dentro de cada trio, poste a 03, depois a 02, depois a 01, pra ler 01-02-03 da esquerda pra direita):

1. Fotos: bolo JR → DJ → MC no palco
2. Artes Videomaker: vm-03 → vm-02 → vm-01
3. Fotos: ruiva top Brazil → cabelo verde e amarelo → bucket Brasil
4. Artes Fotografia: ft-03 → ft-02 → ft-01
5. Fotos: loira make Brasil → parede verde → camisa 01
6. Artes Media kit: mk-03 → mk-02 → mk-01

Os números do perfil no mockup (seguidores, seguindo) e os da "Bia Torres" são exemplo.

Fotos novas do Unsplash nessa versão: Apostolos Vamvouras (creator no ring light, tendirQe6nY), Faraaz Zuberi (mesa com laptop, YoIq2GyYcAU), David Guliciuc (gimbal em evento, 41O9J2mjneg).
