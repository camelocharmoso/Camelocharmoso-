# Atendente com IA para WhatsApp

Versão real da demo em `web/demo-ia`. Uma só instalação atende vários clientes seus: cada empresa tem o próprio número de WhatsApp, serviços, preços, horários e agenda.

O que faz:

- **Atendente:** o Claude responde no WhatsApp a qualquer hora, passa preços e tira dúvidas só com as informações cadastradas da empresa. Quando o cliente pede uma pessoa ou reclama, avisa o dono pelo WhatsApp e fica pausado nessa conversa por 12h.
- **Agendamento:** consulta horários livres de verdade, agenda, confirma, cancela e remarca, sem marcar dois clientes no mesmo horário. Envia lembrete 24h antes (com "1 para confirmar, 2 para remarcar"), lembrete 2h antes e mensagem de pós-atendimento.
- **Recuperação de vendas:** separa quem não volta há 60+ dias, quem faltou e não remarcou e quem conversou mas nunca agendou. Escreve uma mensagem para cada um e dispara aos poucos. Quem responde "parar" sai da lista.

## Como funciona

```
Cliente no WhatsApp
   │
   ▼
Meta Cloud API / Z-API / Evolution API ──webhook──► /api/webhook/{meta|zapi|evolution}
                                                        │ responde 200 na hora e segue em segundo plano
                                                        ▼
                                         lib/processar.js: acha a empresa pelo número,
                                         grava a mensagem, ignora repetidas
                                                        │
                                                        ▼
                                         lib/agente.js: Claude + ferramentas de agenda
                                                        │
                                                        ▼
                                          Supabase (empresas, contatos, mensagens,
                                          agendamentos, envios)

/api/cron/tick (a cada 1 a 5 min) ──► lembretes, pós-atendimento e fila das campanhas
/api/painel (token da empresa)     ──► agenda, marcar falta, devolver conversa à IA, campanhas
```

| Arquivo | O que tem |
|---|---|
| `lib/agente.js` | Prompt, ferramentas e o ciclo com o Claude |
| `lib/tempo.js` | Fuso horário e cálculo de horários livres |
| `lib/canais.js` | Ler e enviar pelos três canais |
| `lib/rotinas.js` | Lembretes e fila de envios |
| `lib/recuperacao.js` | Segmentos e mensagens de recuperação |
| `supabase/schema.sql` | Tabelas e a função que reserva horário sem choque |
| `test/` | 16 testes com banco em memória e Claude simulado (`npm test`) |

## Colocar no ar

### 1. Banco (Supabase)

1. Crie um projeto no Supabase (pode ser outro, separado do Prato Planejado).
2. Abra o **SQL Editor**, cole `supabase/schema.sql` e rode.
3. Em **Project Settings > API**, copie a URL e a chave `service_role`. Essa chave só vai na Vercel, nunca no navegador.

### 2. Chave do Claude

Crie uma chave em console.anthropic.com (**API Keys**) e coloque créditos. A conta do Console é separada da assinatura do claude.ai.

### 3. Vercel

1. Crie um projeto novo na Vercel apontando para este repositório, com **Root Directory = `atendente`**.
2. Em **Settings > Environment Variables**, preencha as variáveis de `.env.example`. Para `WEBHOOK_SECRET`, `CRON_SECRET` e `META_VERIFY_TOKEN`, gere textos aleatórios longos (por exemplo `openssl rand -hex 24`).
3. Faça o deploy. Anote o endereço, por exemplo `https://atendente-seunome.vercel.app`.

**Cron:** o `vercel.json` roda `/api/cron/tick` a cada 5 minutos, o que exige o plano Pro da Vercel. No plano gratuito, o cron roda só uma vez por dia. Nesse caso, use um agendador gratuito (por exemplo cron-job.org) chamando a cada 1 a 5 minutos:
`https://SEU-APP.vercel.app/api/cron/tick?segredo=SEU_CRON_SECRET`

### 4. Cadastrar um cliente

Copie `scripts/exemplo-empresa.json`, preencha com os dados do cliente e rode:

```bash
cd atendente && npm install
SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/nova-empresa.mjs cliente.json
```

O script mostra o **token do painel** da empresa. Guarde-o: é o que autoriza a API do painel. Para mudar preço ou horário, edite o JSON e rode de novo, porque o cadastro é atualizado pelo número.

- `horarios`: `0` é domingo, `6` é sábado. Cada dia aceita várias janelas, como manhã e tarde.
- `capacidade`: quantos atendimentos ao mesmo tempo (3 cadeiras = 3).
- `telefone_dono`: recebe o aviso quando o cliente pede uma pessoa.

### 5. Conectar o WhatsApp do cliente

**Opção A: Z-API** (mais rápida, não oficial)
1. Crie a instância na Z-API e leia o QR code com o WhatsApp do cliente.
2. No cadastro: `"canal": "zapi"`, `canal_chave` = ID da instância, `canal_config.token` = token da instância, `canal_config.client_token` = Client-Token da conta (em Segurança).
3. Em **Webhooks > Ao receber**, coloque `https://SEU-APP.vercel.app/api/webhook/zapi?segredo=SEU_WEBHOOK_SECRET`.

**Opção B: Evolution API** (gratuita, você hospeda; não oficial)
1. Suba a Evolution API v2 num servidor seu, crie a instância e leia o QR code.
2. No cadastro: `"canal": "evolution"`, `canal_chave` = nome da instância, `canal_config.url` = endereço do seu servidor, `canal_config.apikey` = apikey.
3. Ative o webhook da instância com o evento `MESSAGES_UPSERT` para `https://SEU-APP.vercel.app/api/webhook/evolution?segredo=SEU_WEBHOOK_SECRET`.

