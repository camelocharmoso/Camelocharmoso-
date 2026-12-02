/*
  BSW | fashion soccer — interações do site.
  Para trocar números, YouTube ou textos das mensagens, edite só o CONFIG abaixo.
  Números no formato internacional, só dígitos: 55 + DDD + número.
*/
(() => {
  'use strict';

  const CONFIG = {
    whatsCompra: '5581979040350',   // WhatsApp de vendas: (81) 97904-0350
    whatsRevenda: '5581995477872',  // WhatsApp da revenda: (81) 99547-7872
    msgRevenda: 'Gostaria de ser revendedor autorizado BSW!',
    youtube: 'https://www.youtube.com/@Bswmeuamor',
    instagram: 'https://www.instagram.com/loja_bsw/',
    directInstagram: 'https://ig.me/m/loja_bsw',
    linktree: 'https://linktr.ee/loja_bsw',
    assinatura: '(Vim pelo site)',
  };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sorteio = (n) => Math.floor(Math.random() * n);

  function linkZap(tipo, texto) {
    const numero = tipo === 'revenda' ? CONFIG.whatsRevenda : CONFIG.whatsCompra;
    if (!numero) return CONFIG.directInstagram;
    return `https://wa.me/${numero}?text=${encodeURIComponent(`${texto}\n${CONFIG.assinatura}`)}`;
  }

  function rastrear(evento, dados) {
    (window.dataLayer = window.dataLayer || []).push({ event: evento, ...dados });
  }

  /* ---------- Links de WhatsApp e YouTube ---------- */
  $$('[data-zap][data-msg]').forEach((a) => {
    a.href = linkZap(a.dataset.zap, a.dataset.msg);
    a.target = '_blank';
    a.rel = 'noopener';
    a.addEventListener('click', () => rastrear('whatsapp_clique', { tipo: a.dataset.zap, origem: a.textContent.trim() }));
  });
  $$('[data-youtube]').forEach((a) => {
    a.href = CONFIG.youtube || CONFIG.linktree;
    a.addEventListener('click', () => rastrear('youtube_clique', {}));
  });

  /* ---------- Produtos: tamanho vai junto na mensagem ---------- */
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

  /* ---------- Ficha de revenda ---------- */
  const ficha = $('#ficha-revenda');
  const previa = $('#previa-texto');
  const erro = $('#ficha-erro');
  function mensagemRevenda() {
    const d = new FormData(ficha);
    const nome = (d.get('nome') || '').trim();
    const cidade = (d.get('cidade') || '').trim();
    return {
      nome, cidade,
      texto: `${CONFIG.msgRevenda}\nMeu nome é ${nome || '___'}, sou de ${cidade || '___'}. Hoje ${d.get('tipo')} e penso em começar com ${d.get('qtd')}. Como funciona o atacado?`,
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

  /* ---------- Confete amarelo, preto e branco ---------- */
  const confeteEl = $('#confete');
  function confete(qtd = 60) {
    if (reduz) return;
    const cores = ['#ffc800', '#0a0a0a', '#f4f0e6', '#e0241b', '#227a3c'];
    for (let i = 0; i < qtd; i++) {
      const p = document.createElement('i');
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = cores[i % cores.length];
      confeteEl.appendChild(p);
      const deriva = (Math.random() - 0.5) * 240;
      const giro = (Math.random() - 0.5) * 1440;
      p.animate([
        { transform: 'translate3d(0,0,0) rotate(0)' },
        { transform: `translate3d(${deriva}px, ${innerHeight + 60}px, 0) rotate(${giro}deg)` },
      ], { duration: 1600 + Math.random() * 1400, delay: Math.random() * 300, easing: 'cubic-bezier(.2,.6,.4,1)' })
        .onfinish = () => p.remove();
    }
  }

  function gritar(el, texto, classe) {
    el.textContent = texto;
    el.className = el.className.replace(/\s?(mostra|defendeu)/g, '');
    void el.offsetWidth;
    el.classList.add('mostra');
    if (classe) el.classList.add(classe);
  }

  /* ---------- Campo: bola com física, arraste e chute ---------- */
  (function campo() {
    const area = $('#campo');
    const bola = $('#bola');
    const sombra = $('#sombra-bola');
    const gol = $('.gol', area);
    const placar = $('#gols-campo');
    const placarBox = $('.placar-campo', area);
    const grito = $('#grito');

    const G = 2400;          // gravidade (px/s²)
    const QUIQUE = 0.58;     // quanto a bola volta ao quicar
    let W, H, tam, chao, golX, golTopo;
    let x = -100, y = 0, vx = 0, vy = 0, giro = 0;
    let arrastando = false, rodando = false, comemorando = false, visivel = false;
    let gols = 0, ultimoT = 0;
    let inicio = null, hist = [];

    function medir() {
      const r = area.getBoundingClientRect();
      W = r.width; H = r.height;
      tam = W < 760 ? 48 : 64;
      area.style.setProperty('--tam', `${tam}px`);
      const g = gol.getBoundingClientRect();
      golX = g.left - r.left;
      golTopo = g.top - r.top;
      chao = g.bottom - r.top - tam;
      y = Math.min(y, chao);
    }

    function desenhar() {
      bola.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${giro}rad)`;
      const altura = Math.max(0, chao - y);
      const k = Math.max(0.25, 1 - altura / (H * 0.9));
      sombra.style.transform = `translate3d(${x}px, ${chao + tam - 8}px, 0) scale(${k})`;
      sombra.style.opacity = String(k * 0.9);
    }

    function golo() {
      comemorando = true;
      gols += 1;
      placar.textContent = String(gols);
      placarBox.classList.remove('pulou'); void placarBox.offsetWidth; placarBox.classList.add('pulou');
      gol.classList.remove('balancou'); void gol.offsetWidth; gol.classList.add('balancou');
      gritar(grito, gols % 5 === 0 ? 'GOLAÇO!' : 'GOOOL!');
      confete(gols % 5 === 0 ? 120 : 50);
      rastrear('gol_campo', { gols });
      vx *= 0.15;
      setTimeout(() => { comemorando = false; recolocar(); }, 1500);
    }

    function recolocar() {
      x = W * (0.1 + Math.random() * 0.15);
      y = -tam;
      vx = 60 + Math.random() * 80;
      vy = 0;
      tocar();
    }

    function passo(t) {
      const dt = Math.min(0.033, (t - ultimoT) / 1000 || 0.016);
      ultimoT = t;
      if (!arrastando) {
        vy += G * dt;
        x += vx * dt;
        y += vy * dt;
        // chão
        if (y >= chao) {
          y = chao;
          if (Math.abs(vy) > 120) vy = -vy * QUIQUE; else vy = 0;
          vx *= Math.pow(0.35, dt); // atrito na grama
        }
        // teto
        if (y < -tam * 2) { y = -tam * 2; vy = Math.abs(vy) * 0.4; }
        // parede esquerda
        if (x < 0) { x = 0; vx = Math.abs(vx) * 0.6; }
        // gol na direita
        const centroY = y + tam / 2;
        if (x + tam > golX + tam * 0.35) {
          if (centroY > golTopo + 4 && !comemorando) {
            golo();
          } else if (centroY <= golTopo + 4 && centroY > golTopo - tam / 2 && vx > 0) {
            // bateu no travessão
            x = golX + tam * 0.35 - tam; vx = -Math.abs(vx) * 0.5; vy = -Math.abs(vy) * 0.3 - 200;
          }
        }
        if (x + tam > W) { x = W - tam; vx = -Math.abs(vx) * 0.3; }
        giro += (vx * dt) / (tam / 2);
      }
      desenhar();
      const parado = !arrastando && y >= chao && Math.abs(vx) < 4 && vy === 0;
      if (parado) vx = 0;
      if ((!parado || comemorando || arrastando) && visivel) {
        requestAnimationFrame(passo);
      } else {
        rodando = false;
      }
    }

    function tocar() {
      if (rodando) return;
      rodando = true;
      ultimoT = performance.now();
      requestAnimationFrame(passo);
    }

    function chutarProGol() {
      // chute automático com um pouco de sorte
      const dist = Math.max(80, golX - x);
      const tempo = 0.75 + Math.random() * 0.25;
      vx = dist / tempo + (Math.random() - 0.3) * 120;
      vy = -(G * tempo) / 2 + (Math.random() - 0.5) * 220;
      tocar();
      rastrear('chute_campo', { tipo: 'toque' });
    }

    bola.addEventListener('pointerdown', (e) => {
      if (comemorando) return;
      e.preventDefault();
      bola.setPointerCapture(e.pointerId);
      arrastando = true;
      const r = area.getBoundingClientRect();
      inicio = { px: e.clientX, py: e.clientY, ox: e.clientX - r.left - x, oy: e.clientY - r.top - y, t: performance.now() };
      hist = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
      vx = vy = 0;
      tocar();
    });
    bola.addEventListener('pointermove', (e) => {
      if (!arrastando) return;
      const r = area.getBoundingClientRect();
      const nx = Math.min(Math.max(e.clientX - r.left - inicio.ox, 0), golX - tam * 0.4);
      const ny = Math.min(Math.max(e.clientY - r.top - inicio.oy, -tam), chao);
      giro += (nx - x) / (tam / 2);
      x = nx; y = ny;
      hist.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (hist.length > 6) hist.shift();
    });
    const soltar = (e) => {
      if (!arrastando) return;
      arrastando = false;
      const agora = performance.now();
      const andou = Math.hypot(e.clientX - inicio.px, e.clientY - inicio.py);
      if (andou < 8 && agora - inicio.t < 300) { chutarProGol(); return; }
      const a = hist[0], b = hist[hist.length - 1];
      const dt = Math.max(0.016, (b.t - a.t) / 1000);
      const lim = 2600;
      vx = Math.max(-lim, Math.min(lim, ((b.x - a.x) / dt) * 1.15));
      vy = Math.max(-lim, Math.min(lim, ((b.y - a.y) / dt) * 1.15));
      tocar();
      rastrear('chute_campo', { tipo: 'arraste' });
    };
    bola.addEventListener('pointerup', soltar);
    bola.addEventListener('pointercancel', soltar);
    bola.addEventListener('click', (e) => { if (e.detail === 0 && !comemorando) chutarProGol(); }); // teclado

    addEventListener('resize', () => { medir(); desenhar(); });
    medir();
    desenhar();

    new IntersectionObserver(([en]) => {
      const entrou = en.isIntersecting && !visivel;
      visivel = en.isIntersecting;
      if (entrou) {
        medir();
        if (x < 0) { // primeira vez: a bola entra rolando pelo campo
          x = -tam; y = chao - H * 0.35; vx = reduz ? 0 : W * 0.55; vy = -300;
          if (reduz) { x = W * 0.18; y = chao; }
        }
        tocar();
      }
    }, { threshold: 0.3 }).observe(area);
  })();

  /* ---------- Pênalti: 5 cobranças contra o goleiro ---------- */
  (function penalti() {
    const areaP = $('.trave-area');
    const alvos = $('#alvos');
    const goleiro = $('#goleiro');
    const bolaP = $('#bola-penalti');
    const msg = $('#penalti-msg');
    const pontos = $$('#cobrancas li');
    const grito = $('#grito-penalti');
    const fim = $('#penalti-fim');
    let cobranca = 0, gols = 0, ocupado = false;

    const pose = (col, lin) => {
      const frac = goleiro.offsetWidth / areaP.offsetWidth || 0.18;
      const salto = Math.round((0.27 / frac) * 100);
      const dx = [-salto, 0, salto][col];
      const dy = lin === 0 ? -18 : 22;
      const rot = col === 1 ? 0 : (col === 0 ? -1 : 1) * (lin === 0 ? 55 : 82);
      return `translateX(calc(-50% + ${dx}%)) translateY(${col === 1 && lin === 0 ? -30 : dy}%) rotate(${rot}deg)`;
    };

    function marcarVez() {
      pontos.forEach((p, i) => p.classList.toggle('vez', i === cobranca));
    }

    function reiniciarJogada() {
      goleiro.style.transform = '';
      goleiro.classList.add('prepara');
      bolaP.getAnimations().forEach((a) => a.cancel());
      alvos.classList.remove('travado');
      ocupado = false;
    }

    function novoJogo() {
      cobranca = 0; gols = 0;
      pontos.forEach((p) => p.className = '');
      fim.hidden = true;
      msg.textContent = 'Escolha um canto do gol.';
      marcarVez();
      reiniciarJogada();
    }

    function terminar() {
      const titulos = ['Bora treinar', 'Bora treinar', 'Quase lá', 'Bom de bola', 'Craque', 'Nota 99'];
      const textos = [
        'O goleiro estava inspirado hoje. Tenta de novo, craque não desiste.',
        'O goleiro estava inspirado hoje. Tenta de novo, craque não desiste.',
        'Dois gols. Dá pra melhorar, bate de novo!',
        'Três de cinco. Já dá pra jogar o X1 da rua.',
        'Quatro de cinco. Esse aí joga de BSW.',
        'Cinco de cinco! Craque de verdade veste BSW.',
      ];
      $('#fim-titulo').textContent = `${titulos[gols]} · ${gols}/5`;
      $('#fim-texto').textContent = textos[gols];
      fim.hidden = false;
      if (gols >= 4) confete(140);
      rastrear('penalti_fim', { gols });
    }

    alvos.addEventListener('click', (e) => {
      const alvo = e.target.closest('button');
      if (!alvo || ocupado || cobranca >= 5) return;
      ocupado = true;
      alvos.classList.add('travado');
      goleiro.classList.remove('prepara');

      const col = Number(alvo.dataset.col), lin = Number(alvo.dataset.lin);
      const gCol = sorteio(3), gLin = sorteio(2);
      const defendeu = gCol === col && (col === 1 || gLin === lin || Math.random() < 0.4);

      const rA = areaP.getBoundingClientRect();
      const rB = alvo.getBoundingClientRect();
      // mira um pouco aleatória dentro do canto escolhido
      const tx = ((rB.left + rB.width * (0.35 + Math.random() * 0.3) - rA.left) / rA.width) * 100;
      const ty = ((rB.top + rB.height * (0.35 + Math.random() * 0.3) - rA.top) / rA.height) * 100;

      setTimeout(() => { goleiro.style.transform = pose(gCol, gLin); }, 90);

      const voo = bolaP.animate([
        { left: '50%', top: '80%', transform: 'translate(-50%,-50%) scale(1) rotate(0deg)' },
        { left: `${tx}%`, top: `${ty}%`, transform: 'translate(-50%,-50%) scale(.55) rotate(540deg)' },
      ], { duration: reduz ? 1 : 520, easing: 'cubic-bezier(.15,.7,.35,1)', fill: 'forwards' });

      voo.onfinish = () => {
        const ponto = pontos[cobranca];
        if (defendeu) {
          ponto.className = 'errou';
          gritar(grito, 'DEFENDEU!', 'defendeu');
          msg.textContent = 'O goleiro pegou! Próxima cobrança.';
          bolaP.animate([
            { left: `${tx}%`, top: `${ty}%`, transform: 'translate(-50%,-50%) scale(.55) rotate(540deg)' },
            { left: `${tx + (col === 0 ? -12 : 12)}%`, top: '96%', transform: 'translate(-50%,-50%) scale(.8) rotate(200deg)' },
          ], { duration: reduz ? 1 : 500, easing: 'cubic-bezier(.3,.6,.5,1)', fill: 'forwards' });
        } else {
          gols += 1;
          ponto.className = 'acertou';
          gritar(grito, 'GOOOL!');
          msg.textContent = `Gol! ${gols} de ${cobranca + 1}.`;
          confete(40);
        }
        cobranca += 1;
        marcarVez();
        setTimeout(() => {
          if (cobranca >= 5) { terminar(); }
          else { reiniciarJogada(); msg.textContent = 'Escolha um canto do gol.'; }
        }, 1500);
      };
      rastrear('penalti_chute', { col, lin, defendeu });
    });

    $('#jogar-de-novo').addEventListener('click', novoJogo);
    novoJogo();
  })();

  /* ---------- Cards de jogador com inclinação 3D ---------- */
  if (!reduz) {
    $$('[data-tilt]').forEach((card) => {
      const mover = (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.classList.add('mexendo');
        card.style.setProperty('--ry', `${(px - 0.5) * 22}deg`);
        card.style.setProperty('--rx', `${(0.5 - py) * 22}deg`);
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
      };
      const sair = () => {
        card.classList.remove('mexendo');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      };
      card.addEventListener('pointermove', mover);
      card.addEventListener('pointerleave', sair);
      card.addEventListener('pointerup', sair);
    });
  }

  /* ---------- Topo, barra fixa e progresso com a bola ---------- */
  const topo = $('#topo');
  const barra = $('.barra-fixa');
  const hero = $('.hero');
  const final = $('.final');
  let finalVisivel = false;
  new IntersectionObserver(([e]) => { finalVisivel = e.isIntersecting; aoRolar(); }).observe(final);
  function aoRolar() {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    topo.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    topo.classList.toggle('rolou', y > 20);
    barra.classList.toggle('mostra', y > hero.offsetHeight * 0.7 && !finalVisivel);
  }
  addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  /* ---------- Elementos surgindo ao rolar ---------- */
  const alvosRevela = $$('.cabeca, .historia-grade, .simbolo, .produto, .detalhe, .modalidades li, .quadra, .penalti-jogo, .quem-chamada, .revenda-grade > *, .youtube > *, .cartao');
  if (!reduz && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((itens) => {
      itens.forEach((it) => {
        if (it.isIntersecting) { it.target.classList.add('visivel'); io.unobserve(it.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    alvosRevela.forEach((el, i) => {
      el.classList.add('revela');
      el.style.transitionDelay = `${(i % 3) * 80}ms`;
      io.observe(el);
    });
  }

  /* ---------- Números do topo contando ---------- */
  if (!reduz) {
    $$('[data-conta]').forEach((el) => {
      const alvo = Number(el.dataset.conta);
      const milhar = el.hasAttribute('data-milhar');
      const ini = alvo === 1999 ? 1970 : 0;
      const dur = 1400;
      const t0 = performance.now() + 300;
      const passo = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / dur));
        const v = Math.round(ini + (alvo - ini) * (1 - Math.pow(1 - p, 3)));
        el.textContent = milhar ? v.toLocaleString('pt-BR') : String(v);
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
  }

  $('#ano').textContent = new Date().getFullYear();
})();
