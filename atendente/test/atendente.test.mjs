import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { localParaData, dataParaLocal, horariosLivres, rotulo, acharServico } from '../lib/tempo.js';
import { lerEntrada } from '../lib/canais.js';
import { processarEntrada } from '../lib/processar.js';
import { montarConversa, FERRAMENTAS, ferramentasDe, parametrosBase } from '../lib/agente.js';
import { rodarLembretes, rodarFila } from '../lib/rotinas.js';
import { segmentar, criarCampanha } from '../lib/recuperacao.js';
import { assinaturaMetaValida } from '../lib/http.js';
import { criarRepo, claudeFalso, texto, usar, empresaExemplo } from './memoria.js';

// Segunda-feira, 21/12/2026, 10:00 em Recife (13:00 UTC)
const AGORA = new Date('2026-12-21T13:00:00Z');
const TZ = 'America/Recife';

test('converte horário local de Recife e volta', () => {
  const d = localParaData('2026-12-21 14:30', TZ);
  assert.equal(d.toISOString(), '2026-12-21T17:30:00.000Z');
  assert.equal(dataParaLocal(d, TZ), '2026-12-21 14:30');
  assert.equal(rotulo(d, TZ), 'seg 21/12 às 14:30');
  assert.equal(localParaData('2026-02-31 10:00', TZ), null);
  assert.equal(localParaData('amanhã', TZ), null);
});

test('horários livres respeitam expediente, antecedência e ocupação', () => {
  const e = empresaExemplo();
  const corte = acharServico(e, 'corte');
  const ocupados = [{ inicio: localParaData('2026-12-21 11:00', TZ), fim: localParaData('2026-12-21 11:40', TZ) }];
  const livres = horariosLivres({ empresa: e, servico: corte, ocupados, de: AGORA, agora: AGORA, max: 4 }).map(d => dataParaLocal(d, TZ));
  // antecedência de 60 min tira 10:00 e 10:30; 11:00 está ocupado até 11:40, então 11:30 também choca
  assert.deepEqual(livres, ['2026-12-21 12:00', '2026-12-21 12:30', '2026-12-21 13:00', '2026-12-21 13:30']);
  const domingo = horariosLivres({ empresa: e, servico: corte, de: localParaData('2026-12-27 00:00', TZ), agora: AGORA, dias: 1 });
  assert.equal(domingo.length, 0);
  const comDuas = horariosLivres({ empresa: { ...e, capacidade: 2 }, servico: corte, ocupados, de: AGORA, agora: AGORA, max: 2 }).map(d => dataParaLocal(d, TZ));
  assert.deepEqual(comDuas, ['2026-12-21 11:00', '2026-12-21 11:30']);
});

test('lê mensagens dos três canais e ignora as próprias e de grupo', () => {
  const meta = lerEntrada('meta', { entry: [{ changes: [{ value: { metadata: { phone_number_id: 'PN1' }, contacts: [{ wa_id: '5581988887777', profile: { name: 'Ana' } }], messages: [{ from: '5581988887777', id: 'wamid.1', type: 'text', text: { body: 'Oi' } }] } }] }] });
  assert.deepEqual(meta, [{ canal: 'meta', chave: 'PN1', telefone: '5581988887777', nome: 'Ana', texto: 'Oi', id: 'wamid.1', tipo: 'texto' }]);
  const audio = lerEntrada('meta', { entry: [{ changes: [{ value: { metadata: { phone_number_id: 'PN1' }, messages: [{ from: '55', id: 'w2', type: 'audio' }] } }] }] });
  assert.equal(audio[0].tipo, 'audio');
  const zapi = lerEntrada('zapi', { type: 'ReceivedCallback', instanceId: 'INST1', messageId: 'z1', phone: '5581977776666', fromMe: false, isGroup: false, senderName: 'Bruno', text: { message: 'Quanto custa?' } });
  assert.equal(zapi[0].texto, 'Quanto custa?');
  assert.equal(lerEntrada('zapi', { type: 'ReceivedCallback', fromMe: true, text: { message: 'x' } }).length, 0);
  assert.equal(lerEntrada('zapi', { type: 'ReceivedCallback', isGroup: true, text: { message: 'x' } }).length, 0);
  const evo = lerEntrada('evolution', { event: 'messages.upsert', instance: 'loja', data: { key: { remoteJid: '5581966665555@s.whatsapp.net', fromMe: false, id: 'e1' }, pushName: 'Carla', message: { extendedTextMessage: { text: 'Bom dia' } } } });
  assert.equal(evo[0].telefone, '5581966665555');
  assert.equal(evo[0].texto, 'Bom dia');
  assert.equal(lerEntrada('evolution', { event: 'messages.upsert', instance: 'loja', data: { key: { remoteJid: '123@g.us', id: 'g' }, message: { conversation: 'x' } } }).length, 0);
});

