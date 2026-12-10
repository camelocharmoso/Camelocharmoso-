# Prompt para criar o site (versão melhorada)

> **Prompt original:** "faça um site padrão, tópico, responsividade, com elementos gráficos como queijo coalho, queijo manteiga, interativo, que passe pela tela, intuitivo, pra implementar no Instagram deles." E depois: "use foto do produto real e foto real do banco de dados, quero algo surreal, muito foda."
>
> **O que faltava no original:**
> - quem é o cliente e para quem é o site;
> - o que a pessoa precisa fazer (objetivo);
> - uma ideia central (o "surreal");
> - quais seções, o tom e as regras técnicas;
> - o que não inventar e como saber que ficou pronto.
>
> O prompt abaixo resolve isso. Para usar com outro cliente, troque o que estiver entre [colchetes].
>
> O site feito com este prompt está em `web/matuto-do-queijo/`.

---

## Contexto

Crie a landing page do **[Matuto do Queijo]**, uma barraca de produtos do sertão: queijos, carne de sol, manteiga, bolos e castanhas.

- **Endereço:** [Av. Criciúma, 776, Barra de Jangada, Jaboatão dos Guararapes, PE].
- **Horário:** [terça a sábado, 8h às 19h; domingo, 7h às 12h; fecha às segundas].
- **Público:** o perfil tem [7 mil] seguidores, e os reels do dono mostrando o produto passam de [270 mil] visualizações.

**Quase todas as visitas vêm do link da bio do Instagram, no celular.** Projete para o celular primeiro.

## Objetivo

Em menos de 10 segundos, a pessoa entende o que é vendido, onde fica e como pedir.

- **Ação principal:** toda ação leva ao WhatsApp, com a mensagem já escrita conforme o que a pessoa escolheu. A mensagem termina com "(Vim pelo site)" para medir resultado.
- **Ação secundária:** "Como chegar", que abre o mapa.

## Ideia central: uma cena surreal feita com fotos reais

**[O sol do sertão é de queijo.]** Pegue o símbolo da logo, que tem vacas pastando na frente de um queijo gigante, e faça a cena com fotografia de verdade.

**A cena de abertura**, em camadas:
- foto real de vacas pastando no pôr do sol;
- no lugar do sol, um queijo furadinho gigante e brilhante;
- um mandacaru recortado em primeiro plano;
- produtos reais recortados (cunha de queijo, espeto de coalho, castanha, manteiga) flutuando no céu como satélites.

**Ao rolar a página:**
1. o sol de queijo se põe atrás do morro;
2. vira noite, com estrelas;
3. sobem brasas, e aparece a frase "Quando o sol se põe… o queijo vai pra brasa";
4. a página passa para a foto real dos espetos de coalho na grelha.

**Fotos:**
- Use as fotos reais do cliente (posts e reels do Instagram) e fotos de banco de imagem com licença livre, como Unsplash.
- Recorte os produtos com remoção de fundo.
- Dê crédito aos fotógrafos no rodapé.
- Nada de ilustração genérica.

## Identidade

- **Cores da logo:**
  - marrom-café `#4A2A17` e `#2E190C`;
  - amarelo-queijo `#F2C14E`;
  - creme `#FFF6E5`;
  - brasa `#E2572B`;
  - noite `#140B07`.
- **Fontes:**
  - títulos em Anton, condensada e pesada, que lembra o "MATUTO" da logo;
  - detalhes em Fraunces itálica;
  - texto em DM Sans.
- **Tom:** matuto, caloroso e direto, do jeito que o dono fala nos vídeos. Nada de "soluções" ou "excelência".

## Seções (nesta ordem)

1. **Cena do sol de queijo** (fixa enquanto rola):
   - título "[O sol do sertão é de queijo.]" e endereço;
   - botões "Pedir no WhatsApp" e "Como chegar".
2. **O espeto:**
   - foto real de coalho na brasa, que se aproxima ao rolar;
   - espetos recortados atravessando a tela;
   - brasas subindo;
   - passos "Espeta, Leva na brasa, Vira quando dourar", que acendem conforme a rolagem;
   - botão "Quero queijo de assar".
3. **Faixa em movimento:** nomes dos produtos com recortes de foto entre eles.
4. **Produtos:**
   - cartões com foto real, nome, frase curta, "Preço do dia" e "Quero esse";
   - filtro por categoria (Queijos, Carnes, Da roça);
   - um queijo gigante atravessa a seção ao rolar;
   - ao tocar em "Quero esse", a foto voa até a sacola.
5. **Monte seu pedido:**
   - sacola com quantidades;
   - opção "Retirar na barraca" ou "Encomendar";
   - nome e dia;
   - prévia da mensagem num celular desenhado, com o visual do WhatsApp.
6. **A barraca:**
   - varal de polaroides com as fotos reais do Instagram, andando de lado com a rolagem;
   - números públicos: seguidores e o reel mais visto.
7. **Por que o Matuto:**
   - foto real da caatinga com paralaxe;
   - 4 diferenciais **confirmados** pelo cliente.
8. **Onde estamos:**
   - endereço;
   - horário com "Aberto agora / Fechado", calculado pela hora de Recife;
   - mapa;
   - botões "Como chegar" e "Separar meu pedido".
9. **Rodapé:**
   - contatos e créditos das fotos;
   - no celular, um botão fixo de WhatsApp com o número de itens na sacola.

## Regras técnicas

- **Stack:** HTML, CSS e JavaScript puros, sem framework nem build.
- **Mobile first:**
  - perfeito em 360 px;
  - também em tablet e desktop;
  - alvos de toque com 44 px ou mais;
  - sem rolagem lateral.
- **Animação:**
  - ligada à rolagem com `requestAnimationFrame` e `IntersectionObserver`;
  - só `transform` e `opacity`, mais `<canvas>` para partículas;
  - respeite `prefers-reduced-motion`.
- **Navegador do Instagram** (Safari no iPhone): nada de `filter` animado em imagens.
- **Imagens:**
  - WebP, com tamanho certo para cada tela;
  - o mapa só carrega perto da seção.
- **Configuração:** número de WhatsApp, horários, produtos e mensagens num único objeto `CONFIG` no começo do JS.
- **Acessibilidade:**
  - contraste AA;
  - `alt` nas fotos que informam;
  - foco visível;
  - botões de verdade.
- **SEO local:**
  - `title` e `description`;
  - Open Graph com imagem da cena (é a prévia no WhatsApp);
  - dados estruturados `FoodEstablishment` com endereço e horário.
- **Medição** (eventos em `window.dataLayer`):
  - `whatsapp_clique`, com a origem do botão;
  - `sacola_adicionar`;
  - `mapa_clique`.

## Não inventar

- Não invente:
  - preços;
  - número de WhatsApp;
  - depoimentos;
  - prêmios;
  - quantidade de clientes;
  - formas de pagamento que não foram confirmadas.
- Onde faltar dado, use "Preço do dia" e deixe o campo vazio e marcado no `CONFIG` para o cliente confirmar.
- Sem número de WhatsApp, o botão abre o WhatsApp com a mensagem pronta, sem contato definido. Nunca ponha um número de exemplo, porque ele pode ser de alguém real.

## Pronto quando

- Abre sem erro no console, em 360 px e 1440 px, sem rolagem horizontal.
- A cena roda lisa no celular e o sol se põe certinho atrás do morro, em qualquer tamanho de tela.
- Todo botão abre o WhatsApp com a mensagem certa, terminando em "(Vim pelo site)".
- O "Aberto agora" bate com o horário real de Recife.
- Há um README dizendo o que trocar: número, fotos de banco por fotos do cliente, preços e créditos.
