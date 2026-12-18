// Webhook da WhatsApp Cloud API (Meta).
// GET: verificação feita uma vez, ao cadastrar a URL no painel da Meta.
// POST: mensagens recebidas. Responde 200 na hora e processa em segundo plano (a Meta reenvia se demorar).
import { waitUntil } from '@vercel/functions';
import { lerEntrada } from '../../lib/canais.js';
import { processarTodas } from '../../lib/processar.js';
import { repo } from '../../lib/repo.js';
import { assinaturaMetaValida, iguais } from '../../lib/http.js';

export const config = { maxDuration: 60 };

export function GET(request) {
  const p = new URL(request.url).searchParams;
  if (p.get('hub.mode') === 'subscribe' && iguais(p.get('hub.verify_token'), process.env.META_VERIFY_TOKEN)) {
    return new Response(p.get('hub.challenge') ?? '', { status: 200 });
  }
  return new Response('forbidden', { status: 403 });
}

export async function POST(request) {
  const bruto = await request.text();
  if (!assinaturaMetaValida(bruto, request.headers.get('x-hub-signature-256'), process.env.META_APP_SECRET)) {
    return new Response('assinatura inválida', { status: 401 });
  }
  let corpo;
  try { corpo = JSON.parse(bruto); } catch { return new Response('ok'); }
  const lista = lerEntrada('meta', corpo);
  if (lista.length) waitUntil(processarTodas(lista, { repo }));
  return new Response('ok');
}