test('conversa completa: consulta horário, agenda e responde no WhatsApp', async () => {
  const e = empresaExemplo();
  const repo = criarRepo([e]);
  const enviados = [];
  const enviar = async (emp, tel, t) => { enviados.push({ tel, t }); return 'out-' + enviados.length; };
  const anthropic = claudeFalso([
    usar('ver_horarios_livres', { servico: 'Corte', data_inicial: '2026-12-21' }),
    p => {
      const resultado = p.messages.at(-1).content[0].content;
      assert.match(resultado, /2026-12-21 11:00 = seg 21\/12 às 11:00/);
      return usar('criar_agendamento', { servico: 'Corte', inicio: '2026-12-21 11:00', nome_cliente: 'Diego' });
    },
    p => {
      assert.match(p.messages.at(-1).content[0].content, /Agendado: Corte, seg 21\/12 às 11:00/);
      return texto('Prontinho, Diego! Seu corte ficou para seg 21/12 às 11:00.');
    },
  ]);
  const entrada = { canal: 'zapi', chave: 'INST1', telefone: '5581955554444', nome: 'Diego', texto: 'Quero cortar hoje às 11', id: 'm1', tipo: 'texto' };
  const r = await processarEntrada(entrada, { repo, anthropic, enviar, agora: AGORA });

  assert.equal(r.respondido, 'Prontinho, Diego! Seu corte ficou para seg 21/12 às 11:00.');
  assert.deepEqual(r.eventos, ['agendou']);
  assert.equal(repo.db.agendamentos.length, 1);
  assert.equal(repo.db.agendamentos[0].inicio, '2026-12-21T14:00:00.000Z');
  assert.equal(enviados[0].tel, '5581955554444');
  assert.deepEqual(repo.db.mensagens.map(m => m.papel), ['cliente', 'bot']);

  const pedido = anthropic.pedidos[0];
  assert.equal(pedido.model, 'claude-opus-5-5');
  assert.equal(pedido.fallbacks, 'default');
  assert.equal(pedido.system[0].cache_control.type, 'ephemeral');
  assert.match(pedido.system[0].text, /Corte: R\$\s?45,00/);
  assert.match(pedido.system[1].text, /seg 21\/12 às 10:00/);
  assert.ok(!pedido.system[0].text.includes('21/12'), 'a parte em cache não pode ter a data');

  // O WhatsApp reenviou o mesmo webhook: não responde de novo
  const repetida = await processarEntrada(entrada, { repo, anthropic, enviar, agora: AGORA });
  assert.equal(repetida.ignorado, 'mensagem repetida');
});

