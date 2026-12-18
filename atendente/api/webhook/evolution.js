// Webhook da Evolution API v2 (evento MESSAGES_UPSERT). Configure a URL com ?segredo=SEU_WEBHOOK_SECRET.
import { waitUntil } from '@vercel/functions';
import { lerEntrada } from '../../lib/canais.js';
import { processarTodas } from '../../lib/processar.js';
import { repo } from '../../lib/repo.js';
import { segredoValido } from '../../lib/http.js';

export const config = { maxDuration: 60 };

export async function POST(request) {
  if (!segredoValido(request)) return new Response('forbidden', { status: 403 });
  const corpo = await request.json().catch(() => null);
  const lista = lerEntrada('evolution', corpo);
  if (lista.length) waitUntil(processarTodas(lista, { repo }));
  return new Response('ok');
}
