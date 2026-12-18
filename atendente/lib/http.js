import { createHmac, timingSafeEqual } from 'node:crypto';

export const json = (dados, status = 200) => Response.json(dados, { status });

export function iguais(a, b) {
  const x = Buffer.from(String(a ?? '')), y = Buffer.from(String(b ?? ''));
  return x.length === y.length && x.length > 0 && timingSafeEqual(x, y);
}

/** Confere a assinatura X-Hub-Signature-256 que a Meta manda em cada webhook. */
export function assinaturaMetaValida(corpoBruto, cabecalho, segredo) {
  if (!segredo || !cabecalho?.startsWith('sha256=')) return false;
  const esperado = 'sha256=' + createHmac('sha256', segredo).update(corpoBruto).digest('hex');
  return iguais(esperado, cabecalho);
}

/** Webhooks de Z-API e Evolution não assinam: a URL leva ?segredo=WEBHOOK_SECRET. */
export function segredoValido(request) {
  return iguais(new URL(request.url).searchParams.get('segredo'), process.env.WEBHOOK_SECRET);
}

/** Cron da Vercel manda Authorization: Bearer CRON_SECRET. Outros agendadores podem usar ?segredo=. */
export function cronAutorizado(request) {
  const s = process.env.CRON_SECRET;
  return iguais(request.headers.get('authorization'), `Bearer ${s}`) || iguais(new URL(request.url).searchParams.get('segredo'), s);
}

export function tokenPainel(request) {
  const h = request.headers.get('authorization') || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
}