test('não marca dois clientes no mesmo horário', async () => {
  const e = empresaExemplo();
  const repo = criarRepo([e]);
  const a = await repo.contato(e.id, '1'), b = await repo.contato(e.id, '2');
  const inicio = localParaData('2026-12-22 10:00', TZ), fim = localParaData('2026-12-22 10:40', TZ);
  assert.ok(await repo.reservar({ empresa: e, contatoId: a.id, servico: 'Corte', inicio, fim }));
  assert.equal(await repo.reservar({ empresa: e, contatoId: b.id, servico: 'Corte', inicio, fim }), null);
  const anthropic = claudeFalso([
    usar('criar_agendamento', { servico: 'Corte', inicio: '2026-12-22 10:00', nome_cliente: 'B' }),
    p => { assert.match(p.messages.at(-1).content[0].content, /acabou de ser ocupado/); return texto('Esse horário saiu agora, posso te oferecer 10:30?'); },
  ]);
  const r = await processarEntrada({ canal: 'zapi', chave: 'INST1', telefone: '2', nome: 'B', texto: 'amanhã 10h', id: 'x', tipo: 'texto' }, { repo, anthropic, enviar: async () => 'o', agora: AGORA });
  assert.match(r.respondido, /10:30/);
  assert.equal(repo.db.agendamentos.length, 1);
});

test('chamar humano avisa o dono e pausa a IA nessa conversa', async () => {
  const e = empresaExemplo();
  const repo = criarRepo([e]);
  const enviados = [];
  const enviar = async (emp, tel, t) => { enviados.push({ tel, t }); return null; };
  const anthropic = claudeFalso([usar('chamar_humano', { motivo: 'reclamação', resumo: 'Cliente insatisfeito com o corte' }), texto('Já chamei alguém da equipe.')]);
  await processarEntrada({ canal: 'zapi', chave: 'INST1', telefone: '5581', nome: 'X', texto: 'quero falar com o dono', id: 'h1', tipo: 'texto' }, { repo, anthropic, enviar, agora: AGORA });
  assert.equal(enviados[0].tel, '5581999990000');
  assert.match(enviados[0].t, /Cliente insatisfeito/);
  const r = await processarEntrada({ canal: 'zapi', chave: 'INST1', telefone: '5581', nome: 'X', texto: 'alô?', id: 'h2', tipo: 'texto' }, { repo, anthropic, enviar, agora: AGORA });
  assert.equal(r.ignorado, 'equipe atendendo esta conversa');
});

test('áudio recebe aviso educado sem chamar o Claude', async () => {
  const repo = criarRepo([empresaExemplo()]);
  const anthropic = claudeFalso([]);
  const r = await processarEntrada({ canal: 'zapi', chave: 'INST1', telefone: '9', nome: '', texto: '', id: 'a1', tipo: 'audio' }, { repo, anthropic, enviar: async () => null, agora: AGORA });
  assert.match(r.respondido, /só consigo ler mensagens de texto/);
  assert.equal(anthropic.pedidos.length, 0);
});

test('empresa não cadastrada é ignorada', async () => {
  const r = await processarEntrada({ canal: 'zapi', chave: 'OUTRA', telefone: '1', texto: 'oi', id: '1', tipo: 'texto' }, { repo: criarRepo([empresaExemplo()]), enviar: async () => null });
  assert.ok(r.ignorado);
});

test('histórico vira conversa válida para a API', () => {
  const msgs = montarConversa([
    { papel: 'bot', texto: 'Lembrete: amanhã 10h' },
    { papel: 'cliente', texto: '1' },
    { papel: 'cliente', texto: 'confirmo' },
    { papel: 'equipe', texto: 'Obrigado!' },
  ]);
  assert.deepEqual(msgs, [{ role: 'user', content: '1\nconfirmo' }, { role: 'assistant', content: '[mensagem da equipe] Obrigado!' }]);
});

test('ferramentas estritas com esquema completo', () => {
  for (const f of [...FERRAMENTAS, ...ferramentasDe({ modo: 'pedidos' })]) {
    assert.equal(f.strict, true);
    assert.equal(f.input_schema.additionalProperties, false);
    assert.deepEqual(f.input_schema.required, Object.keys(f.input_schema.properties));
  }
  assert.equal(parametrosBase('claude-haiku-5-5').fallbacks, undefined);
});

