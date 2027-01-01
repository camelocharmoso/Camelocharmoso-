# Clínica Fisio Mucarbel: landing page

Página estática (HTML, CSS e JS num arquivo só) para o @fisiomucarbel. Todo botão abre o WhatsApp (81) 98606-9554 com a mensagem pronta, terminada em "(Vim pelo site)".

Para ver no computador: `python3 -m http.server` nesta pasta e abra `http://localhost:8000`.

## Como editar

- **WhatsApp:** constante `ZAP` no script do fim de `index.html`. O número também aparece na chamada final.
- **Locais de dor e exemplos de agulha:** lista `DOR`, no mesmo script.
- **Fotos e logo:** `assets/` (vieram do site oficial da clínica).
- **Rastreamento:** cliques no WhatsApp mandam o evento `whatsapp_clique` para `window.dataLayer`.

## Antes de publicar

- Tirar a linha `noindex` e acrescentar `og:url` e `og:image` (`assets/og.jpg`) com o endereço completo.
- Confirmar com a clínica: preço de R$ 600, tempo de mercado (o Instagram diz 18 anos, o site diz 17 e 19), endereço de Bodocó ("Av." no Instagram, "Rua" no site) e horário de funcionamento (o site traz dois horários diferentes, por isso ficou de fora).
- Validar com o Dr. Felipe os exemplos do desenho do corpo (onde vai a agulha para cada dor) e a resposta sobre sangria. Foram escritos por nós.
- Pedir autorização para usar as avaliações do Doctoralia e conferir as regras de publicidade do COFFITO sobre depoimentos.
- Pedir uma foto da Dra. Shailla.

## Fontes

Textos, endereços e avaliações: site oficial e Instagram da clínica. Contorno de Pernambuco: click_that_hood (GeoJSON dos estados).
