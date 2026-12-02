# WM Eletrônicos: site de apresentação + perfil novo do Instagram

Site feito a partir dos prints do Instagram **@wmeletronicosevelly** (perfil, bio, logo, destaques, posts e reels).
HTML, CSS e JavaScript puros, sem bibliotecas. Abre direto no navegador ou em qualquer hospedagem estática (GitHub Pages, Netlify, Vercel, Hostinger…).

```
wm-eletronicos/
├── index.html          ← o site
├── style.css           ← visual (tema "placa de circuito" verde e dourada, como o logo)
├── app.js              ← CONFIG (números e links), produtos, destaques e interações
├── assets/             ← fotos recortadas dos prints (.webp), logo, fontes e imagem de compartilhamento
└── mockup-instagram/
    ├── index.html        ← mockup do perfil novo (abra no navegador)
    ├── mockup-perfil.png ← imagem do mockup pronta para mandar ao cliente
    ├── artes.html        ← "fábrica" das artes (edite textos aqui e gere de novo)
    ├── artes/            ← 12 posts 1080×1350 e 9 capas de destaque 1080×1080, prontos para postar
    └── thumbs/           ← miniaturas usadas no mockup
```

## Seções do site

1. **Topo "LOJA ABERTA!"**: vem do post fixado da loja. Tem uma **chave ON/OFF** de verdade: ao ligar, a corrente corre pelas trilhas douradas da placa, os LEDs piscam, o logo acende e os produtos aparecem. Se ninguém mexer, liga sozinha em 2,6 s. Botão principal de WhatsApp, botão de atacado e os números do perfil com contador animado.
2. **Quem somos**: distribuidora e atacadista na Rua das Calçadas, atacado e varejo, retirada na loja.
3. **Vitrine**: 12 produtos tirados dos posts, com filtro (Fones e áudio, Térmicos, Infantil, Imagem). Cada card tem o botão **"Quero esse"**, que abre o WhatsApp com o nome do produto na mensagem.
4. **Categorias**: os destaques do Instagram (Festividades, Portáteis, Relógios, Carregadores, Caixas) viram bolinhas clicáveis com texto e botão de WhatsApp.
5. **Prova social**: fotos de clientes, equipe e loja cheia, mais os números do perfil (63,6 mil seguidores, 5.424 posts).
6. **Atacado (2º WhatsApp)**: **montador de pedido** com + e −. Compara atacado × varejo com os preços dos posts, mostra a economia e uma barra até o mínimo de peças. O formulário curto (nome, cidade, onde vende, outros produtos) monta a mensagem e envia para o WhatsApp do atacado.
7. **Como chegar**: endereço, retirada, dias de funcionamento, botões de mapa e "Avisar que estou indo".
8. **Chamada final + rodapé** com todos os links. No celular aparece uma **barra fixa** com WhatsApp, Atacado e Como chegar.

Extras: a **bateria** no topo enche conforme a página rola, animações ao rolar, efeitos de hover, e tudo respeita a opção "reduzir movimento" do aparelho (sem animação, a loja já abre ligada).
Toda mensagem de WhatsApp termina com **"(Vim pelo site)"**.

## Como editar

Tudo que muda com frequência fica no começo do **`app.js`**:

```js
const CONFIG = {
  whatsappPrincipal: "5581900000000",   // 55 + DDD + número, só dígitos
  whatsappAtacado:   "5581900000000",
  instagram: "https://www.instagram.com/wmeletronicosevelly/",
  mapa: "https://www.google.com/maps/search/?api=1&query=...",
  email: "",                 // vazio = some do rodapé
  horario: "consulte os horários",
  atacadoMinimo: 10,
  mensagens: { ... }         // textos de cada botão
};
```

- **Produto novo:** copie uma linha da lista `PRODUTOS`, ponha a foto em `assets/` (de preferência `.webp`, quadrada) e escreva o nome do arquivo sem extensão em `img`. `cat` aceita `audio`, `termicos`, `kids`, `imagem` (pode juntar: `"audio kids"`).
- **Preço:** só preencha `precoAtacado` e `precoVarejo` quando o cliente confirmar. Produto com preço entra automaticamente no montador de atacado.
- **Categoria/destaque:** edite a lista `DESTAQUES`.
- **Cores:** variáveis no topo do `style.css` (`--verde`, `--ouro`, `--amarelo`…).

## Mockup do Instagram

Abra `mockup-instagram/index.html` (ou mande `mockup-perfil.png`). O que mudou:

- **Nome pesquisável:** `WM Eletrônicos | Atacado Recife`
- **Bio nova (149 caracteres):**
  ```
  ⚡ Eletrônicos no atacado e varejo
  🎧 Fones, térmicos e portáteis
  📍 Rua das Calçadas, 246 · Recife/PE
  🛍 Retirada na loja · seg a sáb
  👇 Peça no WhatsApp
  ```
- **Link na bio:** o site.
- **Botão de WhatsApp** no perfil comercial.
- **Destaques com capa padrão:** Novidades, Atacado, Fones, Térmicos, Portáteis, Relógios, Carregadores, Caixas, Como chegar (`artes/capa-*.jpg`).
- **3 posts fixados:** Loja aberta, Atacado e varejo, Como comprar.
- **Feed com moldura da marca** alternando verde, amarelo e creme (`artes/04…12`).

Para mudar uma arte: edite o texto em `artes.html`, abra no navegador e tire o print da arte, ou rode o script de exportação com Playwright.

## ⚠️ Confirmar com o cliente

O que **não aparece nos prints** ou aparece incompleto, e por isso está como provisório:

1. **Número do WhatsApp principal** (hoje `5581900000000`, que não funciona).
2. **Número do WhatsApp do atacado**: é outro número ou o mesmo?
3. **Horário de funcionamento** (a bio diz só "segunda a sábado, consulte os horários").
4. **E-mail** (o perfil tem o botão "Email", mas o endereço não aparece).
5. **Mínimo de peças para o atacado:** usei **10**, lido num cartaz pequeno de um post ("atacado a partir de 10 peças"). Confirmar a regra exata.
6. **Preços:** câmera infantil (Atacado R$ 70,00 / Varejo R$ 85,00, parte do valor cortada no print) e copos térmicos com alça (Atacado R$ 30,00 / Varejo R$ 40,00). Confirmar se ainda valem e a qual modelo de copo o preço se refere.
7. **Bairro, CEP e ponto de referência** da Rua das Calçadas, 246, e se o link do Google Maps cai no lugar certo.
8. **Domínio do site** (o mockup mostra `wmeletronicos.com.br` como sugestão; precisa registrar).
9. **História da marca:** o que significa "WM", quem são o casal do logo, desde quando a loja existe. Hoje o "Quem somos" não cita datas nem nomes.
10. **Conteúdo de Relógios, Carregadores e Caixas de som:** os prints só mostram as capas desses destaques. Mandar fotos dos produtos para entrarem na vitrine.
11. **Autorização de imagem** das pessoas que aparecem nas fotos da loja (clientes, equipe e modelos) para uso no site e nas artes.
12. **Detalhes dos produtos** (cores disponíveis, "recarregável" da câmera, "para filmes e jogos" do projetor): confirmar.