test('lembretes: 24h, 2h e pós-atendimento saem uma vez só', async () => {
  const e = empresaExemplo();
  const repo = criarRepo([e]);
  const c = await repo.contato(e.id, '5581911112222', 'Elaine Costa');
  const criado = new Date(AGORA.getTime() - 5 * 86400000).toISOString();
  const ag = (inicio, extra = {}) => repo.db.agendamentos.push({ id: 'a' + repo.db.agendamentos.length, empresa_id: e.id, contato_id: c.id, servico: 'Corte', inicio: inicio.toISOString(), fim: new Date(inicio.getTime() + 40 * 60000).toISOString(), status: 'agendado', criado_em: criado, ...extra });
  ag(new Date(AGORA.getTime() + 24 * 3600000));
  ag(new Date(AGORA.getTime() + 2 * 3600000));
  ag(new Date(AGORA.getTime() - 3 * 3600000));
  ag(new Date(AGORA.getTime() + 20 * 3600000), { criado_em: AGORA.toISOString() }); // acabou de agendar: sem lembrete de 24h
  const enviados = [];
  const deps = { repo, agora: AGORA, enviar: async (emp, tel, m) => { enviados.push(m.texto); return null; } };
  assert.equal(await rodarLembretes(deps), 3);
  assert.match(enviados[0], /Oi, Elaine!.*\*Corte\*.*Responda \*1\*/s);
  assert.match(enviados[1], /Te esperamos hoje às/);
  assert.match(enviados[2], /Obrigado por vir/);
  assert.equal(repo.db.agendamentos[2].status, 'realizado');
  assert.ok(repo.db.agendamentos[3].lembrete24_em);
  assert.equal(await rodarLembretes(deps), 0);
});

test('lembrete na API oficial usa modelo aprovado ou espera a janela de 24h', async () => {
  const e = empresaExemplo({ canal: 'meta', canal_chave: 'PN', canal_config: { modelo_lembrete: 'lembrete_horario' } });
  const repo = criarRepo([e]);
  const c = await repo.contato(e.id, '55', 'Ana');
  const criado = new Date(AGORA.getTime() - 5 * 86400000).toISOString();
  repo.db.agendamentos.push({ id: 'x', empresa_id: e.id, contato_id: c.id, servico: 'Barba', inicio: new Date(AGORA.getTime() + 24 * 3600000).toISOString(), fim: new Date(AGORA.getTime() + 25 * 3600000).toISOString(), status: 'agendado', criado_em: criado });
  repo.db.agendamentos.push({ id: 'y', empresa_id: e.id, contato_id: c.id, servico: 'Barba', inicio: new Date(AGORA.getTime() + 2 * 3600000).toISOString(), fim: new Date(AGORA.getTime() + 3 * 3600000).toISOString(), status: 'agendado', criado_em: criado });
  const enviados = [];
  await rodarLembretes({ repo, agora: AGORA, enviar: async (emp, tel, m) => { enviados.push(m); return null; } });
  assert.equal(enviados.length, 1, 'o de 2h não tem modelo e o cliente está fora da janela');
  assert.deepEqual(enviados[0].modelo, { nome: 'lembrete_horario', parametros: ['Ana', 'Barba', 'ter 22/12 às 10:00'] });
});

