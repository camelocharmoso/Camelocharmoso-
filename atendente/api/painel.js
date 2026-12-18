// API do dono do negócio. Autenticação: Authorization: Bearer <painel_token da empresa>.
// GET  /api/painel?acao=agenda&dias=7            -> agendamentos dos próximos dias
// POST /api/painel {acao:"status", id, status}    -> marca realizado, faltou, cancelado, confirmado
// POST /api/painel {acao:"retomar", telefone}     -> devolve a conversa para a IA
// POST /api/painel {acao:"campanha", segmentos, incentivo, limite, enviar} -> prévia ou envio da recuperação
import { repo } from '../lib/repo.js';
import { criarCampanha } from '../lib/recuperacao.js';
import { json, tokenPainel } from '../lib/http.js';

export const config = { maxDuration: 60 };

const STATUS = ['agendado', 'confirmado', 'cancelado', 'faltou', 'realizado'];

async function autenticar(request) {
  return repo.empresaPorToken(tokenPainel(request));
}

export async function GET(request) {
  const e = await autenticar(request);
  if (!e) return json({ erro: 'token inválido' }, 401);
  const p = new URL(request.url).searchParams;
  if (p.get('acao') !== 'agenda') return json({ erro: 'ação desconhecida' }, 400);
  const dias = Math.min(Number(p.get('dias')) || 7, 60);
  const de = new Date(Date.now() - 86400000), ate = new Date(Date.now() + dias * 86400000);
  return json({ empresa: e.nome, agendamentos: await repo.agendamentosDaEmpresa(e.id, de, ate) });
}

export async function POST(request) {
  const e = await autenticar(request);
  if (!e) return json({ erro: 'token inválido' }, 401);
  const corpo = await request.json().catch(() => ({}));
  try {
    if (corpo.acao === 'status') {
      if (!STATUS.includes(corpo.status)) return json({ erro: `status deve ser um de: ${STATUS.join(', ')}` }, 400);
      const a = await repo.marcarStatus(e.id, corpo.id, corpo.status);
      return a ? json({ ok: true, agendamento: a }) : json({ erro: 'agendamento não encontrado' }, 404);
    }
    if (corpo.acao === 'retomar') {
      const c = await repo.contato(e.id, String(corpo.telefone || '').replace(/\D/g, ''));
      await repo.atualizarContato(c.id, { humano_ate: null });
      return json({ ok: true });
    }
    if (corpo.acao === 'campanha') {
      return json(await criarCampanha(e, corpo, { repo }));
    }
    return json({ erro: 'ação desconhecida' }, 400);
  } catch (err) {
    console.error('painel', err);
    return json({ erro: err.message }, 400);
  }
}
