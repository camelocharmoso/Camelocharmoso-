// Banco em memória com a mesma interface de lib/repo.js, para testes.
import { randomUUID } from 'node:crypto';

const ATIVOS = ['agendado', 'confirmado'];

export function criarRepo(empresas = []) {
  const db = { empresas: [...empresas], contatos: [], mensagens: [], agendamentos: [], envios: [], pedidos: [] };
  const comRelacoes = a => ({ ...a, contatos: db.contatos.find(c => c.id === a.contato_id), empresas: db.empresas.find(e => e.id === a.empresa_id) });
  let seq = 1;
  return {
    db,
    async empresaPorCanal(canal, chave) { return db.empresas.find(e => e.canal === canal && e.canal_chave === String(chave) && e.ativo !== false) || null; },
    async empresaPorToken(t) { return db.empresas.find(e => e.painel_token === t) || null; },
    async empresaPorId(id) { return db.empresas.find(e => e.id === id) || null; },
    async contato(empresaId, telefone, nome) {
      let c = db.contatos.find(x => x.empresa_id === empresaId && x.telefone === telefone);
      if (!c) { c = { id: randomUUID(), empresa_id: empresaId, telefone, nome: nome || null, optout: false, humano_ate: null, criado_em: new Date().toISOString() }; db.contatos.push(c); }
      return { ...c };
    },
    async contatoPorId(id) { const c = db.contatos.find(x => x.id === id); return c ? { ...c } : null; },
    async registrarPedido(p) { const id = db.pedidos.length + 1; db.pedidos.push({ ...p, id, status: 'novo' }); return id; },
    async atualizarContato(id, campos) { Object.assign(db.contatos.find(c => c.id === id), campos); },
    async registrarMensagem(m) {
      if (m.wa_id && db.mensagens.some(x => x.empresa_id === m.empresa_id && x.wa_id === m.wa_id)) return false;
      db.mensagens.push({ ...m, id: seq++, criado_em: new Date(Date.now() + seq).toISOString() });
      return true;
    },
    async historico(contatoId, limite = 30) { return db.mensagens.filter(m => m.contato_id === contatoId).slice(-limite); },
    async ocupados(empresaId, de, ate) {
      return db.agendamentos.filter(a => a.empresa_id === empresaId && ATIVOS.includes(a.status) && new Date(a.inicio) < ate && new Date(a.fim) > de);
    },
    async agendamentosDoContato(contatoId, desde = new Date()) {
      return db.agendamentos.filter(a => a.contato_id === contatoId && ATIVOS.includes(a.status) && new Date(a.inicio) >= desde).sort((a, b) => new Date(a.inicio) - new Date(b.inicio));
    },
    async reservar({ empresa, contatoId, servico, inicio, fim, remarcar = null }) {
      const n = db.agendamentos.filter(a => a.empresa_id === empresa.id && ATIVOS.includes(a.status) && new Date(a.inicio) < fim && new Date(a.fim) > inicio && a.id !== remarcar).length;
      if (n >= (empresa.capacidade || 1)) return null;
      if (remarcar) {
        const a = db.agendamentos.find(x => x.id === remarcar && x.contato_id === contatoId);
        if (!a) return null;
        Object.assign(a, { inicio: inicio.toISOString(), fim: fim.toISOString(), status: 'agendado', lembrete24_em: null, lembrete2_em: null });
        return a.id;
      }
      const a = { id: randomUUID(), empresa_id: empresa.id, contato_id: contatoId, servico, inicio: inicio.toISOString(), fim: fim.toISOString(), status: 'agendado', lembrete24_em: null, lembrete2_em: null, pos_em: null, criado_em: new Date().toISOString() };
      db.agendamentos.push(a);
      return a.id;
    },
    async atualizarAgendamento(id, contatoId, campos) {
      const a = db.agendamentos.find(x => x.id === id && x.contato_id === contatoId);
      if (!a) return null;
      Object.assign(a, campos);
      return a;
    },
    async agendamentosDaEmpresa(empresaId) { return db.agendamentos.filter(a => a.empresa_id === empresaId); },
    async marcarStatus(empresaId, id, status) { const a = db.agendamentos.find(x => x.id === id && x.empresa_id === empresaId); if (a) a.status = status; return a || null; },
    async paraLembrar(campo, de, ate) {
      return db.agendamentos.filter(a => ATIVOS.includes(a.status) && !a[campo] && new Date(a.inicio) >= de && new Date(a.inicio) < ate).map(comRelacoes);
    },
    async paraPosAtendimento(ate) {
      return db.agendamentos.filter(a => ATIVOS.includes(a.status) && !a.pos_em && new Date(a.fim) < ate).map(comRelacoes);
    },
    async marcarAgendamento(id, campos) { Object.assign(db.agendamentos.find(a => a.id === id), campos); },
    async baseParaCampanha(empresaId) {
      return { contatos: db.contatos.filter(c => c.empresa_id === empresaId), agendamentos: db.agendamentos.filter(a => a.empresa_id === empresaId) };
    },
    async enfileirar(envios) { for (const e of envios) db.envios.push({ ...e, id: seq++, status: 'pendente' }); },
    async pegarEnvios(limite) {
      const lote = db.envios.filter(e => e.status === 'pendente' && new Date(e.enviar_em) <= new Date()).slice(0, limite);
      for (const e of lote) e.status = 'enviando';
      return lote.map(e => ({ ...e }));
    },
    async concluirEnvio(id, campos) { Object.assign(db.envios.find(e => e.id === id), campos); },
  };
}

/** Claude de mentira: devolve as respostas na ordem e guarda as requisições. */
export function claudeFalso(respostas) {
  const pedidos = [];
  return {
    pedidos,
    beta: { messages: { async create(p) { pedidos.push(structuredClone(p)); const r = respostas.shift(); if (!r) throw new Error('sem resposta programada'); return typeof r === 'function' ? r(p) : r; } } },
  };
}

export const texto = t => ({ stop_reason: 'end_turn', content: [{ type: 'text', text: t }] });
export const usar = (nome, input, id = 'tu_' + nome) => ({ stop_reason: 'tool_use', content: [{ type: 'tool_use', id, name: nome, input }] });

export function empresaExemplo(extra = {}) {
  return {
    id: 'emp-1', nome: 'Barbearia Teste', nicho: 'barbearia', fuso: 'America/Recife', endereco: 'Rua A, 10', pagamento: 'Pix e cartão',
    servicos: [{ nome: 'Corte', preco: 45, duracao_min: 40 }, { nome: 'Barba', preco: 35, duracao_min: 30 }],
    horarios: { 1: [['09:00', '18:00']], 2: [['09:00', '18:00']], 3: [['09:00', '18:00']], 4: [['09:00', '18:00']], 5: [['09:00', '18:00']], 6: [['08:00', '12:00']] },
    intervalo_min: 30, capacidade: 1, antecedencia_min: 60, canal: 'zapi', canal_chave: 'INST1', canal_config: {}, telefone_dono: '5581999990000',
    painel_token: 'tok', ativo: true, ...extra,
  };
}