test('recuperação: separa a base e enfileira mensagens espaçadas', async () => {
  const e = empresaExemplo();
  const repo = criarRepo([e]);
  const dia = 86400000, t = Date.now();
  const novo = (tel, nome, extra) => repo.contato(e.id, tel, nome).then(c => { Object.assign(repo.db.contatos.find(x => x.id === c.id), extra); return c; });
  const inativo = await novo('1', 'Felipe Alves', { ultima_msg_em: new Date(t - 100 * dia).toISOString() });
  const faltou = await novo('2', 'Gabi', { ultima_msg_em: new Date(t - 20 * dia).toISOString() });
  await novo('3', 'Henrique', { ultima_msg_em: new Date(t - 5 * dia).toISOString(), interesse: 'Barba' });
  await novo('4', 'Saiu', { optout: true, interesse: 'Corte', ultima_msg_em: new Date(t - 5 * dia).toISOString() });
  const comHorario = await novo('5', 'Marcado', { ultima_msg_em: new Date(t - 90 * dia).toISOString() });
  const ag = (c, dias, status) => repo.db.agendamentos.push({ empresa_id: e.id, contato_id: c.id, servico: 'Corte', inicio: new Date(t + dias * dia).toISOString(), fim: new Date(t + dias * dia + 2400000).toISOString(), status });
  ag(inativo, -90, 'realizado'); ag(faltou, -10, 'faltou'); ag(comHorario, -80, 'realizado'); ag(comHorario, 3, 'agendado');

  const base = await repo.baseParaCampanha(e.id);
  const segs = segmentar({ ...base, agora: new Date(t) }).map(i => [i.contato.nome, i.segmento]);
  assert.deepEqual(segs, [['Felipe Alves', 'inativo'], ['Gabi', 'faltou'], ['Henrique', 'sem_agendamento']]);

  const anthropic = claudeFalso([p => {
    assert.equal(p.output_config.format.type, 'json_schema');
    const lista = JSON.parse(p.messages[0].content.split('\n').slice(1).join('\n'));
    return texto(JSON.stringify({ mensagens: lista.map(c => ({ id: c.id, texto: `Oi, ${c.nome}! Volta pra gente? 10% até sexta.` })) }));
  }]);
  const previa = await criarCampanha(e, { incentivo: '10% até sexta', enviar: false }, { repo, anthropic });
  assert.equal(previa.total, 3);
  assert.equal(repo.db.envios.length, 0);
  assert.match(previa.previa[0].texto, /Oi, Felipe!/);

  const anthropic2 = claudeFalso([() => { throw new Error('fora do ar'); }]);
  const enviada = await criarCampanha(e, { segmentos: ['faltou'], enviar: true }, { repo, anthropic: anthropic2 });
  assert.equal(enviada.total, 1);
  assert.match(repo.db.envios[0].texto, /não deu para vir/, 'sem IA, usa o texto padrão');

  await assert.rejects(criarCampanha({ ...e, canal: 'meta' }, { enviar: true }, { repo }), /modelo aprovado/);
});

test('fila de envios manda, registra e cancela quem saiu', async () => {
  const e = empresaExemplo();
  const repo = criarRepo([e]);
  const a = await repo.contato(e.id, '1', 'A'), b = await repo.contato(e.id, '2', 'B');
  repo.db.contatos.find(c => c.id === b.id).optout = true;
  await repo.enfileirar([
    { empresa_id: e.id, contato_id: a.id, campanha: 'c', texto: 'Oi A', enviar_em: new Date(Date.now() - 1000).toISOString() },
    { empresa_id: e.id, contato_id: b.id, campanha: 'c', texto: 'Oi B', enviar_em: new Date(Date.now() - 1000).toISOString() },
    { empresa_id: e.id, contato_id: a.id, campanha: 'c', texto: 'depois', enviar_em: new Date(Date.now() + 3600000).toISOString() },
  ]);
  const enviados = [];
  const n = await rodarFila({ repo, pausa: () => 0, enviar: async (emp, tel, m) => { enviados.push(m.texto); return 'w'; } });
  assert.equal(n, 1);
  assert.deepEqual(enviados, ['Oi A']);
  assert.deepEqual(repo.db.envios.map(x => x.status), ['enviado', 'cancelado', 'pendente']);
});

test('quem pede para sair não recebe mais campanha', async () => {
  const e = empresaExemplo();
  const repo = criarRepo([e]);
  const anthropic = claudeFalso([texto('Tudo certo, você não vai mais receber promoções.')]);
  await processarEntrada({ canal: 'zapi', chave: 'INST1', telefone: '77', nome: 'Z', texto: 'parar', id: 'o1', tipo: 'texto' }, { repo, anthropic, enviar: async () => null, agora: AGORA });
  assert.equal(repo.db.contatos[0].optout, true);
});

