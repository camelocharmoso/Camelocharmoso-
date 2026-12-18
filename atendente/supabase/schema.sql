-- Atendente com IA: uma instalação atende várias empresas (seus clientes).
-- Rode no SQL Editor do Supabase. As tabelas ficam fechadas (RLS sem políticas):
-- só o servidor, com a chave service_role, lê e escreve.

create extension if not exists pgcrypto;

create table if not exists empresas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  nicho text,
  fuso text not null default 'America/Recife',
  endereco text,
  pagamento text,
  sobre text,                 -- descrição livre: diferenciais, regras, políticas
  faq text,                   -- perguntas e respostas frequentes
  servicos jsonb not null default '[]',   -- [{"nome":"Corte","preco":45,"duracao_min":40}]
  horarios jsonb not null default '{}',   -- {"1":[["09:00","12:00"],["13:00","19:00"]]} 0 = domingo
  intervalo_min int not null default 30,  -- de quanto em quanto tempo oferecer horário
  capacidade int not null default 1,      -- atendimentos ao mesmo tempo (ex.: 3 cadeiras)
  antecedencia_min int not null default 60,
  canal text not null check (canal in ('meta', 'zapi', 'evolution')),
  canal_chave text not null,              -- meta: phone_number_id; zapi: id da instância; evolution: nome da instância
  canal_config jsonb not null default '{}', -- tokens do canal e nomes dos modelos da Meta
  telefone_dono text,                     -- recebe aviso quando o cliente pede uma pessoa
  painel_token text not null default encode(gen_random_bytes(24), 'hex'),
  ativo boolean not null default true,
  modo text not null default 'agenda' check (modo in ('agenda', 'pedidos')), -- agenda: marca horário; pedidos: anota pedido (pizzaria, delivery)
  criado_em timestamptz not null default now(),
  unique (canal, canal_chave)
);

create table if not exists contatos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  telefone text not null,
  nome text,
  interesse text,
  observacao text,
  humano_ate timestamptz,      -- enquanto estiver no futuro, a IA não responde (a equipe assumiu)
  ultima_msg_em timestamptz,   -- última mensagem do cliente (janela de 24h da Meta)
  optout boolean not null default false,  -- pediu para não receber campanhas
  criado_em timestamptz not null default now(),
  unique (empresa_id, telefone)
);

create table if not exists mensagens (
  id bigint generated always as identity primary key,
  empresa_id uuid not null references empresas(id) on delete cascade,
  contato_id uuid not null references contatos(id) on delete cascade,
  papel text not null check (papel in ('cliente', 'bot', 'equipe')),
  texto text not null,
  wa_id text,
  criado_em timestamptz not null default now(),
  unique (empresa_id, wa_id)
);
create index if not exists mensagens_contato on mensagens (contato_id, criado_em desc);

create table if not exists agendamentos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  contato_id uuid not null references contatos(id) on delete cascade,
  servico text not null,
  inicio timestamptz not null,
  fim timestamptz not null,
  status text not null default 'agendado' check (status in ('agendado', 'confirmado', 'cancelado', 'faltou', 'realizado')),
  origem text not null default 'whatsapp',
  lembrete24_em timestamptz,
  lembrete2_em timestamptz,
  pos_em timestamptz,
  criado_em timestamptz not null default now()
);
create index if not exists agendamentos_empresa on agendamentos (empresa_id, inicio);
create index if not exists agendamentos_contato on agendamentos (contato_id, inicio);

create table if not exists envios (
  id bigint generated always as identity primary key,
  empresa_id uuid not null references empresas(id) on delete cascade,
  contato_id uuid not null references contatos(id) on delete cascade,
  campanha text not null,
  texto text not null,
  modelo jsonb,                -- modelo da Meta: {"nome":"...","parametros":["..."]}
  enviar_em timestamptz not null default now(),
  status text not null default 'pendente' check (status in ('pendente', 'enviando', 'enviado', 'erro', 'cancelado')),
  erro text,
  enviado_em timestamptz,
  criado_em timestamptz not null default now()
);
create index if not exists envios_fila on envios (status, enviar_em);

-- Pedidos anotados pelo atendente no modo pedidos (delivery).
create table if not exists pedidos (
  id bigint generated always as identity primary key,
  empresa_id uuid not null references empresas(id) on delete cascade,
  contato_id uuid not null references contatos(id) on delete cascade,
  itens text not null,
  total numeric(10,2),
  entrega boolean not null default true,
  endereco text,
  bairro text,
  pagamento text,
  troco_para text,
  observacao text,
  status text not null default 'novo' check (status in ('novo', 'preparo', 'saiu', 'entregue', 'cancelado')),
  criado_em timestamptz not null default now()
);
create index if not exists pedidos_empresa on pedidos (empresa_id, criado_em desc);

alter table empresas enable row level security;
alter table pedidos enable row level security;
alter table contatos enable row level security;
alter table mensagens enable row level security;
alter table agendamentos enable row level security;
alter table envios enable row level security;

-- Reserva sem choque de horário: trava a agenda da empresa, conta quem já ocupa o intervalo e só então grava.
-- Com p_remarcar, move o agendamento existente em vez de criar outro.
create or replace function reservar_horario(
  p_empresa uuid, p_contato uuid, p_servico text, p_inicio timestamptz, p_fim timestamptz,
  p_capacidade int, p_remarcar uuid default null
) returns uuid language plpgsql as $$
declare n int; resultado uuid;
begin
  perform pg_advisory_xact_lock(hashtext(p_empresa::text));
  select count(*) into n from agendamentos
   where empresa_id = p_empresa and status in ('agendado', 'confirmado')
     and inicio < p_fim and fim > p_inicio
     and (p_remarcar is null or id <> p_remarcar);
  if n >= p_capacidade then return null; end if;
  if p_remarcar is not null then
    update agendamentos set inicio = p_inicio, fim = p_fim, status = 'agendado',
           lembrete24_em = null, lembrete2_em = null, pos_em = null
     where id = p_remarcar and empresa_id = p_empresa and contato_id = p_contato
    returning id into resultado;
    return resultado;
  end if;
  insert into agendamentos (empresa_id, contato_id, servico, inicio, fim)
  values (p_empresa, p_contato, p_servico, p_inicio, p_fim) returning id into resultado;
  return resultado;
end $$;

-- Pega envios vencidos sem dois processos pegarem o mesmo.
create or replace function pegar_envios(p_limite int) returns setof envios language sql as $$
  update envios set status = 'enviando'
   where id in (select id from envios where status = 'pendente' and enviar_em <= now()
                order by enviar_em limit p_limite for update skip locked)
  returning *;
$$;

revoke all on function reservar_horario from anon, authenticated;
revoke all on function pegar_envios from anon, authenticated;
