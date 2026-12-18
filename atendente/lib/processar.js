// Caminho de cada mensagem que chega: acha a empresa, grava, decide se a IA responde, responde e grava a resposta.
import { responder } from './agente.js';
import { enviarTexto } from './canais.js';

const SAIR = /^\s*(sair|parar|pare|stop|cancelar inscri[cç][aã]o|n[aã]o quero (mais )?receber)\b/i;

/** deps = { repo, anthropic?, enviar?, agora? } — permite testar sem rede. */
export async function processarEntrada(m, deps) {
  const { repo } = deps;
  const enviar = deps.enviar || enviarTexto;
  const agora = deps.agora || new Date();

  const empresa = await repo.empresaPorCanal(m.canal, m.chave);
  if (!empresa) return { ignorado: 'empresa não cadastrada para este número' };

  const contato = await repo.contato(empresa.id, m.telefone, m.nome);
  const texto = m.tipo === 'texto' ? m.texto.trim() : `[cliente enviou ${m.tipo === 'audio' ? 'um áudio' : 'uma mídia'}]`;
  const nova = await repo.registrarMensagem({ empresa_id: empresa.id, contato_id: contato.id, papel: 'cliente', texto, wa_id: m.id });
  if (!nova) return { ignorado: 'mensagem repetida' };
  const campos = { ultima_msg_em: agora.toISOString() };
  if (!contato.nome && m.nome) campos.nome = m.nome;
  if (SAIR.test(texto)) campos.optout = true;
  await repo.atualizarContato(contato.id, campos);
  Object.assign(contato, campos);

  if (contato.humano_ate && new Date(contato.humano_ate) > agora) return { ignorado: 'equipe atendendo esta conversa' };

  let resposta;
  if (m.tipo !== 'texto') {
    resposta = { texto: 'Por enquanto eu só consigo ler mensagens de texto. Pode me escrever o que precisa?', eventos: [] };
  } else {
    const historico = await repo.historico(contato.id, Number(process.env.HISTORICO_MENSAGENS || 30));
    const notificar = empresa.telefone_dono ? t => enviar(empresa, empresa.telefone_dono, t).catch(e => console.error('aviso ao dono', e.message)) : null;
    resposta = await responder({ empresa, contato, historico, deps: { anthropic: deps.anthropic, repo, notificar, agora } });
  }
  if (!resposta.texto) return { ignorado: 'sem resposta' };

  const waId = await enviar(empresa, contato.telefone, resposta.texto);
  await repo.registrarMensagem({ empresa_id: empresa.id, contato_id: contato.id, papel: 'bot', texto: resposta.texto, wa_id: waId });
  return { respondido: resposta.texto, eventos: resposta.eventos };
}

/** Processa uma lista de mensagens sem deixar uma falha derrubar as outras. */
export async function processarTodas(lista, deps) {
  for (const m of lista) {
    try { await processarEntrada(m, deps); }
    catch (err) { console.error('processar', m.canal, m.id, err); }
  }
}
