// Recuperação de vendas: separa clientes parados por situação, escreve uma mensagem para cada um e põe na fila.
import { claude, parametrosBase } from './agente.js';
import { dataParaLocal } from './tempo.js';

const DIA = 86400000;
const primeiro = n => String(n || '').trim().split(/\s+/)[0] || '';

export const SEGMENTOS = {
  inativo: 'já foi cliente e não volta há um tempo',
  faltou: 'faltou ao último horário e não remarcou',
  sem_agendamento: 'conversou, demonstrou interesse e nunca agendou',
};

/** Separa a base. regras: { dias_inativo } */
export function segmentar({ contatos, agendamentos, agora = new Date(), diasInativo = 60 }) {
  const porContato = new Map();
  for (const a of agendamentos) {
    if (!porContato.has(a.contato_id)) porContato.set(a.contato_id, []);
    porContato.get(a.contato_id).push(a);
  }
  const t = agora.getTime(), out = [];
  for (const c of contatos) {
    if (c.optout) continue;
    if (c.ultima_msg_em && t - new Date(c.ultima_msg_em) < 2 * DIA) continue; // está conversando agora
    const ags = (porContato.get(c.id) || []).sort((a, b) => new Date(a.inicio) - new Date(b.inicio));
    if (ags.some(a => ['agendado', 'confirmado'].includes(a.status) && new Date(a.inicio) > agora)) continue; // já tem horário marcado
    const passados = ags.filter(a => new Date(a.inicio) <= agora && a.status !== 'cancelado');
    const ultimo = passados.at(-1);
    if (ultimo?.status === 'faltou' && t - new Date(ultimo.inicio) < 60 * DIA) {
      out.push({ contato: c, segmento: 'faltou', servico: ultimo.servico, dias: Math.floor((t - new Date(ultimo.inicio)) / DIA) });
    } else if (ultimo && t - new Date(ultimo.inicio) >= diasInativo * DIA) {
      out.push({ contato: c, segmento: 'inativo', servico: ultimo.servico, dias: Math.floor((t - new Date(ultimo.inicio)) / DIA) });
    } else if (!ags.length && c.ultima_msg_em && t - new Date(c.ultima_msg_em) < 45 * DIA && (c.interesse || '').trim()) {
      out.push({ contato: c, segmento: 'sem_agendamento', servico: c.interesse, dias: Math.floor((t - new Date(c.ultima_msg_em)) / DIA) });
    }
  }
  return out;
}

export function mensagemPadrao(e, item, incentivo) {
  const n = primeiro(item.contato.nome);
  const oi = n ? `Oi, ${n}!` : 'Oi!';
  const extra = incentivo ? ` ${incentivo}.` : '';
  if (item.segmento === 'faltou') return `${oi} Aqui é da ${e.nome}. Vi que não deu para vir no seu horário de ${item.servico}, imprevistos acontecem.${extra} Quer que eu veja um novo horário para você?`;
  if (item.segmento === 'inativo') return `${oi} Sentimos sua falta na ${e.nome}! Faz um tempinho desde o seu último ${item.servico}.${extra} Quer que eu separe um horário para você essa semana?`;
  return `${oi} Aqui é da ${e.nome}. Você tinha perguntado sobre ${item.servico} e quero ter certeza de que ficou tudo esclarecido.${extra} Posso te ajudar a agendar?`;
}

const ESQUEMA = {
  type: 'object', additionalProperties: false, required: ['mensagens'],
  properties: { mensagens: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['id', 'texto'], properties: { id: { type: 'string' }, texto: { type: 'string' } } } } },
};

