# Análise do frontend público da Netflix (www.netflix.com/br)

Coletado em 2026-12-18 com Chromium headless (Playwright), sem login, a partir de um IP de datacenter nos EUA com locale pt-BR.
Páginas: `/br/` (home de não-membro), `/br/login`, `/br/browse/genre/34399` (coleção pública de filmes).
Tudo abaixo é observado nessas três páginas. O que depende de conta (browse de membro, player, perfis) não foi visto e está marcado como **não verificado**.

## 1. Borda e infraestrutura (medido nos cabeçalhos HTTP)

| Item | Valor observado |
|---|---|
| Servidor de borda | `server: envoy`, com `x-envoy-decorator-operation: lo_svc` |
| Gateway | Zuul (`x-netflix.zuul.netty.content.compressor.target`) |
| Região de origem | AWS `us-east-1` (cabeçalho `via` com IDs de instância EC2) |
| Caminho de rede | Open Connect / FTL (`via: ... ix.nflxvideo.net (FTL-L4-...)`) |
| Tracing | Zipkin/B3 (`x-b3-traceid`) + `x-request-id` |
| Segurança | HSTS 1 ano com subdomínios, `X-Frame-Options: DENY`, `nosniff`, CSP só em modo **report-only** (bem permissiva: `https: 'unsafe-inline' 'unsafe-eval'`) reportando para `/log/www/csp/1` |
| Cache do HTML | `no-cache, no-store` (HTML sempre renderizado no servidor por requisição) |
| Client Hints | pede `Sec-CH-UA-Platform-Version` e `Sec-CH-UA-Model` |
| Bloqueio de bot | `curl` puro recebeu **403**; o navegador headless recebeu 200 |

## 2. Hosts e papéis

| Host | Papel |
|---|---|
| `www.netflix.com` | HTML SSR, `/graphql`, logs (`/log/www/1`, `/ichnaea/log`) |
| `assets.nflxext.com/web/ffe/wp/` | bundles JS/CSS/fontes (webpack, nomes com hash de conteúdo) |
| `occ-*.nflxso.net`, `occ.a.nflxso.net` | imagens (boxarts, backgrounds) pela CDN Open Connect |
| `help.nflxext.com` | OneTrust (banner de cookies) hospedado pela própria Netflix |
| `logs.netflix.com`, `ichnaea-web.netflix.com` | telemetria de UI ("ichnaea") |
| `ae.nflximg.net/monet/` | container de tags de marketing ("monet") |
| Terceiros | reCAPTCHA Enterprise, Google Ads/GTM/DoubleClick, TikTok, Snapchat, Facebook, The Trade Desk, Tapad, Rubicon, AppNexus |

Uma visita à home gerou cerca de 700 respostas; mais de 60% são imagens da CDN.

## 3. Stack do cliente (medido nos bundles)

- **React 19.3.1**, com `hydrateRoot` (SSR + hidratação). O container React fica em `#appMountPoint`.
- **Webpack** com code splitting: global `webpackChunk_nf_web_ui_nonmember`, `__public_path__` apontando para a CDN.
- **Apollo Client** (`ApolloClient`, `InMemoryCache`) sobre **GraphQL**; `graphql-js 16.15.0` embutido.
- **Emotion** (CSS-in-JS) e o design system interno **Hawkins** (versão 6.2.0, enviada no cabeçalho `x-netflix.context.hawkins-version`).
- **CLCS**: a página de login é montada por componentes server-driven carregados sob demanda (`clcs-full-page`, `clcs-text`, `clcs-email-phone-input`, `clcs-password-input` etc., listados em `window.__CLCS_PRELOADED_CHUNKS__`). O servidor descreve a tela e o cliente só monta peças.
- Service Worker registrado; o polyfill vem de um "Polyfill service v4.8.0" inline.
- Elementos marcados com `data-uia` (atributos de automação de testes), estáveis e úteis para seletores.

### Bundles de entrada por página

