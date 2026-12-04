# Inter Automotiva: site, painel do estoque e novo Instagram

Site estático (HTML, CSS e JavaScript puros, sem bibliotecas nem serviços externos) para a **@interautomotiva**, repasse de seminovos para lojistas em Recife/PE. Todo botão abre o WhatsApp com a mensagem já escrita, e toda mensagem termina com **"(Vim pelo site)"**, para a equipe contar quantos clientes chegam pela página.

Para ver no computador: dentro desta pasta, rode `python3 -m http.server` e abra `http://localhost:8000`. Abrir o `index.html` com dois cliques também funciona.

## Arquivos

| Arquivo / pasta | Para que serve |
|---|---|
| `index.html` | A página |
| `style.css` | Visual (paleta do logo: azul-marinho, turquesa e cromado; piso xadrez do pátio) |
| `app.js` | Interações. **O objeto `CONFIG` no começo tem os números, links e textos das mensagens** |
| `estoque.js` | O estoque: um bloco por veículo |
| `admin.html` | Painel para editar o estoque sem mexer em código |
| `ferramentas/estoque.py` | Script em Python: converte fotos para WEBP e gera o `estoque.js` a partir de planilha |
| `ferramentas/estoque-modelo.csv` | A planilha com o estoque atual, pronta para abrir no Excel ou no Google Planilhas |
| `assets/carros/` | Fotos dos veículos (960 px, WEBP) e os recortes sem fundo usados no topo |
| `assets/instagram/` | Capas dos reels e posts, recortadas dos prints, sem a interface do Instagram |
| `instagram/` | Mockup do novo perfil, as 12 artes do feed e as capas dos destaques |
| `prints/` | Prints do site no celular e no computador, e do painel |

## Seções do site

1. **Topo:** "Não é sobre carro. É sobre números." Ao abrir a página, um carro disponível atravessa uma tela de vidro: o vidro racha, pisca e os cacos voam por cima da página. A cada 7 segundos entra outro carro (BMW X6, Volvo XC90 e EcoSport), com FIPE riscada, preço e % abaixo da FIPE. **Tocar no vidro racha a tela onde o dedo encostou.**
2. **Faixa e números:** 197 mil seguidores, 1.955 posts, 110 veículos já anunciados e "até 40% de margem" (texto do perfil comercial), com contadores animados.
3. **Disponíveis agora:** destaque "Carros disponíveis" do Instagram. Mostra os carros com situação "disponível".
4. **A matemática é lei:** enquanto a pessoa rola a página, o preço cai da FIPE (R$ 182.046) até o preço da Inter (R$ 119.900) e a barra mostra a diferença.
5. **Estoque:** abas Disponíveis / Já repassados / Todos, filtro por tipo (SUV, picape, hatch, sedã, minivan, moto, premium), por marca, por preço e ordenação. Cada carro tem botão "Quero esse" (WhatsApp com modelo, ano e preço) e botão de simular a margem. Os vendidos ganham o carimbo **VENDIDO** quando aparecem na tela.
   - **Assistente de busca:** a pessoa escreve do jeito dela ("SUV diesel até 120 mil", "picape 4x4", "jeep", "pouco km", "2020") e ele entende tipo, marca, faixa de preço, combustível, 4x4, ano e km, mostra os filtros entendidos (dá para tirar cada um) e responde. Se não houver o carro (ex.: "hilux"), oferece "Encomendar pelo WhatsApp" com a busca já escrita.
