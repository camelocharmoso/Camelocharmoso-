// Acesso ao banco (Supabase). Toda função aqui tem um par na versão de memória usada nos testes (test/memoria.js).
import { createClient } from '@supabase/supabase-js';

let sb;
function db() {
  if (!sb) {
    const url = process.env.SUPABASE_URL, chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !chave) throw new Error('Configure SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY');
    sb = createClient(url, chave, { auth: { persistSession: false } });
  }
  return sb;
}

function ok({ data, error }) {
  if (error) throw new Error(`Banco: ${error.message}`);
  return data;
}

const ATIVOS = ['agendado', 'confirmado'];

export const repo = {
  async empresaPorCanal(canal, chave) {
    return ok(await db().from('empresas').select('*').eq('canal', canal).eq('canal_chave', String(chave)).eq('ativo', true).maybeSingle());
  },
  async empresaPorToken(token) {
    if (!token) return null;
    return ok(await db().from('empresas').select('*').eq('painel_token', token).eq('ativo', true).maybeSingle());
  },
  async empresasAtivas() {
    return ok(await db().from('empresas').select('*').eq('ativo', true));
  },
  async contato(empresaId, telefone, nome) {
    const achado = ok(await db().from('contatos').select('*').eq('empresa_id', empresaId).eq('telefone', telefone).maybeSingle());
    if (achado) return achado;
    return ok(await db().from('contatos').upsert({ empresa_id: empresaId, telefone, nome: nome || null }, { onConflict: 'empresa_id,telefone' }).select().single());
  },
  async contatoPorId(id) {
    return ok(await db().from('contatos').select('*').eq('id', id).maybeSingle());
  },
  /** Grava um pedido de delivery e devolve o número dele. */
  async registrarPedido(p) {
    const { data, error } = await db().from('pedidos').insert(p).select('id').single();
    if (error) throw new Error(`Banco: ${error.message}`);
    return data.id;
  },
  async atualizarContato(id, campos) {
    ok(await db().from('contatos').update(campos).eq('id', id));
  },
  /** Grava a mensagem. Devolve false se o mesmo wa_id já chegou (o WhatsApp reenvia webhooks). */
  async registrarMensagem({ empresa_id, contato_id, papel, texto, wa_id = null }) {
    const { error } = await db().from('mensagens').insert({ empresa_id, contato_id, papel, texto, wa_id });
    if (error?.code === '23505') return false;
    if (error) throw new Error(`Banco: ${error.message}`);
    return true;
  },
  async historico(contatoId, limite = 30) {
    const linhas = ok(await db().from('mensagens').select('papel,texto,criado_em').eq('contato_id', contatoId).order('criado_em', { ascending: false }).limit(limite));
    return linhas.reverse();
  },
  async ocupados(empresaId, de, ate) {
    return ok(await db().from('agendamentos').select('id,inicio,fim').eq('empresa_id', empresaId).in('status', ATIVOS).lt('inicio', ate.toISOString()).gt('fim', de.toISOString()));
  },
  async agendamentosDoContato(contatoId, desde = new Date()) {
    return ok(await db().from('agendamentos').select('*').eq('contato_id', contatoId).in('status', ATIVOS).gte('inicio', desde.toISOString()).order('inicio'));
  },
  async reservar({ empresa, contatoId, servico, inicio, fim, remarcar = null }) {
    return ok(await db().rpc('reservar_horario', {
      p_empresa: empresa.id, p_contato: contatoId, p_servico: servico, p_inicio: inicio.toISOString(), p_fim: fim.toISOString(),
      p_capacidade: empresa.capacidade || 1, p_remarcar: remarcar,
    }));
  },
  /** Atualiza só se o agendamento for desse contato. Devolve o registro ou null. */
  async atualizarAgendamento(id, contatoId, campos) {
    return ok(await db().from('agendamentos').update(campos).eq('id', id).eq('contato_id', contatoId).select().maybeSingle());
  },
  async agendamentosDaEmpresa(empresaId, de, ate) {
    return ok(await db().from('agendamentos').select('*, contatos(nome,telefone)').eq('empresa_id', empresaId).gte('inicio', de.toISOString()).lt('inicio', ate.toISOString()).order('inicio'));
  },
  async marcarStatus(empresaId, id, status) {
    return ok(await db().from('agendamentos').update({ status }).eq('id', id).eq('empresa_id', empresaId).select().maybeSingle());
  },
  // --- lembretes ---
  async paraLembrar(campo, de, ate) {
    return ok(await db().from('agendamentos').select('*, contatos(*), empresas(*)').in('status', ATIVOS).is(campo, null).gte('inicio', de.toISOString()).lt('inicio', ate.toISOString()).limit(50));
  },
  async paraPosAtendimento(ate) {
    return ok(await db().from('agendamentos').select('*, contatos(*), empresas(*)').in('status', ATIVOS).is('pos_em', null).lt('fim', ate.toISOString()).gt('fim', new Date(ate.getTime() - 3 * 86400000).toISOString()).limit(50));
  },
  async marcarAgendamento(id, campos) {
    ok(await db().from('agendamentos').update(campos).eq('id', id));
  },
  // --- campanhas ---
  async baseParaCampanha(empresaId) {
    const desde = new Date(Date.now() - 365 * 86400000).toISOString();
    const contatos = ok(await db().from('contatos').select('*').eq('empresa_id', empresaId).eq('optout', false));
    const ags = ok(await db().from('agendamentos').select('contato_id,servico,inicio,status').eq('empresa_id', empresaId).gte('inicio', desde));
    return { contatos, agendamentos: ags };
  },
  async enfileirar(envios) {
    if (envios.length) ok(await db().from('envios').insert(envios));
  },
  async pegarEnvios(limite) {
    return ok(await db().rpc('pegar_envios', { p_limite: limite }));
  },
  async concluirEnvio(id, campos) {
    ok(await db().from('envios').update(campos).eq('id', id));
  },
  async empresaPorId(id) {
    return ok(await db().from('empresas').select('*').eq('id', id).maybeSingle());
  },
};
