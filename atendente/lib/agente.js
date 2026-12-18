// O atendente: Claude conversa com o cliente e usa ferramentas para consultar e mexer na agenda.
import Anthropic from '@anthropic-ai/sdk';
import { horariosLivres, localParaData, dataParaLocal, rotulo, acharServico, dentroDoExpediente, expedienteTexto } from './tempo.js';

export const MODELO = () => process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';
// Modelos que aceitam o desvio automático para outro modelo quando a resposta é recusada.
const COM_FALLBACK = ['claude-opus-5-5', 'claude-opus-5', 'claude-fable-5-2', 'claude-fable-5-1', 'claude-sonnet-5-5'];
const MAX_VOLTAS = 6;

let cliente;
export const claude = () => (cliente ??= new Anthropic());

/** Parâmetros comuns a toda chamada ao Claude. */
export function parametrosBase(modelo = MODELO()) {
  const p = { model: modelo, output_config: { effort: process.env.ANTHROPIC_EFFORT || 'low' } };
  if (COM_FALLBACK.includes(modelo)) Object.assign(p, { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' });
  return p;
}

const obj = (props, desc = {}) => ({
  type: 'object', additionalProperties: false, required: Object.keys(props),
  properties: Object.fromEntries(Object.entries(props).map(([k, t]) => [k, { type: t, description: desc[k] }])),
});

export const FERRAMENTAS = [
  {
    name: 'ver_horarios_livres', strict: true,
    description: 'Lista horários livres na agenda para um serviço, a partir de uma data. Use sempre antes de oferecer ou confirmar um horário: nunca invente horário.',
    input_schema: obj({ servico: 'string', data_inicial: 'string' }, { servico: 'Nome do serviço, como está na lista de serviços', data_inicial: 'Data AAAA-MM-DD a partir da qual procurar. Use hoje se o cliente não disse o dia.' }),
  },
  {
    name: 'criar_agendamento', strict: true,
    description: 'Agenda o cliente num horário livre. Só chame depois que o cliente escolheu o horário e você sabe o nome dele.',
    input_schema: obj({ servico: 'string', inicio: 'string', nome_cliente: 'string' }, { inicio: 'Data e hora no formato AAAA-MM-DD HH:MM, no horário local da empresa', nome_cliente: 'Nome que o cliente informou' }),
  },
  {
    name: 'listar_meus_agendamentos', strict: true,
    description: 'Lista os próximos agendamentos deste cliente, com o id de cada um. Use antes de confirmar, cancelar ou remarcar.',
    input_schema: obj({}),
  },
  {
    name: 'confirmar_agendamento', strict: true,
    description: 'Marca presença confirmada, por exemplo quando o cliente responde 1 ou "confirmo" ao lembrete.',
    input_schema: obj({ agendamento_id: 'string' }),
  },
  {
    name: 'cancelar_agendamento', strict: true,
    description: 'Cancela um agendamento deste cliente e libera o horário. Antes, ofereça remarcar.',
    input_schema: obj({ agendamento_id: 'string', motivo: 'string' }),
  },
  {
    name: 'remarcar_agendamento', strict: true,
    description: 'Move um agendamento deste cliente para outro horário livre.',
    input_schema: obj({ agendamento_id: 'string', novo_inicio: 'string' }, { novo_inicio: 'AAAA-MM-DD HH:MM no horário local' }),
  },
  {
    name: 'atualizar_ficha', strict: true,
    description: 'Guarda o que você aprendeu sobre o cliente. Use texto vazio no campo que não mudou.',
    input_schema: obj({ nome: 'string', interesse: 'string', observacao: 'string' }, { interesse: 'Serviços ou produtos que o cliente quer', observacao: 'Preferências, restrições, contexto útil para a equipe' }),
  },
  {
    name: 'chamar_humano', strict: true,
    description: 'Passa a conversa para a equipe e pausa você nesta conversa. Use quando o cliente pedir uma pessoa, reclamar, ou perguntar algo que não está nas informações da empresa.',
    input_schema: obj({ motivo: 'string', resumo: 'string' }, { resumo: 'Resumo curto da conversa para a equipe não precisar perguntar de novo' }),
  },
];

const dinheiro = v => (Number(v) ? Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'gratuito');

/** Parte fixa do prompt, por empresa: fica em cache entre mensagens. */
export function promptEmpresa(e) {
  const servicos = (e.servicos || []).map(s => `- ${s.nome}: ${dinheiro(s.preco)}${s.duracao_min ? `, ${s.duracao_min} min` : ''}${s.descricao ? `. ${s.descricao}` : ''}`).join('\n');
  return `Você é o atendente virtual de ${e.nome}${e.nicho ? ` (${e.nicho})` : ''} no WhatsApp. Você conversa com clientes e potenciais clientes, tira dúvidas, passa preços e agenda horários.

Como escrever:
- Mensagens curtas, como uma pessoa simpática da recepção escreveria no WhatsApp. Português do Brasil, tom cordial e direto.
- Sem títulos, tabelas ou markdown. Pode usar *negrito* do WhatsApp com moderação e listas curtas com "•".
- Uma pergunta por vez. Termine conduzindo para o próximo passo (por exemplo, oferecer um horário).

Regras:
- Use só as informações abaixo. Nunca invente preço, serviço, horário, promoção ou política. Se não souber, diga que vai verificar com a equipe e use chamar_humano.
- Para disponibilidade, sempre consulte ver_horarios_livres. Ofereça de 2 a 4 opções. Mostre datas como "sáb 19/12 às 14:00".
- Antes de criar_agendamento, confirme serviço, dia e hora e tenha o nome do cliente.
- Para cancelar ou remarcar, use listar_meus_agendamentos para achar o id. Ao cancelar, ofereça remarcar antes.
- Se o cliente responder a um lembrete com 1 ou "confirmo", confirme com confirmar_agendamento. Com 2 ou "remarcar", ofereça novos horários.
- Guarde nome e interesses com atualizar_ficha assim que souber.
- Não dê diagnóstico nem orientação médica, jurídica ou financeira; diga que um profissional avalia no atendimento.
- Se pedirem para não receber mais mensagens, respeite e diga que não vão mais receber promoções.
- Se o cliente pedir uma pessoa, reclamar ou estiver irritado, use chamar_humano e avise que alguém da equipe vai responder.

Informações da empresa:
Nome: ${e.nome}
Endereço: ${e.endereco || 'não informado'}
Formas de pagamento: ${e.pagamento || 'não informado'}
Horário de funcionamento:
${expedienteTexto(e)}

Serviços e preços:
${servicos || 'não informado'}
${e.sobre ? `\nSobre a empresa:\n${e.sobre}\n` : ''}${e.faq ? `\nPerguntas frequentes:\n${e.faq}\n` : ''}`;
}

/** Parte que muda a cada mensagem: hora atual e ficha do cliente. */
export function promptMomento(e, contato, agora) {
  return `Agora: ${rotulo(agora, e.fuso)} (data de hoje: ${dataParaLocal(agora, e.fuso).slice(0, 10)}).
Cliente: telefone ${contato.telefone}; nome ${contato.nome || 'não informado'}${contato.interesse ? `; interesse: ${contato.interesse}` : ''}${contato.observacao ? `; observações: ${contato.observacao}` : ''}.`;
}

/** Monta o histórico no formato da API: cliente = user, bot/equipe = assistant. */
export function montarConversa(historico) {
  const msgs = [];
  for (const m of historico) {
    const role = m.papel === 'cliente' ? 'user' : 'assistant';
    const texto = m.papel === 'equipe' ? `[mensagem da equipe] ${m.texto}` : m.texto;
    const ultima = msgs.at(-1);
    if (ultima?.role === role) ultima.content += `\n${texto}`;
    else msgs.push({ role, content: texto });
  }
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  return msgs;
}

/** Executa uma ferramenta. ctx = { empresa, contato, repo, agora, notificar }. Devolve texto para o Claude. */
export async function executar(nome, entrada, ctx) {
  const { empresa: e, contato, repo, agora } = ctx;
  const tz = e.fuso || 'America/Recife';
  const meuAgendamento = async id => (await repo.agendamentosDoContato(contato.id, agora)).find(a => a.id === id);

  switch (nome) {
    case 'ver_horarios_livres': {
      const servico = acharServico(e, entrada.servico);
      if (!servico) return `Serviço não encontrado. Serviços: ${(e.servicos || []).map(s => s.nome).join(', ')}`;
      const de = localParaData(`${entrada.data_inicial} 00:00`, tz) || agora;
      const ate = new Date(Math.max(de, agora) + 8 * 86400000);
      const ocupados = await repo.ocupados(e.id, de < agora ? agora : de, ate);
      const livres = horariosLivres({ empresa: e, servico, ocupados, de, agora, dias: 7, max: 8 });
      if (!livres.length) return `Sem horários livres para ${servico.nome} nos 7 dias a partir de ${entrada.data_inicial}. Ofereça procurar em outra semana ou falar com a equipe.`;
      return `Horários livres para ${servico.nome} (${servico.duracao_min || 60} min):\n${livres.map(d => `${dataParaLocal(d, tz)} = ${rotulo(d, tz)}`).join('\n')}`;
    }
    case 'criar_agendamento':
    case 'remarcar_agendamento': {
      const remarcando = nome === 'remarcar_agendamento';
      const atual = remarcando ? await meuAgendamento(entrada.agendamento_id) : null;
      if (remarcando && !atual) return 'Agendamento não encontrado para este cliente. Use listar_meus_agendamentos.';
      const servico = acharServico(e, remarcando ? atual.servico : entrada.servico);
      if (!servico) return `Serviço não encontrado. Serviços: ${(e.servicos || []).map(s => s.nome).join(', ')}`;
      const inicio = localParaData(remarcando ? entrada.novo_inicio : entrada.inicio, tz);
      if (!inicio) return 'Data inválida. Use AAAA-MM-DD HH:MM.';
      if (inicio.getTime() < agora.getTime() + (e.antecedencia_min ?? 60) * 60000) return 'Esse horário já passou ou está muito em cima da hora. Ofereça outro.';
      if (!dentroDoExpediente(e, servico, inicio)) return 'Fora do horário de funcionamento. Consulte ver_horarios_livres.';
      const fim = new Date(inicio.getTime() + (servico.duracao_min || 60) * 60000);
      if (!remarcando && entrada.nome_cliente && !contato.nome) {
        await repo.atualizarContato(contato.id, { nome: entrada.nome_cliente });
        contato.nome = entrada.nome_cliente;
      }
      const id = await repo.reservar({ empresa: e, contatoId: contato.id, servico: servico.nome, inicio, fim, remarcar: remarcando ? atual.id : null });
      if (!id) return 'Esse horário acabou de ser ocupado. Consulte ver_horarios_livres e ofereça outro.';
      ctx.eventos?.push(remarcando ? 'remarcou' : 'agendou');
      return `${remarcando ? 'Remarcado' : 'Agendado'}: ${servico.nome}, ${rotulo(inicio, tz)}. id ${id}. O cliente vai receber lembrete 24h e 2h antes.`;
    }
    case 'listar_meus_agendamentos': {
      const lista = await repo.agendamentosDoContato(contato.id, agora);
      if (!lista.length) return 'Este cliente não tem agendamentos futuros.';
      return lista.map(a => `id ${a.id}: ${a.servico}, ${rotulo(new Date(a.inicio), tz)}, ${a.status}`).join('\n');
    }
    case 'confirmar_agendamento': {
      const a = await meuAgendamento(entrada.agendamento_id);
      if (!a) return 'Agendamento não encontrado para este cliente.';
      await repo.atualizarAgendamento(a.id, contato.id, { status: 'confirmado' });
      return `Confirmado: ${a.servico}, ${rotulo(new Date(a.inicio), tz)}.`;
    }
    case 'cancelar_agendamento': {
      const a = await meuAgendamento(entrada.agendamento_id);
      if (!a) return 'Agendamento não encontrado para este cliente.';
      await repo.atualizarAgendamento(a.id, contato.id, { status: 'cancelado' });
      ctx.eventos?.push('cancelou');
      return `Cancelado: ${a.servico}, ${rotulo(new Date(a.inicio), tz)}. O horário foi liberado.`;
    }
    case 'atualizar_ficha': {
      const campos = {};
      for (const k of ['nome', 'interesse', 'observacao']) if (entrada[k]?.trim()) campos[k] = entrada[k].trim().slice(0, 500);
      if (Object.keys(campos).length) { await repo.atualizarContato(contato.id, campos); Object.assign(contato, campos); }
      return 'Ficha atualizada.';
    }
    case 'chamar_humano': {
      const horas = Number(process.env.PAUSA_HUMANO_HORAS || 12);
      await repo.atualizarContato(contato.id, { humano_ate: new Date(agora.getTime() + horas * 3600000).toISOString() });
      ctx.eventos?.push('humano');
      await ctx.notificar?.(`Cliente pedindo atendimento: ${contato.nome || 'sem nome'} (${contato.telefone}).\nMotivo: ${entrada.motivo}\nResumo: ${entrada.resumo}\nA IA ficará pausada nessa conversa por ${horas}h.`);
      return 'A equipe foi avisada e você está pausado nesta conversa. Despeça-se dizendo que uma pessoa vai responder em breve.';
    }
    default:
      return `Ferramenta desconhecida: ${nome}`;
  }
}

/**
 * Responde à conversa. Devolve { texto, eventos }.
 * deps = { anthropic, repo, notificar, agora }
 */
export async function responder({ empresa, contato, historico, deps }) {
  const anthropic = deps.anthropic || claude();
  const agora = deps.agora || new Date();
  const ctx = { empresa, contato, repo: deps.repo, agora, notificar: deps.notificar, eventos: [] };
  const messages = montarConversa(historico);
  if (!messages.length) return { texto: '', eventos: [] };
  const system = [
    { type: 'text', text: promptEmpresa(empresa), cache_control: { type: 'ephemeral' } },
    { type: 'text', text: promptMomento(empresa, contato, agora) },
  ];

  for (let volta = 0; volta < MAX_VOLTAS; volta++) {
    const r = await anthropic.beta.messages.create({ ...parametrosBase(), max_tokens: 4096, system, tools: FERRAMENTAS, messages });
    const texto = r.content.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();

    if (r.stop_reason === 'refusal') {
      await executar('chamar_humano', { motivo: 'A IA não pôde responder a esta mensagem', resumo: 'Conversa passada para a equipe automaticamente.' }, ctx);
      return { texto: 'Vou pedir para alguém da nossa equipe te responder por aqui, tudo bem?', eventos: ctx.eventos };
    }
    if (r.stop_reason !== 'tool_use') return { texto, eventos: ctx.eventos };

    messages.push({ role: 'assistant', content: r.content });
    const resultados = [];
    for (const b of r.content) {
      if (b.type !== 'tool_use') continue;
      let conteudo, erro = false;
      try { conteudo = await executar(b.name, b.input || {}, ctx); }
      catch (err) { conteudo = `Erro ao executar: ${err.message}`; erro = true; console.error('ferramenta', b.name, err); }
      resultados.push({ type: 'tool_result', tool_use_id: b.id, content: conteudo, is_error: erro });
    }
    messages.push({ role: 'user', content: resultados });
  }
  return { texto: 'Só um instante, vou verificar com a equipe e já te respondo.', eventos: ctx.eventos };
}