6. **Simulador do lojista:** escolhe o carro, ajusta o gasto com preparação e o preço de revenda, e um velocímetro mostra a margem em R$ e %. O botão leva a conta inteira para o WhatsApp.
7. **Quem somos:** texto do post "Se liga! Quem somos?" e da bio.
8. **Como funciona:** destaque "Informativo" do Instagram, em 4 passos, com o aviso de que não trabalham com financiamento, carta de crédito ou troca.
9. **Bastidores:** reels com as frases deles, faixa "Já repassados" e a soma: carros repassados, desconto médio e diferença total sobre a FIPE (calculado do estoque).
10. **Além dos carros:** bikes elétricas, motos e a Confra Inter 2026 (o que aparece nos posts), sem preço.
11. **Vender meu carro:** "Compro seu carro, pago na hora". Formulário curto (placa, modelo, ano, km e nome) que formata a placa num desenho de placa Mercosul, dá dicas enquanto a pessoa digita e mostra a prévia da mensagem.
12. **Localização:** destaque "Localização". Av. Caxangá, 284, com botões para o Google Maps e o Waze.
13. **Chamada final, rodapé** (CNPJ, e-mail, Instagram, site) e **barra fixa no celular** com Estoque, Simular, Vender e WhatsApp.

Movimento: a barra no alto mostra o quanto da página já foi lido, com um carrinho andando. Quem ativa "reduzir movimento" no celular vê tudo parado (sem cacos, sem carros entrando, sem contadores).

## Como editar

**Números e mensagens:** só o `CONFIG` no começo do `app.js`.
- `whatsapp`: número principal. `whatsappVenda`: número para quem quer vender o carro (hoje é o mesmo).
- `msg`: o texto de cada botão. `{carro}`, `{preco}` etc. são trocados sozinhos.
- `heroCarros`: quais carros atravessam a tela no topo. Precisa de uma foto sem fundo (veja abaixo).

**Estoque, pelo painel (recomendado):** abra `admin.html`.
1. Clique num carro para editar, ou em "+ Novo veículo".
2. Ao escolher a foto, o painel reduz para 960 px em WEBP e baixa o arquivo com o nome certo. Coloque esse arquivo em `assets/carros/`.
3. "Salvar no rascunho" e depois "Ver site com o rascunho" para conferir.
4. "Baixar estoque.js" e substitua o arquivo do site.

O painel salva o rascunho só no navegador de quem está editando. Para a equipe editar direto no site publicado, com login, o próximo passo é um painel com banco de dados (ex.: Supabase ou Firebase). A estrutura dos dados já está pronta para isso.

**Estoque, pela planilha:** edite `ferramentas/estoque-modelo.csv` (premium e destaque: "sim" ou vazio; tipo: suv, picape, hatch, seda, minivan ou moto; status: disponivel, reservado ou vendido) e rode:

```
pip install pillow
python3 ferramentas/estoque.py planilha ferramentas/estoque-modelo.csv   # gera o estoque.js
python3 ferramentas/estoque.py fotos   pasta-com-fotos/                  # converte as fotos para assets/carros/
python3 ferramentas/estoque.py exportar estoque.csv                      # estoque.js -> planilha
```

**Foto sem fundo para o topo:** use qualquer removedor de fundo (remove.bg, Canva, ou `rembg` em Python), salve em `assets/carros/recorte-NOME.webp` com o carro de frente para a esquerda e acrescente em `heroCarros`.

**Rastreamento:** cada clique em WhatsApp manda o evento `whatsapp_clique` para `window.dataLayer`. Se instalarem o Google Tag Manager ou o Meta Pixel, o evento já chega lá.

## Novo perfil do Instagram (pasta `instagram/`)

- `mockup-perfil.jpg` e `mockup-perfil-feed.jpg`: como o perfil fica com a bio nova, os destaques novos e as artes no feed. A página `mockup.html` é a versão navegável.
- `artes/01 … 12.jpg`: 12 artes em 1080 × 1350 (3 para fixar, carros disponíveis, frase, vendido, simulador, números e "compro seu carro").
- `artes/destaque-*.png`: 7 capas de destaque (Estoque, Como comprar, Simulador, Venda seu carro, Localização, Repassados, Bastidores).
- As artes saem do `artes.html` com os dados do `estoque.js`. Para refazer com preços novos, abra o arquivo no navegador e tire o print de cada arte, ou peça para gerar de novo.

Bio nova (139 de 150 caracteres):

```
Repasse de seminovos para lojistas 🚗
Abaixo da FIPE · pagamento à vista
📊 Não é sobre carro, é sobre números
📍 Av. Caxangá, 284 · Recife/PE
```

