// Camada única para os três jeitos de falar com o WhatsApp.
// - meta: WhatsApp Cloud API oficial (graph.facebook.com)
// - zapi: Z-API (api.z-api.io), conecta por QR code
// - evolution: Evolution API v2 (servidor próprio), conecta por QR code
// Cada canal sabe: ler a mensagem que chegou no webhook e enviar texto ou modelo (template).

const GRAPH = () => `https://graph.facebook.com/${process.env.META_GRAPH_VERSION || 'v24.0'}`;
const soDigitos = s => String(s ?? '').replace(/\D/g, '');

/** Mensagem de entrada padronizada: { canal, chave, telefone, nome, texto, id, tipo } */
export function lerEntrada(canal, corpo) {
  if (canal === 'meta') return lerMeta(corpo);
  if (canal === 'zapi') return lerZapi(corpo);
  if (canal === 'evolution') return lerEvolution(corpo);
  return [];
}

function lerMeta(corpo) {
  const out = [];
  for (const entrada of corpo?.entry || []) {
    for (const mudanca of entrada.changes || []) {
      const v = mudanca.value || {};
      const chave = v.metadata?.phone_number_id;
      const nomes = Object.fromEntries((v.contacts || []).map(c => [c.wa_id, c.profile?.name]));
      for (const m of v.messages || []) {
        const texto = m.type === 'text' ? m.text?.body
          : m.type === 'button' ? m.button?.text
          : m.type === 'interactive' ? (m.interactive?.button_reply?.title || m.interactive?.list_reply?.title)
          : null;
        out.push({ canal: 'meta', chave, telefone: soDigitos(m.from), nome: nomes[m.from] || '', texto: texto ?? '', id: m.id, tipo: texto != null ? 'texto' : m.type });
      }
    }
  }
  return out;
}

function lerZapi(c) {
  if (!c || c.fromMe || c.isGroup || c.isNewsletter || c.type !== 'ReceivedCallback') return [];
  const texto = c.text?.message ?? c.buttonsResponseMessage?.message ?? c.listResponseMessage?.title ?? null;
  return [{ canal: 'zapi', chave: c.instanceId, telefone: soDigitos(c.phone), nome: c.senderName || c.chatName || '', texto: texto ?? '', id: c.messageId, tipo: texto != null ? 'texto' : 'outro' }];
}

function lerEvolution(c) {
  if (!c || c.event !== 'messages.upsert') return [];
  const lista = Array.isArray(c.data) ? c.data : [c.data];
  const out = [];
  for (const d of lista) {
    const jid = d?.key?.remoteJid || '';
    if (!d || d.key?.fromMe || !jid.endsWith('@s.whatsapp.net')) continue; // ignora grupos e status
    const msg = d.message || {};
    const texto = msg.conversation ?? msg.extendedTextMessage?.text ?? msg.buttonsResponseMessage?.selectedDisplayText ?? null;
    out.push({ canal: 'evolution', chave: c.instance, telefone: soDigitos(jid.split('@')[0]), nome: d.pushName || '', texto: texto ?? '', id: d.key.id, tipo: texto != null ? 'texto' : 'outro' });
  }
  return out;
}

async function postar(url, cabecalhos, corpo) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...cabecalhos }, body: JSON.stringify(corpo), signal: AbortSignal.timeout(15000) });
  const txt = await r.text();
  if (!r.ok) throw new Error(`Envio falhou (${r.status}): ${txt.slice(0, 300)}`);
  try { return JSON.parse(txt); } catch { return {}; }
}

/** Envia texto livre. Na Meta só funciona até 24h depois da última mensagem do cliente. */
export async function enviarTexto(empresa, telefone, texto) {
  const cfg = empresa.canal_config || {};
  const para = soDigitos(telefone);
  if (empresa.canal === 'meta') {
    const r = await postar(`${GRAPH()}/${empresa.canal_chave}/messages`, { authorization: `Bearer ${cfg.token}` },
      { messaging_product: 'whatsapp', to: para, type: 'text', text: { body: texto, preview_url: false } });
    return r.messages?.[0]?.id ?? null;
  }
  if (empresa.canal === 'zapi') {
    const r = await postar(`https://api.z-api.io/instances/${empresa.canal_chave}/token/${cfg.token}/send-text`,
      { 'client-token': cfg.client_token }, { phone: para, message: texto });
    return r.messageId ?? r.id ?? null;
  }
  if (empresa.canal === 'evolution') {
    const base = String(cfg.url || '').replace(/\/$/, '');
    const r = await postar(`${base}/message/sendText/${encodeURIComponent(empresa.canal_chave)}`, { apikey: cfg.apikey }, { number: para, text: texto });
    return r.key?.id ?? null;
  }
  throw new Error(`Canal desconhecido: ${empresa.canal}`);
}

/**
 * Envia uma mensagem programada (lembrete, campanha).
 * Na Meta usa o modelo aprovado `modelo` = { nome, idioma, parametros } quando houver; nos outros canais manda o texto.
 */
export async function enviarProgramada(empresa, telefone, { texto, modelo }) {
  if (empresa.canal === 'meta' && modelo?.nome) {
    const cfg = empresa.canal_config || {};
    const r = await postar(`${GRAPH()}/${empresa.canal_chave}/messages`, { authorization: `Bearer ${cfg.token}` }, {
      messaging_product: 'whatsapp', to: soDigitos(telefone), type: 'template',
      template: {
        name: modelo.nome, language: { code: modelo.idioma || 'pt_BR' },
        components: modelo.parametros?.length ? [{ type: 'body', parameters: modelo.parametros.map(t => ({ type: 'text', text: String(t) })) }] : [],
      },
    });
    return r.messages?.[0]?.id ?? null;
  }
  return enviarTexto(empresa, telefone, texto);
}

/** Pausa entre mensagens em massa. Canais não oficiais pedem mais calma para não bloquear o número. */
export const pausaEntreEnvios = empresa => (empresa.canal === 'meta' ? 300 : 9000 + Math.floor(Math.random() * 6000));