/** Pede ao Claude uma mensagem personalizada por cliente. Se falhar, usa o texto padrão. */
export async function escreverMensagens(e, itens, incentivo, anthropic = claude()) {
  const padrao = new Map(itens.map(i => [i.contato.id, mensagemPadrao(e, i, incentivo)]));
  if (!itens.length) return padrao;
  const lista = itens.map(i => ({ id: i.contato.id, nome: primeiro(i.contato.nome), situacao: SEGMENTOS[i.segmento], servico: i.servico, dias: i.dias, observacao: i.contato.observacao || '' }));
  try {
    const r = await anthropic.beta.messages.create({
      ...parametrosBase(), max_tokens: 16000,
      system: `Você escreve mensagens de WhatsApp para ${e.nome}${e.nicho ? ` (${e.nicho})` : ''} reconquistar clientes. Cada mensagem: até 3 frases curtas, tom caloroso e natural, chama pelo primeiro nome se houver, cita o serviço, termina com uma pergunta simples que convide a agendar. ${incentivo ? `Inclua este incentivo exatamente como está: "${incentivo}".` : 'Não ofereça desconto nem brinde.'} Não invente preço, promoção ou horário. Sem emojis em excesso (no máximo um). Sem markdown. Varie o texto entre clientes.`,
      messages: [{ role: 'user', content: `Escreva uma mensagem para cada cliente desta lista e devolva o id de cada um.\n${JSON.stringify(lista)}` }],
      output_config: { ...parametrosBase().output_config, format: { type: 'json_schema', schema: ESQUEMA } },
    });
    if (r.stop_reason !== 'end_turn') return padrao;
    const bloco = r.content.find(b => b.type === 'text');
    const dados = JSON.parse(bloco?.text || '{}');
    for (const m of dados.mensagens || []) if (padrao.has(m.id) && m.texto?.trim()) padrao.set(m.id, m.texto.trim().slice(0, 900));
  } catch (err) {
    console.error('escrever mensagens', err.message);
  }
  return padrao;
}

/**
 * Monta uma campanha. Com enviar=false devolve só a prévia; com enviar=true põe na fila espaçada.
 * opcoes = { segmentos: ['inativo','faltou','sem_agendamento'], incentivo: '', limite: 50, diasInativo: 60, enviar: false }
 */
export async function criarCampanha(e, opcoes, deps) {
  const agora = deps.agora || new Date();
  const segs = (opcoes.segmentos?.length ? opcoes.segmentos : Object.keys(SEGMENTOS)).filter(s => SEGMENTOS[s]);
  const limite = Math.min(Number(opcoes.limite) || 50, 200);
  const incentivo = String(opcoes.incentivo || '').trim().slice(0, 140);
  const modeloMeta = e.canal_config?.modelo_recuperacao;
  if (opcoes.enviar && e.canal === 'meta' && !modeloMeta) {
    throw new Error('Na API oficial, campanha só sai com modelo aprovado. Cadastre canal_config.modelo_recuperacao.');
  }
  const base = await deps.repo.baseParaCampanha(e.id);
  const itens = segmentar({ ...base, agora, diasInativo: opcoes.diasInativo || 60 }).filter(i => segs.includes(i.segmento)).slice(0, limite);
  // Na Meta o texto vai pelo modelo aprovado; só personaliza com IA nos canais de texto livre.
  const textos = e.canal === 'meta' ? new Map(itens.map(i => [i.contato.id, mensagemPadrao(e, i, incentivo)])) : await escreverMensagens(e, itens, incentivo, deps.anthropic);
  const nome = `recuperacao-${dataParaLocal(agora, e.fuso || 'America/Recife').slice(0, 10)}`;
  const espaco = e.canal === 'meta' ? 2000 : 45000; // canais não oficiais: ~1 mensagem a cada 45 s
  const envios = itens.map((i, k) => ({
    empresa_id: e.id, contato_id: i.contato.id, campanha: nome, texto: textos.get(i.contato.id),
    modelo: e.canal === 'meta' ? { nome: modeloMeta, parametros: [primeiro(i.contato.nome) || 'cliente', i.servico] } : null,
    enviar_em: new Date(agora.getTime() + k * espaco).toISOString(),
  }));
  if (opcoes.enviar) await deps.repo.enfileirar(envios);
  return {
    campanha: nome, total: envios.length, enfileirado: !!opcoes.enviar,
    previa: itens.map(i => ({ nome: i.contato.nome, telefone: i.contato.telefone, segmento: i.segmento, servico: i.servico, dias: i.dias, texto: textos.get(i.contato.id) })),
  };
}
