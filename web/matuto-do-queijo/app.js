/* Matuto do Queijo · app.js
   Sem dependências. Animações só com transform/opacity + canvas para as brasas. */
(function () {
  'use strict';

  /* =========================================================
     CONFIG: tudo que o dono pode precisar mudar fica aqui
     ========================================================= */
  var CONFIG = {
    // Número do WhatsApp só com números: 55 + DDD + número. Ex.: '5581999998888'.
    // Enquanto estiver vazio, o botão abre o WhatsApp com a mensagem pronta e a pessoa escolhe o contato.
    whatsapp: '',
    assinatura: '(Vim pelo site)',
    instagram: 'https://www.instagram.com/matutodoqueij0/',
    endereco: 'Av. Criciúma, 776, Barra de Jangada, Jaboatão dos Guararapes - PE',
    fuso: 'America/Recife',
    // 0 = domingo ... 6 = sábado. [abre, fecha] em horas (19.5 = 19h30). null = fechado.
    horarios: { 0: [7, 12], 1: null, 2: [8, 19], 3: [8, 19], 4: [8, 19], 5: [8, 19], 6: [8, 19] },
    produtos: [
      { id: 'coalho', nome: 'Queijo coalho', cat: 'queijos', tag: 'Queijo de assar', foto: 'assets/p-coalho.webp', desc: 'Firme, vai pra brasa e não desmancha.' },
      { id: 'manteiga', nome: 'Queijo manteiga', cat: 'queijos', tag: 'Queijos', foto: 'assets/p-manteiga.webp', desc: 'Macio, derrete no cuscuz e na tapioca.' },
      { id: 'furadinho', nome: 'Queijo furadinho', cat: 'queijos', tag: 'Queijos', foto: 'assets/p-furadinho.webp', desc: 'Cheio de olhinho, sabor marcante. Bom de fatiar.' },
      { id: 'carne', nome: 'Carne de sol', cat: 'carnes', tag: 'Carnes', foto: 'assets/p-carne.webp', desc: 'Salgada no ponto, do jeito do interior.' },
      { id: 'linguica', nome: 'Linguiça artesanal', cat: 'carnes', tag: 'Carnes', foto: 'assets/p-linguica.webp', desc: 'Pra brasa ou pra frigideira.' },
      { id: 'pote', nome: 'Manteiga de pote', cat: 'roca', tag: 'Da roça', foto: 'assets/p-pote.webp', desc: 'Pote de 200 g. No pão, no cuscuz, na macaxeira.' },
      { id: 'bolo', nome: 'Bolo caseiro', cat: 'roca', tag: 'Da roça', foto: 'assets/p-bolo.webp', desc: 'Pergunte os sabores do dia.' },
      { id: 'castanha', nome: 'Castanha e amendoim', cat: 'roca', tag: 'Da roça', foto: 'assets/p-castanha.webp', desc: 'Castanha de caju e amendoim no pote.' }
    ],
    mensagens: {
      topo: 'Olá, Matuto do Queijo! Quero fazer um pedido.',
      hero: 'Olá, Matuto do Queijo! Quero fazer um pedido. O que tem hoje?',
      coalho: 'Olá! Quero queijo de assar (coalho). Tem barra hoje?',
      separar: 'Olá! Quero que vocês separem um pedido pra eu buscar na barraca.',
      novidades: 'Olá! O que chegou do interior essa semana?',
      rodape: 'Olá, Matuto do Queijo!'
    }
  };

  /* ---------- utilitários ---------- */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var faixa = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var suave = function (t) { return t * t * (3 - 2 * t); };
  var reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var porId = {};
  CONFIG.produtos.forEach(function (p) { porId[p.id] = p; });
  window.dataLayer = window.dataLayer || [];

  function linkWhats(texto) {
    var msg = texto + '\n\n' + CONFIG.assinatura;
    var base = CONFIG.whatsapp ? 'https://wa.me/' + CONFIG.whatsapp : 'https://wa.me/';
    return base + '?text=' + encodeURIComponent(msg);
  }
  if (!CONFIG.whatsapp) console.warn('[Matuto] Coloque o número do WhatsApp em CONFIG.whatsapp (app.js).');

  /* ---------- links de WhatsApp e mapa ---------- */
  $$('[data-whats]').forEach(function (a) {
    var k = a.getAttribute('data-whats');
    a.href = linkWhats(CONFIG.mensagens[k] || CONFIG.mensagens.topo);
    a.addEventListener('click', function () {
      window.dataLayer.push({ event: 'whatsapp_clique', origem: k });
    });
  });
  var mapa = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(CONFIG.endereco);
  $$('[data-mapa]').forEach(function (a) {
    a.href = mapa;
    a.addEventListener('click', function () { window.dataLayer.push({ event: 'mapa_clique' }); });
  });

  /* ---------- aberto agora? (hora de Recife) ---------- */
  var nomesDia = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function fmtH(h) {
    var m = Math.round((h % 1) * 60);
    return Math.floor(h) + 'h' + (m ? String(m).padStart(2, '0') : '');
  }
  function agoraRecife() {
    var partes = {};
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: CONFIG.fuso, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (p) { partes[p.type] = p.value; });
    } catch (e) {
      var d = new Date(Date.now() - 3 * 3600e3);
      return { dia: d.getUTCDay(), hora: d.getUTCHours() + d.getUTCMinutes() / 60 };
    }
    var dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { dia: dias[partes.weekday], hora: (parseInt(partes.hour, 10) % 24) + parseInt(partes.minute, 10) / 60 };
  }
  function calcStatus() {
    var a = agoraRecife(), hj = CONFIG.horarios[a.dia];
    if (hj && a.hora >= hj[0] && a.hora < hj[1]) {
      return { aberto: true, dia: a.dia, curto: 'Aberto agora · até ' + fmtH(hj[1]), longo: 'Aberto agora · fecha às ' + fmtH(hj[1]) };
    }
    if (hj && a.hora < hj[0]) {
      return { aberto: false, dia: a.dia, curto: 'Abre hoje às ' + fmtH(hj[0]), longo: 'Fechado agora · abre hoje às ' + fmtH(hj[0]) };
    }
    for (var i = 1; i <= 7; i++) {
      var d = (a.dia + i) % 7, h = CONFIG.horarios[d];
      if (h) {
        var quando = i === 1 ? 'amanhã' : nomesDia[d];
        return { aberto: false, dia: a.dia, curto: 'Abre ' + quando + ' às ' + fmtH(h[0]), longo: 'Fechado agora · abre ' + quando + ' às ' + fmtH(h[0]) };
      }
    }
    return { aberto: false, dia: a.dia, curto: 'Barra de Jangada', longo: 'Veja o horário abaixo' };
  }
  function pintarStatus() {
    var s = calcStatus();
    $$('[data-status-dot]').forEach(function (d) { d.classList.toggle('on', s.aberto); d.classList.toggle('off', !s.aberto); });
    $$('[data-status-curto]').forEach(function (e) { e.textContent = s.curto; });
    $$('[data-status-txt]').forEach(function (e) { e.textContent = s.longo; });
    $$('tr[data-dias]').forEach(function (tr) {
      tr.classList.toggle('hoje', tr.getAttribute('data-dias').split(',').indexOf(String(s.dia)) > -1);
    });
  }
  pintarStatus();
  setInterval(pintarStatus, 60000);

  /* ---------- toast ---------- */
  var toastEl = $('[data-toast]'), toastT;
  function toast(txt) {
    toastEl.textContent = txt;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
  }

  /* ---------- produtos ---------- */
  var cardsEl = $('[data-cards]');
  cardsEl.innerHTML = CONFIG.produtos.map(function (p) {
    return '<article class="card revela" data-cat="' + p.cat + '">' +
      '<div class="card-foto"><img src="' + p.foto + '" alt="' + p.nome + '" width="720" height="900" loading="lazy">' +
      '<span class="card-tag">' + p.tag + '</span><h3>' + p.nome + '</h3></div>' +
      '<div class="card-info"><p>' + p.desc + '</p>' +
      '<div class="card-acoes"><span class="card-preco">Preço do dia</span>' +
      '<button class="card-add" type="button" data-add="' + p.id + '" aria-label="Quero ' + p.nome + '">' +
      '<svg width="16" height="16" aria-hidden="true"><use href="#i-mais"/></svg>Quero esse</button></div></div></article>';
  }).join('');

  $$('.filtro').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filtro');
      $$('.filtro').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      $$('.card', cardsEl).forEach(function (c, i) {
        var mostra = f === 'todos' || c.getAttribute('data-cat') === f;
        c.classList.toggle('some', !mostra);
        c.classList.remove('entra');
        if (mostra) {
          c.classList.add('visto');
          void c.offsetWidth;
          c.style.animationDelay = (i % 4) * 50 + 'ms';
          c.classList.add('entra');
        }
      });
    });
  });

  /* ---------- sacola ---------- */
  var sacola = {};
  try { sacola = JSON.parse(localStorage.getItem('matuto-sacola') || '{}') || {}; } catch (e) { sacola = {}; }
  Object.keys(sacola).forEach(function (k) { if (!porId[k] || !(sacola[k] > 0)) delete sacola[k]; });
  function salvar() { try { localStorage.setItem('matuto-sacola', JSON.stringify(sacola)); } catch (e) {} }
  function total() { return Object.keys(sacola).reduce(function (s, k) { return s + sacola[k]; }, 0); }

  var listaEl = $('[data-sacola-lista]'), vaziaEl = $('[data-sacola-vazia]'), atalhosEl = $('[data-atalhos]');
  var nomeEl = $('[data-nome]'), diaEl = $('[data-dia]'), previaEl = $('[data-previa]'), enviarEl = $('[data-enviar]');

  function mensagemPedido() {
    var ids = Object.keys(sacola);
    var modo = ($('input[name="modo"]:checked') || {}).value;
    var nome = (nomeEl.value || '').trim();
    var linhas = ['Olá, Matuto do Queijo! 🧀'];
    if (ids.length) {
      linhas.push(modo === 'encomendar' ? 'Quero encomendar:' : 'Quero separar pra retirar na barraca:');
      ids.forEach(function (id) { linhas.push('• ' + porId[id].nome + (sacola[id] > 1 ? ' (' + sacola[id] + ')' : '')); });
      linhas.push('Pra ' + diaEl.value + '.');
    } else {
      linhas.push(modo === 'encomendar' ? 'Quero fazer uma encomenda pra ' + diaEl.value + '.' : 'Quero separar um pedido pra ' + diaEl.value + '. O que tem hoje?');
    }
    if (nome) linhas.push('Meu nome é ' + nome + '.');
    return linhas.join('\n');
  }

  function render(pulou) {
    var ids = Object.keys(sacola);
    vaziaEl.hidden = ids.length > 0;
    listaEl.innerHTML = ids.map(function (id) {
      var p = porId[id];
      return '<li><img src="' + p.foto + '" alt="" width="48" height="48"><span class="nome">' + p.nome + '</span>' +
        '<span class="qtd-ctrl"><button type="button" data-menos="' + id + '" aria-label="Tirar um ' + p.nome + '"><svg width="16" height="16" aria-hidden="true"><use href="#i-menos"/></svg></button>' +
        '<output aria-live="polite">' + sacola[id] + '</output>' +
        '<button type="button" data-mais="' + id + '" aria-label="Mais um ' + p.nome + '"><svg width="16" height="16" aria-hidden="true"><use href="#i-mais"/></svg></button></span></li>';
    }).join('');
    atalhosEl.innerHTML = CONFIG.produtos.filter(function (p) { return !sacola[p.id]; }).map(function (p) {
      return '<button class="atalho" type="button" data-add="' + p.id + '">+ ' + p.nome + '</button>';
    }).join('');
    var n = total();
    $$('[data-qtd]').forEach(function (q) {
      q.textContent = n;
      if (n) q.removeAttribute('data-zero'); else q.setAttribute('data-zero', '');
      if (pulou) { q.classList.remove('pula'); void q.offsetWidth; q.classList.add('pula'); }
    });
    $$('.card-add').forEach(function (b) {
      var id = b.getAttribute('data-add'), tem = sacola[id];
      b.classList.toggle('ok', !!tem);
      b.lastChild.nodeValue = tem ? 'Na sacola (' + tem + ')' : 'Quero esse';
    });
    previa();
  }
  function previa() {
    var msg = mensagemPedido();
    previaEl.textContent = msg + '\n\n' + CONFIG.assinatura;
    previaEl.classList.remove('digita'); void previaEl.offsetWidth; previaEl.classList.add('digita');
    enviarEl.href = linkWhats(msg);
  }

  function alvoSacola() {
    var topo = $('[data-topo]'), flut = $('.flutuante');
    if (flut && getComputedStyle(flut).display !== 'none' && flut.classList.contains('on')) return flut;
    if (!topo.classList.contains('some')) return $('.topo-sacola');
    return null;
  }
  function voar(origem) {
    if (reduz || !origem || !origem.animate) return;
    var alvo = alvoSacola();
    if (!alvo) return;
    var r1 = origem.getBoundingClientRect(), r2 = alvo.getBoundingClientRect();
    var img = document.createElement('img');
    img.src = origem.currentSrc || origem.src; img.alt = ''; img.className = 'voador';
    document.body.appendChild(img);
    var x1 = r1.left + r1.width / 2 - 36, y1 = r1.top + r1.height / 2 - 36;
    var x2 = r2.left + r2.width / 2 - 36, y2 = r2.top + r2.height / 2 - 36;
    var anim = img.animate([
      { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(1.5) rotate(0deg)', opacity: 1 },
      { transform: 'translate(' + (x1 + x2) / 2 + 'px,' + (Math.min(y1, y2) - 140) + 'px) scale(1) rotate(-14deg)', opacity: 1, offset: 0.55 },
      { transform: 'translate(' + x2 + 'px,' + y2 + 'px) scale(.25) rotate(10deg)', opacity: 0.3 }
    ], { duration: 850, easing: 'cubic-bezier(.45,0,.25,1)' });
    anim.onfinish = function () { img.remove(); };
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-add],[data-mais],[data-menos]');
    if (!t) return;
    var id;
    if ((id = t.getAttribute('data-add'))) {
      sacola[id] = (sacola[id] || 0) + 1;
      var card = t.closest('.card');
      voar(card ? $('.card-foto img', card) : null);
      toast(porId[id].nome + ' na sacola ✓');
      window.dataLayer.push({ event: 'sacola_adicionar', produto: id });
    } else if ((id = t.getAttribute('data-mais'))) {
      sacola[id]++;
    } else if ((id = t.getAttribute('data-menos'))) {
      sacola[id]--;
      if (sacola[id] <= 0) delete sacola[id];
    }
    salvar(); render(true);
  });
  $$('input[name="modo"]').forEach(function (r) { r.addEventListener('change', previa); });
  nomeEl.addEventListener('input', previa);
  diaEl.addEventListener('change', previa);
  enviarEl.addEventListener('click', function () {
    window.dataLayer.push({ event: 'whatsapp_clique', origem: 'pedido', itens: total() });
  });
  render(false);

  /* ---------- revelar ao rolar + contadores ---------- */
  function contar(el) {
    var alvo = +el.getAttribute('data-conta'), pre = el.getAttribute('data-pre') || '', suf = el.getAttribute('data-suf') || '';
    if (reduz) return;
    var t0 = null;
    function q(t) {
      if (!t0) t0 = t;
      var k = clamp((t - t0) / 1400, 0, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + Math.round(alvo * e).toLocaleString('pt-BR') + suf;
      if (k < 1) requestAnimationFrame(q);
    }
    requestAnimationFrame(q);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.hasAttribute('data-conta')) contar(el);
        else {
          el.classList.add('visto');
          setTimeout(function () { el.style.transitionDelay = ''; }, 1200);
        }
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.revela').forEach(function (el, i) {
      if (el.classList.contains('card')) el.style.transitionDelay = (i % 4) * 70 + 'ms';
      io.observe(el);
    });
    $$('[data-conta]').forEach(function (el) { io.observe(el); });
    // mapa só carrega quando chega perto
    var iframe = $('[data-mapa-iframe]');
    var ioMapa = new IntersectionObserver(function (ents) {
      if (ents[0].isIntersecting) {
        iframe.src = 'https://www.google.com/maps?q=' + encodeURIComponent(CONFIG.endereco) + '&output=embed';
        ioMapa.disconnect();
      }
    }, { rootMargin: '600px 0px' });
    ioMapa.observe(iframe);
  } else {
    $$('.revela').forEach(function (el) { el.classList.add('visto'); });
    $('[data-mapa-iframe]').src = 'https://www.google.com/maps?q=' + encodeURIComponent(CONFIG.endereco) + '&output=embed';
  }

  /* ---------- brasas (canvas) ---------- */
  function Brasas(cv, qtd) {
    var ctx = cv.getContext('2d'), parts = [], dpr = Math.min(window.devicePixelRatio || 1, 2), w = 0, h = 0, raf = 0, ativo = false;
    var spr = document.createElement('canvas'); spr.width = spr.height = 64;
    var s = spr.getContext('2d'), g = s.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,244,210,1)'); g.addColorStop(0.22, 'rgba(255,176,72,.95)');
    g.addColorStop(0.55, 'rgba(226,87,43,.35)'); g.addColorStop(1, 'rgba(226,87,43,0)');
    s.fillStyle = g; s.fillRect(0, 0, 64, 64);
    function nova(p, inicio) {
      p.x = Math.random() * w; p.y = inicio ? Math.random() * h : h + 10 + Math.random() * 40;
      p.r = 0.8 + Math.random() * 2.4; p.vy = 0.35 + Math.random() * 1.25; p.vx = (Math.random() - 0.5) * 0.35;
      p.f = Math.random() * 6.28; p.a = 0.55 + Math.random() * 0.45;
      return p;
    }
    function medir() {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = []; for (var i = 0; i < qtd; i++) parts.push(nova({}, true));
    }
    function passo() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.vy; p.f += 0.035; p.x += p.vx + Math.sin(p.f) * 0.4;
        if (p.y < -20) nova(p, false);
        ctx.globalAlpha = p.a * clamp(p.y / (h * 0.9), 0, 1);
        var z = p.r * 7;
        ctx.drawImage(spr, p.x - z / 2, p.y - z / 2, z, z);
      }
      raf = ativo ? requestAnimationFrame(passo) : 0;
    }
    return {
      medir: medir,
      liga: function () { if (reduz || ativo) return; ativo = true; if (!w) medir(); raf = requestAnimationFrame(passo); },
      desliga: function () { ativo = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    };
  }

  /* ---------- cena do sol + efeitos de rolagem ---------- */
  var cena = $('[data-cena]'), palco = $('.palco', cena), solEl = $('[data-sol]'), morro = $('.morro', cena);
  var noite = $('[data-noite]'), estrelas = $('[data-estrelas]'), morroNoite = $('[data-morro-noite]');
  var txt1 = $('[data-txt1]'), txt2 = $('[data-txt2]'), rolar = $('[data-rolar]'), mandacaru = $('[data-mandacaru]');
  var fls = $$('.fl', cena).map(function (el) { return { el: el, v: parseFloat(el.getAttribute('data-v')) || 1 }; });
  var espeto = $('[data-espeto]'), espetoImg = $('[data-espeto-img]'), voa1 = $('[data-voa="1"]'), voa2 = $('[data-voa="2"]');
  var passos = $$('[data-passos] li');
  var produtos = $('[data-produtos]'), queijoVoador = $('[data-queijo-voador]');
  var barraca = $('[data-barraca]'), varal = $('[data-varal]');
  var porque = $('[data-porque]'), porqueImg = $('[data-porque-img]');
  var topo = $('[data-topo]'), flutuante = $('.flutuante');
  var brasas1 = Brasas($('[data-brasas]'), innerWidth < 700 ? 46 : 96);
  var brasas2 = Brasas($('[data-brasas2]'), innerWidth < 700 ? 40 : 80);

  var W = 0, H = 0, D = 0, cenaTop = 0, cenaAlt = 0, ultimoY = 0, rodando = false;
  // Onde o sol "nasce" na foto do morro (fração da imagem) e a altura do vale naquele ponto.
  var SOL_X = 0.625, VALE = 0.33, IMG_W = 2400, IMG_H = 1062;

  function medir() {
    W = innerWidth; H = innerHeight;
    cenaTop = cena.getBoundingClientRect().top + scrollY;
    cenaAlt = cena.offsetHeight;
    // posiciona o sol atrás do vale do morro, em qualquer tela
    var pr = palco.getBoundingClientRect(), mr = morro.getBoundingClientRect();
    var esc = Math.max(mr.width / IMG_W, mr.height / IMG_H), iw = IMG_W * esc, ih = IMG_H * esc;
    var px = parseFloat(getComputedStyle(morro).backgroundPositionX) / 100;
    if (isNaN(px)) px = 0.5;
    var x = (mr.left - pr.left) + (mr.width - iw) * px + SOL_X * iw;
    var vale = (mr.top - pr.top) + VALE * ih;
    D = W >= 900 ? Math.min(H * 0.6, W * 0.4) : Math.min(W * 0.8, H * 0.4);
    solEl.style.width = solEl.style.height = D + 'px';
    solEl.style.left = (x - D / 2) + 'px';
    solEl.style.top = (vale - D * 0.8) + 'px';
    brasas1.medir(); brasas2.medir();
  }

  function rolagem() {
    rodando = false;
    var y = scrollY;
    /* cena: o sol se põe e a noite vira brasa */
    var p = clamp((y - cenaTop) / Math.max(1, cenaAlt - H), 0, 1);
    if (!reduz) {
      var ps = suave(faixa(p, 0, 0.75));
      solEl.style.transform = 'translate3d(0,' + (ps * D * 0.95).toFixed(1) + 'px,0)';
      noite.style.opacity = suave(faixa(p, 0.12, 0.62)).toFixed(3);
      estrelas.style.opacity = faixa(p, 0.4, 0.8).toFixed(3);
      morroNoite.style.opacity = (faixa(p, 0.15, 0.65) * 0.9).toFixed(3);
      var t1 = faixa(p, 0.04, 0.24);
      txt1.style.opacity = (1 - t1).toFixed(3);
      txt1.style.transform = 'translate3d(0,' + (-70 * t1).toFixed(1) + 'px,0)';
      txt1.style.visibility = t1 > 0.98 ? 'hidden' : '';
      var t2 = faixa(p, 0.5, 0.72);
      txt2.style.opacity = t2.toFixed(3);
      txt2.style.transform = 'translate3d(0,' + ((1 - t2) * 40).toFixed(1) + 'px,0) scale(' + (0.94 + 0.06 * t2).toFixed(3) + ')';
      rolar.style.opacity = (1 - faixa(p, 0, 0.06)).toFixed(3);
      var some = faixa(p, 0.2, 0.55);
      for (var i = 0; i < fls.length; i++) {
        fls[i].el.style.transform = 'translate3d(0,' + (-p * H * 0.55 * fls[i].v).toFixed(1) + 'px,0) rotate(' + (p * 40 * (i % 2 ? 1 : -1)).toFixed(1) + 'deg)';
        fls[i].el.style.opacity = (1 - some).toFixed(3);
      }
      mandacaru.style.transform = 'translate3d(' + (p * W * 0.05).toFixed(1) + 'px,0,0) scale(' + (1 + p * 0.1).toFixed(3) + ')';
      var b = faixa(p, 0.4, 0.7);
      $('[data-brasas]').style.opacity = b.toFixed(3);
      if (b > 0 && y < cenaTop + cenaAlt) brasas1.liga(); else brasas1.desliga();
    }

    /* espeto: foto aproxima, espetos atravessam a tela */
    var er = espeto.getBoundingClientRect();
    if (er.top < H && er.bottom > 0) {
      var pe = clamp((H - er.top) / (er.height + H), 0, 1);
      if (!reduz) {
        espetoImg.style.transform = 'scale(' + (1.16 - 0.16 * pe).toFixed(4) + ') translate3d(0,' + ((pe - 0.5) * -30).toFixed(1) + 'px,0)';
        var tv = faixa(pe, 0.08, 0.92), eh = er.height;
        voa1.style.transform = 'translate3d(' + (-0.25 * W + tv * 1.45 * W).toFixed(1) + 'px,' + (eh * (0.78 - 0.62 * tv) - Math.sin(tv * Math.PI) * H * 0.12).toFixed(1) + 'px,0) rotate(' + (-40 + 95 * tv).toFixed(1) + 'deg)';
        voa2.style.transform = 'translate3d(' + (1.1 * W - tv * 1.45 * W).toFixed(1) + 'px,' + (eh * (0.18 + 0.45 * tv)).toFixed(1) + 'px,0) rotate(' + (30 - 120 * tv).toFixed(1) + 'deg)';
        brasas2.liga();
      }
      var ativo = Math.min(passos.length - 1, Math.floor(faixa(pe, 0.3, 0.75) * passos.length));
      passos.forEach(function (li, i) { li.classList.toggle('on', i <= ativo && pe > 0.3); });
    } else {
      brasas2.desliga();
    }

    if (!reduz) {
      /* queijo atravessando a seção de produtos */
      var qr = produtos.getBoundingClientRect();
      if (qr.top < H && qr.top > -H) {
        var tq = clamp((H - qr.top) / (H * 1.3), 0, 1);
        queijoVoador.style.transform = 'translate3d(' + (-0.35 * W + tq * 1.5 * W).toFixed(1) + 'px,' + (tq * 60).toFixed(1) + 'px,0) rotate(' + (-30 + tq * 250).toFixed(1) + 'deg)';
      }
      /* varal de fotos anda pro lado */
      var br = barraca.getBoundingClientRect();
      if (br.top < H && br.bottom > 0) {
        var tb = clamp((H - br.top) / (br.height + H), 0, 1);
        var viagem = Math.max(0, varal.scrollWidth - W);
        varal.style.transform = 'translate3d(' + (W * 0.12 - tb * (viagem + W * 0.24)).toFixed(1) + 'px,0,0)';
      }
      /* paralaxe do sertão */
      var rr = porque.getBoundingClientRect();
      if (rr.top < H && rr.bottom > 0) {
        var tr = clamp((H - rr.top) / (rr.height + H), 0, 1);
        porqueImg.style.transform = 'translate3d(0,' + ((tr - 0.5) * H * 0.16).toFixed(1) + 'px,0) scale(1.04)';
      }
    }

    /* topo some ao descer, volta ao subir */
    var desce = y > ultimoY + 4, sobe = y < ultimoY - 4;
    if (desce && y > 140) topo.classList.add('some');
    else if (sobe || y < 140) topo.classList.remove('some');
    topo.classList.toggle('solido', y > cenaTop + cenaAlt - H * 0.5);
    flutuante.classList.toggle('on', y > H * 0.7);
    if (desce || sobe) ultimoY = y;
  }

  function pedir() { if (!rodando) { rodando = true; requestAnimationFrame(rolagem); } }
  addEventListener('scroll', pedir, { passive: true });
  var rt;
  addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { medir(); rolagem(); }, 120); });
  addEventListener('load', function () { medir(); rolagem(); });
  medir(); rolagem();
})();