## Publicação

- Suba a pasta inteira (Netlify, Vercel, GitHub Pages ou a hospedagem do domínio). Não precisa de servidor.
- `og:image` aponta para `assets/og-inter.jpg` com caminho relativo. Depois de publicar, troque pelo endereço completo (`https://…/assets/og-inter.jpg`), senão a prévia do link no WhatsApp não aparece.
- O `admin.html` tem `noindex`, mas qualquer pessoa com o link consegue abrir. Ele não altera nada no servidor, só gera arquivos. Se preferir, não publique esse arquivo e use só no computador da loja.

## Confirmar com o cliente

1. **Estoque e preços:** os 29 veículos foram copiados das gravações de tela do site atual (03/12/2026). O site atual diz ter 110 veículos; os outros 81 não apareceram nas gravações. Confirmar preços, FIPE e situação antes de publicar.
2. **Dados que estavam estranhos no site atual:**
   - Amarok V6 Extreme 2019 aparecia com "0 km". Deixei "km a confirmar".
   - Jeep Renegade Sport: a versão diz "Diesel", mas o combustível aparecia "Álcool/Gasolina". Deixei Diesel.
   - Discovery Sport D180: a versão diz "Flex Aut.", o combustível dizia Diesel. Deixei Diesel.
   - Jeep Commander 2.2 TD aparecia como "Flex". Deixei Diesel.
   - Volvo XC90 T8 aparecia como "Elétrico". Coloquei "Híbrido" (está na versão).
   - Kwid Zen 2 não tinha FIPE.
   - Discovery Sport Si4 SE: a foto cortada não mostrava se estava vendido. Marquei como vendido, porque o site atual diz que só há 4 disponíveis.
3. **WhatsApp:** usei o (81) 98468-5664 (site e perfil comercial). O (81) 99920-2510 aparece no flyer "Quem somos", junto com o endereço antigo (Rua Larga do Feitoza, 106). Ele ainda é usado? Querem um número separado para quem quer vender o carro?
4. **"Até 40% de margem":** frase do perfil comercial do WhatsApp. Pode ficar no site?
5. **Horário de atendimento:** o perfil comercial diz "aberta 24 horas". Confirmar o horário real do pátio (não coloquei no site).
6. **Logo:** recortado de um print, em baixa resolução. Pedir o arquivo original (SVG ou PNG grande).
7. **Foto de perfil:** o mockup troca o avatar de Natal pelo logo. Confirmar se querem manter o personagem.
8. **Bikes elétricas, motos, lancha e corrente de ouro:** aparecem nos posts com preço. No site entraram só bikes e motos, sem preço. A lancha (aluguel) e a corrente ficaram de fora: confirmar se são da Inter e se devem entrar.
9. **Parceiros e clientes conhecidos:** nos prints só aparece a Casa di Carne (troca da bike pelo churrasco). Se houver outros parceiros ou clientes que autorizem aparecer, dá para criar uma faixa de logos.
10. **Homenagem a Jadson Neiff:** não está nos prints e não achei nada público sobre ela. Para não parecer uso de marketing, o site **não** mostra nada. Existe um bloco discreto e desligado (`CONFIG.homenagem`, foto em preto e branco, "Em memória", sem botão e sem link). Só deve ser ativado com autorização da família, e é recomendável não divulgar isso nas redes.
11. **Artes para famosos do Recife:** não aparecem nos prints. Se a gráfica quiser mostrar esse trabalho, precisa da autorização de cada pessoa.
12. **Política de privacidade e termos:** o site atual tem esses links. Enviar os textos para incluir no rodapé.

## Créditos

Fotos dos veículos e capas dos reels: do site e do Instagram da Inter Automotiva. Fundos dos carros do topo removidos com rembg. Fontes Barlow Condensed e Inter (SIL Open Font License), incluídas na pasta `assets/fonts/`. Ícone do WhatsApp: Simple Icons (CC0).
