/*
  BSW | fashion soccer — interações do site.
  Para trocar números, YouTube ou textos das mensagens, edite só o CONFIG abaixo.
  Números no formato internacional, só dígitos: 55 + DDD + número (ex.: '5581999998888').
  Enquanto um número estiver vazio, o botão abre o Direct do Instagram @loja_bsw.
*/
(() => {
  'use strict';

  const CONFIG = {
    whatsCompra: '',   // WhatsApp de vendas (quem quer comprar)
    whatsRevenda: '',  // WhatsApp da revenda / atacado
    youtube: '',       // link do canal, ex.: 'https://www.youtube.com/@...'
    instagram: 'https://www.instagram.com/loja_bsw/',
    directInstagram: 'https://ig.me/m/loja_bsw',
    linktree: 'https://linktr.ee/loja_bsw',
    assinatura: '(Vim pelo site)',
  };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function linkZap(tipo, texto) {
    const numero = tipo === 'revenda' ? CONFIG.whatsRevenda : CONFIG.whatsCompra;
    if (!numero) return CONFIG.directInstagram;
    return `https://wa.me/${numero}?text=${encodeURIComponent(`${texto}\n${CONFIG.assinatura}`)}`;
  }

  function rastrear(evento, dados) {
    (window.dataLayer = window.dataLayer || []).push({ event: evento, ...dados });
  }

  // Botões de WhatsApp com mensagem fixa
  $$('[data-zap][data-msg]').forEach((a) => {
    a.href = linkZap(a.dataset.zap, a.dataset.msg);
    a.target = '_blank';
    a.rel = 'noopener';
    a.addEventListener('click', () => rastrear('whatsapp_clique', { tipo: a.dataset.zap, origem: a.textContent.trim() }));
  });

  // YouTube (cai no Linktree enquanto o canal não estiver configurado)
  $$('[data-youtube]').forEach((a) => {
    a.href = CONFIG.youtube || CONFIG.linktree;
    a.addEventListener('click', () => rastrear('youtube_clique', {}));
  });

  // Produtos: escolha de tamanho vai junto na mensagem
  $$('.produto').forEach((card) => {
    const peca = card.dataset.peca;
    const botao = $('[data-peca-link]', card);
    const tamanhos = $$('.tamanhos button', card);
    let tamanho = '';
    const atualizar = () => {
      const t = tamanho ? ` no tamanho ${tamanho}` : '';
      botao.href = linkZap('compra', `Olá, BSW! Quero a peça "${peca}"${t}. Tem disponível?`);
      botao.textContent = tamanho ? `Pedir ${tamanho} no WhatsApp` : 'Pedir no WhatsApp';
    };
    tamanhos.forEach((b) => {
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        tamanho = tamanho === b.textContent ? '' : b.textContent;
        tamanhos.forEach((x) => x.setAttribute('aria-pressed', String(x.textContent === tamanho)));
        atualizar();
      });
    });
    botao.target = '_blank';
    botao.rel = 'noopener';
    botao.addEventListener('click', () => rastrear('whatsapp_clique', { tipo: 'compra', peca, tamanho }));
    atualizar();
  });

  // Ficha de revenda com prévia da mensagem
  const ficha = $('#ficha-revenda');
  const previa = $('#previa-texto');
  const erro = $('#ficha-erro');
  function mensagemRevenda() {
    const d = new FormData(ficha);
    const nome = (d.get('nome') || '').trim();
    const cidade = (d.get('cidade') || '').trim();
    return {
      nome, cidade,
      texto: `Olá, BSW! Meu nome é ${nome || '___'}, sou de ${cidade || '___'} e quero ser revendedor. Hoje ${d.get('tipo')} e penso em começar com ${d.get('qtd')}. Como funciona o atacado?`,
    };
  }
  const mostrarPrevia = () => { previa.textContent = `${mensagemRevenda().texto}\n${CONFIG.assinatura}`; };
  ficha.addEventListener('input', mostrarPrevia);
  ficha.addEventListener('change', mostrarPrevia);
  ficha.addEventListener('submit', (e) => {
    e.preventDefault();
    const m = mensagemRevenda();
    if (!m.nome || !m.cidade) {
      erro.hidden = false;
      (m.nome ? ficha.cidade : ficha.nome).focus();
      return;
    }
    erro.hidden = true;
    rastrear('whatsapp_clique', { tipo: 'revenda', origem: 'ficha' });
    window.open(linkZap('revenda', m.texto), '_blank', 'noopener');
  });
  mostrarPrevia();

  // Topo ganha fundo ao rolar; barra fixa aparece depois do hero no celular
  const topo = $('#topo');
  const barra = $('.barra-fixa');
  const hero = $('.hero');
  const final = $('.final');
  let finalVisivel = false;
  new IntersectionObserver(([e]) => { finalVisivel = e.isIntersecting; aoRolar(); }).observe(final);
  function aoRolar() {
    const y = scrollY;
    topo.classList.toggle('rolou', y > 20);
    barra.classList.toggle('mostra', y > hero.offsetHeight * 0.7 && !finalVisivel);
  }
  addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  // Elementos surgindo ao rolar
  const alvos = $$('.cabeca, .historia-grade, .simbolo, .produto, .detalhe, .modalidades li, .quadra, .quem-grade > *, .revenda-grade > *, .overtime > *, .cartao');
  if (!reduz && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((itens) => {
      itens.forEach((it) => {
        if (it.isIntersecting) { it.target.classList.add('visivel'); io.unobserve(it.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    alvos.forEach((el, i) => {
      el.classList.add('revela');
      el.style.transitionDelay = `${(i % 3) * 80}ms`;
      io.observe(el);
    });
  }

  // Números do hero contando
  if (!reduz) {
    $$('[data-conta]').forEach((el) => {
      const alvo = Number(el.dataset.conta);
      const milhar = el.hasAttribute('data-milhar');
      const inicio = alvo === 1999 ? 1970 : 0;
      const dur = 1400;
      const t0 = performance.now() + 300;
      const passo = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / dur));
        const v = Math.round(inicio + (alvo - inicio) * (1 - Math.pow(1 - p, 3)));
        el.textContent = milhar ? v.toLocaleString('pt-BR') : String(v);
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
  }

  $('#ano').textContent = new Date().getFullYear();
})();
