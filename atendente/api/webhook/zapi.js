// Webhook "Ao receber" da Z-API. Configure a URL com ?segredo=SEU_WEBHOOK_SECRET.
import { waitUntil } from '@vercel/functions';
import { lerEntrada } from '../../lib/canais.js';
import { processarTodas } from '../../lib/processar.js';
import { repo } from '../../lib/repo.js';
import { segredoValido } from '../../lib/http.js';

export const config = { maxDuration: 60 };

export async function POST(request) {
  if (!segredoValido(request)) return new Response('forbidden', { status: 403 });
  const corpo = await request.json().catch(() => null);
  const lista = lerEntrada('zapi', corpo);
  if (lista.length) waitUntil(processarTodas(lista, { repo }));
  // Formato desconhecido (ex.: painel novo da Z-API): registra para ajustar a leitura.
  else if (corpo?.type !== 'ReceivedCallback') console.log('zapi formato desconhecido', JSON.stringify(corpo)?.slice(0, 3000));
  else console.log('zapi ignorado', corpo.type, 'instancia', corpo.instanceId, 'fromMe', corpo.fromMe, 'grupo', corpo.isGroup);
  return new Response('ok');
}
