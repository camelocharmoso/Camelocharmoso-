// Rodada periódica: lembretes de agendamento, pós-atendimento e fila das campanhas.
// Chame a cada 1 a 5 minutos (cron da Vercel no plano Pro, ou um agendador externo com ?segredo=CRON_SECRET).
import { repo } from '../../lib/repo.js';
import { enviarProgramada } from '../../lib/canais.js';
import { rodarLembretes, rodarFila } from '../../lib/rotinas.js';
import { cronAutorizado, json } from '../../lib/http.js';

export const config = { maxDuration: 60 };

export async function GET(request) {
  if (!cronAutorizado(request)) return new Response('forbidden', { status: 403 });
  const deps = { repo, enviar: enviarProgramada };
  const lembretes = await rodarLembretes(deps);
  const campanhas = await rodarFila(deps, 40000);
  return json({ lembretes, campanhas });
}
