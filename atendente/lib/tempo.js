// Datas no fuso da empresa e cálculo de horários livres.
// A Vercel roda em UTC; tudo que o cliente vê é convertido para o fuso da empresa (ex.: America/Recife).

const pad = n => String(n).padStart(2, '0');
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const formatadores = new Map();

function formatador(tz) {
  if (!formatadores.has(tz)) {
    formatadores.set(tz, new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }));
  }
  return formatadores.get(tz);
}

/** Partes da data no fuso: { y, m, d, h, mi } */
export function partes(date, tz) {
  const p = Object.fromEntries(formatador(tz).formatToParts(date).map(x => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute };
}

function deslocamento(ms, tz) {
  const p = partes(new Date(ms), tz);
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi) - Math.floor(ms / 60000) * 60000;
}

/** "2026-12-19 14:30" no fuso tz -> Date (UTC). Retorna null se o texto for inválido. */
export function localParaData(texto, tz) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/.exec(String(texto).trim());
  if (!m) return null;
  const [, y, mo, d, h, mi] = m.map(Number);
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return null;
  const chute = Date.UTC(y, mo - 1, d, h, mi);
  let ms = chute - deslocamento(chute, tz);
  ms = chute - deslocamento(ms, tz);
  const volta = partes(new Date(ms), tz);
  if (volta.d !== d || volta.h !== h || volta.mi !== mi) return null; // ex.: 31/02 ou hora inexistente
  return new Date(ms);
}

/** Date -> "2026-12-19 14:30" no fuso */
export function dataParaLocal(date, tz) {
  const p = partes(date, tz);
  return `${p.y}-${pad(p.m)}-${pad(p.d)} ${pad(p.h)}:${pad(p.mi)}`;
}

/** Date -> "sáb 19/12 às 14:30" */
export function rotulo(date, tz) {
  const p = partes(date, tz);
  const dow = new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();
  return `${DIAS[dow]} ${pad(p.d)}/${pad(p.m)} às ${pad(p.h)}:${pad(p.mi)}`;
}

export const normalizar = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

/** Acha o serviço pelo nome (aceita nome parcial, sem acento). */
export function acharServico(empresa, nome) {
  const alvo = normalizar(nome);
  if (!alvo) return null;
  const lista = empresa.servicos || [];
  return lista.find(s => normalizar(s.nome) === alvo)
    || lista.find(s => normalizar(s.nome).includes(alvo) || alvo.includes(normalizar(s.nome)))
    || null;
}

const minutos = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

/**
 * Horários livres a partir de `de` (Date), varrendo `dias` dias no fuso da empresa.
 * empresa.horarios: { "1": [["09:00","12:00"],["13:00","19:00"]], ... } com 0 = domingo.
 * ocupados: [{ inicio: Date|string, fim: Date|string }] com status ativo.
 */
export function horariosLivres({ empresa, servico, ocupados = [], de, agora = new Date(), dias = 7, max = 8 }) {
  const tz = empresa.fuso || 'America/Recife';
  const passo = empresa.intervalo_min || 30;
  const capacidade = empresa.capacidade || 1;
  const duracao = servico.duracao_min || 60;
  const limite = agora.getTime() + (empresa.antecedencia_min ?? 60) * 60000;
  const ocup = ocupados.map(o => [new Date(o.inicio).getTime(), new Date(o.fim).getTime()]);
  const base = partes(de < agora ? agora : de, tz);
  const livres = [];
  for (let i = 0; i < dias && livres.length < max; i++) {
    const dia = new Date(Date.UTC(base.y, base.m - 1, base.d + i));
    const janelas = empresa.horarios?.[String(dia.getUTCDay())] || [];
    const ymd = `${dia.getUTCFullYear()}-${pad(dia.getUTCMonth() + 1)}-${pad(dia.getUTCDate())}`;
    for (const [abre, fecha] of janelas) {
      for (let t = minutos(abre); t + duracao <= minutos(fecha) && livres.length < max; t += passo) {
        const inicio = localParaData(`${ymd} ${pad(Math.floor(t / 60))}:${pad(t % 60)}`, tz);
        if (!inicio || inicio.getTime() < limite) continue;
        const fim = inicio.getTime() + duracao * 60000;
        const choques = ocup.filter(([a, b]) => a < fim && b > inicio.getTime()).length;
        if (choques < capacidade) livres.push(inicio);
      }
    }
  }
  return livres;
}

/** O horário pedido cai dentro do expediente? */
export function dentroDoExpediente(empresa, servico, inicio) {
  const tz = empresa.fuso || 'America/Recife';
  const p = partes(inicio, tz);
  const dow = new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();
  const t = p.h * 60 + p.mi, dur = servico.duracao_min || 60;
  return (empresa.horarios?.[String(dow)] || []).some(([a, f]) => t >= minutos(a) && t + dur <= minutos(f));
}

/** Texto legível do expediente, para o prompt. */
export function expedienteTexto(empresa) {
  const nomes = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  return [1, 2, 3, 4, 5, 6, 0].map(d => {
    const j = empresa.horarios?.[String(d)] || [];
    return `${nomes[d]}: ${j.length ? j.map(([a, f]) => `${a} às ${f}`).join(' e ') : 'fechado'}`;
  }).join('\n');
}
