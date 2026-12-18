-- Roda /api/cron/tick a cada 5 minutos pelo próprio Supabase (funciona no plano gratuito da Vercel).
-- Troque SEU_APP e SEU_CRON_SECRET antes de rodar no SQL Editor.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule(jobid) from cron.job where jobname = 'atendente-rodada';
select cron.schedule('atendente-rodada', '*/5 * * * *', $$
  select net.http_get(
    url := 'https://SEU_APP.vercel.app/api/cron/tick?segredo=SEU_CRON_SECRET',
    timeout_milliseconds := 60000
  );
$$);