test('assinatura do webhook da Meta', () => {
  const corpo = '{"a":1}';
  const ass = 'sha256=' + createHmac('sha256', 'segredo').update(corpo).digest('hex');
  assert.equal(assinaturaMetaValida(corpo, ass, 'segredo'), true);
  assert.equal(assinaturaMetaValida(corpo, ass, 'outro'), false);
  assert.equal(assinaturaMetaValida(corpo, null, 'segredo'), false);
});

const pizzaria = () => empresaExemplo({
  nome: 'Pizzaria Teste', nicho: 'pizzaria', modo: 'pedidos',
  servicos: [{ nome: 'Pizza Calabresa', preco: 42 }, { nome: 'Pizza Portuguesa', preco: 50 }],
  horarios: Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(d => [d, [['18:00', '23:15']]])),
});
const NOITE = new Date('2026-12-21T22:30:00Z'); // seg 19:30 em Recife
const pedidoCompleto = { itens: '1x Pizza Calabresa R$ 42; 1x Pizza Portuguesa R$ 50', total: 92, nome_cliente: 'Lia', entrega: true, endereco: 'Rua B, 20, apto 101', bairro: 'Candeias', pagamento: 'dinheiro', troco_para: 'R$ 100', observacao: '' };

test('pizzaria: anota o pedido, grava e avisa o dono com troco', async () => {
  const repo = criarRepo([pizzaria()]);
  const enviados = [];
  const enviar = async (emp, tel, t) => { enviados.push({ tel, t }); return null; };
  const anthropic = claudeFalso([
    p => {
      const nomes = p.tools.map(t => t.name);
      assert.deepEqual(nomes, ['enviar_pedido', 'atualizar_ficha', 'chamar_humano']);
      assert.match(p.system[0].text, /Cardápio e preços:\n- Pizza Calabresa: R\$\s?42,00\n/);
      assert.match(p.system[0].text, /troco/);
      return usar('enviar_pedido', { ...pedidoCompleto, troco_para: '' });
    },
    p => { assert.match(p.messages.at(-1).content[0].content, /troco/); return usar('enviar_pedido', pedidoCompleto, 'tu2'); },
    p => { assert.match(p.messages.at(-1).content[0].content, /Pedido #1 enviado/); return texto('Pedido #1 anotado, Lia!'); },
  ]);
  const r = await processarEntrada({ canal: 'zapi', chave: 'INST1', telefone: '5581977776666', nome: 'Lia', texto: 'confirmo', id: 'p1', tipo: 'texto' }, { repo, anthropic, enviar, agora: NOITE });
  assert.deepEqual(r.eventos, ['pedido']);
  assert.equal(repo.db.pedidos.length, 1);
  assert.equal(repo.db.pedidos[0].bairro, 'Candeias');
  const aviso = enviados.find(x => x.tel === '5581999990000').t;
  assert.match(aviso, /Pedido #1/);
  assert.match(aviso, /Total: R\$\s?92,00/);
  assert.match(aviso, /troco para R\$ 100/);
  assert.match(repo.db.contatos[0].observacao, /Rua B, 20/);
});

test('pizzaria: fora do horário não envia o pedido', async () => {
  const repo = criarRepo([pizzaria()]);
  const anthropic = claudeFalso([
    usar('enviar_pedido', pedidoCompleto),
    p => { assert.match(p.messages.at(-1).content[0].content, /Fora do horário/); return texto('Estamos fechados agora, abrimos às 18h.'); },
  ]);
  await processarEntrada({ canal: 'zapi', chave: 'INST1', telefone: '1', nome: 'X', texto: 'quero pizza', id: 'p2', tipo: 'texto' }, { repo, anthropic, enviar: async () => null, agora: AGORA });
  assert.equal(repo.db.pedidos.length, 0);
});
