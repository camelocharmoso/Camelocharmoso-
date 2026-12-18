// Rotinas que rodam sozinhas (chamadas pelo cron): lembretes, pós-atendimento e fila de envios das campanhas.
import { pausaEntreEnvios } from './canais.js';
import { rotulo } from './tempo.js';

const H = 3600000;
const primeiro = n => String(n || '').trim().split(/\s+/)[0] || '';
const dormir = ms => new Promise(r => setTimeout(r, ms));

function textoLembrete(tipo, a, e) {
  const nome = primeiro(a.contatos?.nome);
  const oi = nome ? `Oi, ${nome}!` : 'Oi!';
  const quando = rotulo(new Date(a.inicio), e.fuso);
  if (tipo === 'lembrete24_em') return `${oi} Passando para lembrar do seu horário na ${e.nome}: *${a.servico}*, ${quando}.\nResponda *1* para confirmar ou *2* para remarcar.`;
  if (tipo === 'lembrete2_em') return `${oi} Te esperamos hoje às ${quando.split(' às ')[1]} para ${a.servico}.${e.endereco ? `\nEndereço: ${e.endereco}` : ''}`;
  return `${oi} Obrigado por vir na ${e.nome}! Como foi o seu ${a.servico}? Sua opinião ajuda muito. Quando quiser voltar, é só me chamar que eu vejo um horário para você.`;
}

function modeloLembrete(tipo, a, e) {
  const cfg = e.canal_config || {};
  const nome = { lembrete24_em: cfg.modelo_lembrete, lembrete2_em: cfg.modelo_lembrete_2h, pos_em: cfg.modelo_pos }[tipo];
  if (!nome) return null;
  const parametros = [primeiro(a.contatos?.nome) || 'cliente', a.servico];
  if (tipo !== 'pos_em') parametros.push(rotulo(new Date(a.inicio), e.fuso));
  return { nome, parametros };
}

/** Na Meta, fora da janela de 24h só sai mensagem com modelo aprovado. */
function podeEnviar(tipo, a, e, agora) {
  if (e.canal !== 'meta') return true;
  if (modeloLembrete(tipo, a, e)) return true;
  const ultima = a.contatos?.ultima_msg_em ? new Date(a.contatos.ultima_msg_em).getTime() : 0;
  return agora.getTime() - ultima < 23 * H;
}

async function enviarLembrete(tipo, a, deps, agora) {
  const e = a.empresas;
  const marcar = { [tipo]: agora.toISOString() };
  if (tipo === 'pos_em' && a.status !== 'faltou') marcar.status = 'realizado';
  const recemCriado = new Date(a.criado_em).getTime() > agora.getTime() - 2 * H;
  const pular = !e?.ativo
    || (tipo === 'pos_em' && (a.status === 'faltou' || a.contatos?.optout === true || e.canal_config?.pos_atendimento === false))
    || (tipo !== 'pos_em' && recemCriado)
    || !podeEnviar(tipo, a, e, agora);
  if (!pular) {
    const texto = textoLembrete(tipo, a, e);
    const waId = await deps.enviar(e, a.contatos.telefone, { texto, modelo: modeloLembrete(tipo, a, e) });
    await deps.repo.registrarMensagem({ empresa_id: e.id, contato_id: a.contato_id, papel: 'bot', texto, wa_id: waId });
  }
  await deps.repo.marcarAgendamento(a.id, marcar);
  return !pular;
}

export async function rodarLembretes(deps) {
  const agora = deps.agora || new Date();
  const t = agora.getTime();
  const grupos = [
    ['lembrete24_em', await deps.repo.paraLembrar('lembrete24_em', new Date(t + 3 * H), new Date(t + 26 * H))],
    ['lembrete2_em', await deps.repo.paraLembrar('lembrete2_em', new Date(t + 0.5 * H), new Date(t + 3 * H))],
    ['pos_em', await deps.repo.paraPosAtendimento(new Date(t - 1 * H))],
  ];
  let enviados = 0;
  for (const [tipo, lista] of grupos) {
    for (const a of lista) {
      try { if (await enviarLembrete(tipo, a, deps, agora)) enviados++; }
      catch (err) { console.error('lembrete', tipo, a.id, err.message); }
    }
  }
  return enviados;
}

/** Envia o que estiver vencido na fila, respeitando a pausa entre mensagens, até `orcamentoMs`. */
export async function rodarFila(deps, orcamentoMs = 40000) {
  const inicio = Date.now();
  const lote = await deps.repo.pegarEnvios(Number(process.env.ENVIOS_POR_RODADA || 20));
  const empresas = new Map();
  let enviados = 0;
  for (const env of lote) {
    if (Date.now() - inicio > orcamentoMs) { await deps.repo.concluirEnvio(env.id, { status: 'pendente' }); continue; }
    try {
      if (!empresas.has(env.empresa_id)) empresas.set(env.empresa_id, await deps.repo.empresaPorId(env.empresa_id));
      const e = empresas.get(env.empresa_id);
      const c = await deps.repo.contatoPorId(env.contato_id);
      if (!e?.ativo || !c || c.optout) { await deps.repo.concluirEnvio(env.id, { status: 'cancelado' }); continue; }
      const waId = await deps.enviar(e, c.telefone, { texto: env.texto, modelo: env.modelo });
      await deps.repo.registrarMensagem({ empresa_id: e.id, contato_id: c.id, papel: 'bot', texto: env.texto, wa_id: waId });
      await deps.repo.concluirEnvio(env.id, { status: 'enviado', enviado_em: new Date().toISOString() });
      enviados++;
      await dormir(deps.pausa ? deps.pausa(e) : pausaEntreEnvios(e));
    } catch (err) {
      console.error('envio', env.id, err.message);
      await deps.repo.concluirEnvio(env.id, { status: 'erro', erro: String(err.message).slice(0, 500) });
    }
  }
  return enviados;
}