**Opção C: API oficial da Meta**
1. No developers.facebook.com, crie um app do tipo Business com o produto WhatsApp e adicione o número do cliente. Um único app serve todos os seus clientes.
2. Crie um token permanente (usuário do sistema no Business Manager, permissões `whatsapp_business_messaging` e `whatsapp_business_management`).
3. No cadastro: `"canal": "meta"`, `canal_chave` = Phone number ID, `canal_config.token` = token.
4. Em **WhatsApp > Configuração**, coloque a URL `https://SEU-APP.vercel.app/api/webhook/meta`, o token de verificação = `META_VERIFY_TOKEN`, e assine o campo `messages`. `META_APP_SECRET` é a chave secreta do app (Configurações > Básico).
5. Crie e aprove os modelos de mensagem abaixo, depois coloque os nomes em `canal_config`. Sem modelo aprovado, a Meta só deixa responder até 24h depois da última mensagem do cliente. Por isso o lembrete fora dessa janela não sai, e a campanha é recusada.

| `canal_config` | Categoria | Texto sugerido |
|---|---|---|
| `modelo_lembrete` | Utilidade | Oi, {{1}}! Passando para lembrar do seu horário: {{2}}, {{3}}. Responda 1 para confirmar ou 2 para remarcar. |
| `modelo_lembrete_2h` | Utilidade | {{1}}, te esperamos hoje para {{2}}, {{3}}. |
| `modelo_pos` | Utilidade | Obrigado pela visita, {{1}}! Como foi o seu {{2}}? Quando quiser voltar, é só chamar aqui. |
| `modelo_recuperacao` | Marketing | Oi, {{1}}! Sentimos sua falta. Que tal agendar seu {{2}} essa semana? Responda aqui que eu vejo um horário para você. |

Na Meta, a campanha usa o texto do modelo. A mensagem personalizada pela IA só vale para Z-API e Evolution.

**Risco das opções A e B:** não são oficiais. O WhatsApp pode bloquear o número, sobretudo com muitos disparos para quem não tem o número salvo. Por isso a fila manda uma mensagem a cada 45 segundos, com pausa aleatória entre os envios. Para campanhas grandes, prefira a Meta.

## Painel (API para o dono)

Autenticação: `Authorization: Bearer TOKEN_DO_PAINEL`.

```bash
# Agenda dos próximos 7 dias
curl -H "Authorization: Bearer $TOKEN" "https://SEU-APP.vercel.app/api/painel?acao=agenda&dias=7"

# Marcar falta (o cliente entra no segmento "faltou")
curl -X POST -H "Authorization: Bearer $TOKEN" -H "content-type: application/json" \
  -d '{"acao":"status","id":"ID_DO_AGENDAMENTO","status":"faltou"}' https://SEU-APP.vercel.app/api/painel

# Devolver a conversa para a IA antes das 12h de pausa
curl -X POST -H "Authorization: Bearer $TOKEN" -H "content-type: application/json" \
  -d '{"acao":"retomar","telefone":"5581999998888"}' https://SEU-APP.vercel.app/api/painel

# Campanha de recuperação: primeiro a prévia...
curl -X POST -H "Authorization: Bearer $TOKEN" -H "content-type: application/json" \
  -d '{"acao":"campanha","segmentos":["inativo","faltou","sem_agendamento"],"incentivo":"10% de desconto até sexta","limite":30}' \
  https://SEU-APP.vercel.app/api/painel
# ...depois o envio de verdade: mesmo comando com "enviar":true
```

Agendamentos que passam do horário sem marcação viram `realizado` quando sai a mensagem de pós-atendimento. Marque `faltou` antes disso (até 1h depois do fim) para não mandar agradecimento a quem não veio.

## Custos para colocar no preço

- **Claude:** usa o `claude-opus-5-5` com esforço baixo e cache do prompt da empresa. Pela tabela de preços, uma resposta que consulta e marca horário usa duas ou três chamadas, na casa de dezenas de centavos de real (estimativa: meça no Console com os primeiros clientes). O custo cresce com o tamanho do histórico. Para baratear em clientes de alto volume, troque o modelo pela variável `ANTHROPIC_MODEL` (por exemplo `claude-haiku-5-5`) e teste antes as conversas típicas daquele cliente.
- **Meta:** respostas dentro de 24h da mensagem do cliente são gratuitas; modelos de utilidade e marketing são cobrados por mensagem.
- **Z-API:** mensalidade por instância (um número por cliente).
- **Vercel:** Pro para o cron a cada 5 minutos, ou o plano gratuito com agendador externo.
- **Supabase:** o plano gratuito aguenta bem os primeiros clientes.

Quando a resposta do `claude-opus-5-5` é recusada pelos filtros de segurança, a API refaz o pedido automaticamente em outro modelo (`fallbacks: "default"`). Se mesmo assim não houver resposta, a conversa passa para a equipe.

## Testes

```bash
npm test
```

Os testes rodam sem internet: banco em memória (`test/memoria.js`) e Claude simulado. Eles cobrem a conversa até o agendamento, o choque de horários, a pausa para humano, os três formatos de webhook, os lembretes (inclusive a regra das 24h da Meta), a segmentação e a fila da campanha.

## Ainda não tem

- Tela de painel: por enquanto é a API acima.
- Áudio: o cliente recebe aviso de que o atendente só lê texto.
- Cobrança automática dos seus clientes.