| Página | Entrada |
|---|---|
| Home | `ui/landingPages/nmhp/nmhpFrameworkClient.<hash>.js` |
| Login | `ui/clcs/login/client.<hash>.js` + ~30 chunks CLCS |
| Coleção/gênero | `ui/landingPages/nmContent/collections/nmCollectionComposedClient.<hash>.js` |

## 4. Estado inicial: `window.netflix.reactContext`

O servidor injeta um script inline enorme (200–340 KB) com todo o estado da página. Chaves de topo:
`title, clPageName, pageName, trackingInfo, headProperties, page, template, layout, models, clcsChunkCollector`.

Modelos relevantes em `reactContext.models`:

- `serverDefs`: ambiente, cluster, instância, região EC2, `BUILD_IDENTIFIER`, `uiVersion`, `API_ROOT`.
- `geo`: país da requisição, locales suportados.
- `userInfo` / `esnAccessor`: estado de membro e ESN (identificador de dispositivo; para não-membro vem vazio/anônimo).
- `ab`: testes A/B avaliados para a sessão (`_evaluatedTests`, `_rawAllocations`).
- `truths`: cerca de 150 feature flags booleanas (ex.: `isAdsPlanAvailable`, `skipCreditsEnabled`, `playbackSpeedEnabled`, `mdx2Enabled`, `isCloudGamesEnabled`).
- `services`: `api`, `memberapi`, `akiraBuildIdentifier` ("Akira" é o nome da UI web).
- `i18nStrings`, `signupContext`, `flow`, `customization`, `adtech`, `assetHosts`.
- `graphql`: snapshot normalizado do cache Apollo (`ROOT_QUERY`, entidades `Genre:...`, `Show:...`, `Movie:{"videoId":...}`). É isso que o Apollo usa para hidratar sem refazer as queries.

As páginas de gênero também trazem JSON-LD `schema.org/ItemList` para SEO.

## 5. API GraphQL

- `POST https://www.netflix.com/graphql`
- **Persisted queries**: o corpo não leva a query em texto, só `operationName` e um ID:
  ```json
  {"operationName":"MembershipStatus","variables":{},
   "extensions":{"persistedQuery":{"id":"<uuid>","version":102}}}
  ```
  Ou seja, o servidor só aceita operações registradas; não dá para mandar queries arbitrárias.
- Cabeçalhos de contexto enviados pelo cliente:
  `x-netflix.context.operation-name`, `x-netflix.context.app-version`, `x-netflix.context.hawkins-version`, `x-netflix.context.locales`, `x-netflix.context.ui-flavor: akira`, `x-netflix.request.client.context: {"appstate":"foreground"}`, `x-netflix.request.toplevel.uuid`, `x-netflix.request.attempt`.
- Campos do `ROOT_QUERY` vistos na home: `growthAccount`, `growthVideoCollections` (namespace "growth" = funil de aquisição).

## 6. Telemetria

- `logs.netflix.com/log/wwwhead/cl/2` (beacon inicial com tamanho de janela/tela) e `/log/www/cl/2` ("CL" = consolidated logging).
- `www.netflix.com/ichnaea/log` e `ichnaea-web.netflix.com/log`.
- Relatórios de CSP e de XSS voltam para endpoints próprios.

## 7. Não verificado (precisa de conta)

- Browse de membro (`/browse`) e a API legada Falcor/"shakti" (`/nq/website/memberapi/...`) que historicamente alimentava as linhas; o modelo `services.memberapi` sugere que ainda existe, mas não observei chamadas.
- Player web ("Cadmium"), MSL (Message Security Layer, citado nos cabeçalhos `x-netflix-*msl*`), manifestos e licenças. DRM fica fora do escopo deste trabalho.
- MDX (controle de TV pelo celular): só vi o global `__MDX_LAUNCH_HOOK`.

## Como reproduzir

Os scripts de coleta usados estão descritos na conversa: Playwright abrindo as três URLs, registrando todo `response` (método, tipo, status, URL, cabeçalhos), dumpando `window.netflix.reactContext` só por chaves e capturando o corpo dos `POST /graphql`. Depois, `grep` nos bundles baixados de `assets.nflxext.com` para versões de bibliotecas.
