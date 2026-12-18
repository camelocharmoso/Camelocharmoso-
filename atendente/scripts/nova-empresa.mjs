// Cadastra (ou atualiza) um cliente seu a partir de um JSON.
// Uso: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/nova-empresa.mjs scripts/exemplo-empresa.json
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const arquivo = process.argv[2];
if (!arquivo) { console.error('Uso: node scripts/nova-empresa.mjs caminho/empresa.json'); process.exit(1); }
const e = JSON.parse(readFileSync(arquivo, 'utf8'));

const erros = [];
if (!e.nome) erros.push('nome');
if (!['meta', 'zapi', 'evolution'].includes(e.canal)) erros.push('canal (meta, zapi ou evolution)');
if (!e.canal_chave) erros.push('canal_chave');
if (!Array.isArray(e.servicos) || !e.servicos.every(s => s.nome && Number.isFinite(+s.preco))) erros.push('servicos [{nome, preco, duracao_min}]');
for (const [dia, janelas] of Object.entries(e.horarios || {})) {
  if (!/^[0-6]$/.test(dia) || !janelas.every(j => /^\d\d:\d\d$/.test(j[0]) && /^\d\d:\d\d$/.test(j[1]) && j[0] < j[1])) erros.push(`horarios.${dia}`);
}
const cfg = e.canal_config || {};
if (e.canal === 'meta' && !cfg.token) erros.push('canal_config.token (token de acesso da Meta)');
if (e.canal === 'zapi' && (!cfg.token || !cfg.client_token)) erros.push('canal_config.token e canal_config.client_token');
if (e.canal === 'evolution' && (!cfg.url || !cfg.apikey)) erros.push('canal_config.url e canal_config.apikey');
if (erros.length) { console.error('Faltando ou inválido:', erros.join(', ')); process.exit(1); }

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const { data, error } = await sb.from('empresas').upsert(e, { onConflict: 'canal,canal_chave' }).select('id,nome,canal,painel_token').single();
if (error) { console.error(error.message); process.exit(1); }
console.log(`Pronto: ${data.nome} (${data.canal})`);
console.log(`id: ${data.id}`);
console.log(`token do painel: ${data.painel_token}`);
