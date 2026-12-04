/* =========================================================
   INTER AUTOMOTIVA · app.js
   Tudo que muda com frequência está no CONFIG logo abaixo.
   O estoque fica em estoque.js (ou edite pelo admin.html).
   ========================================================= */
const CONFIG = {
  // WhatsApp principal (compra de carros, dúvidas). Só números, com 55 + DDD.
  whatsapp: "5581984685664",
  // WhatsApp para quem quer VENDER o carro. Hoje é o mesmo número.
  // Se a empresa quiser separar (ex.: (81) 99920-2510, que aparece num flyer antigo), troque aqui.
  whatsappVenda: "5581984685664",
  assinatura: "(Vim pelo site)",

  instagram: "https://www.instagram.com/interautomotiva/",
  email: "contato@interautomotiva.com.br",
  site: "https://interautomotiva.com.br",
  endereco: "Av. Caxangá, 284, Madalena, Recife - PE, 50610-230",

  // Carros que atravessam a tela no topo (id do estoque.js + foto recortada sem fundo)
  heroCarros: [
    { id: "bmw-x6-35i", recorte: "assets/carros/recorte-bmw-x6.webp" },
    { id: "volvo-xc90-t8", recorte: "assets/carros/recorte-volvo-xc90.webp" },
    { id: "ford-ecosport-se", recorte: "assets/carros/recorte-ford-ecosport.webp" }
  ],
  heroIntervalo: 7000, // ms entre um carro e outro

  // Textos das mensagens. {campos} são trocados automaticamente.
  msg: {
    geral: "Olá, Inter! Sou lojista e quero receber o estoque disponível de hoje.",
    carro: "Olá, Inter! Tenho interesse no {carro} {ano}, anunciado por {preco} no site. Ainda está disponível?",
    vendido: "Olá, Inter! Vi no site que o {carro} {ano} já foi repassado. Vocês têm algo parecido?",
    encomenda: "Olá, Inter! Procuro: {busca}. Podem me avisar quando chegar algo assim?",
    simulador: "Olá, Inter! Fiz a conta no simulador do site:\n{carro} {ano}\nCompra: {compra}\nPreparação: {prep}\nRevenda: {venda}\nMargem: {margem} ({pct})\nQuero negociar.",
    extra: "Olá, Inter! Quero saber sobre {item}. Tem disponível?",
    vender: "Olá, Inter! Quero vender meu carro.\nPlaca: {placa}\nModelo: {modelo}\nAno: {ano}\nKm: {km}\nNome: {nome}"
  },

  // Homenagem discreta (desligada). Só ative com autorização da família.
  homenagem: { ativo: false, nome: "", foto: "", texto: "" }
};

/* ---------------- utilidades ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const brl = n => n == null ? "—" : "R$ " + Math.round(n).toLocaleString("pt-BR");
const kmFmt = n => n == null ? "km a confirmar" : n.toLocaleString("pt-BR") + " km";
const pct = (a, b) => (a * 100 / b).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%";
const norm = s => (s || "").toString().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const fill = (t, d) => t.replace(/\{(\w+)\}/g, (_, k) => d[k] ?? "");
const TIPOS = {
  todos: { nome: "Todos", icon: "t-todos" }, suv: { nome: "SUV", icon: "t-suv" }, picape: { nome: "Picape", icon: "t-picape" },
  hatch: { nome: "Hatch", icon: "t-hatch" }, seda: { nome: "Sedã", icon: "t-seda" }, minivan: { nome: "Minivan", icon: "t-minivan" },
  moto: { nome: "Moto", icon: "t-moto" }, premium: { nome: "Premium", icon: "t-premium" }
};
// admin.html → "Ver site com o rascunho": usa o estoque salvo no navegador
if (/[?&]rascunho=1/.test(location.search)) { try { const r = JSON.parse(localStorage.getItem("inter_estoque_rascunho")); if (Array.isArray(r)) window.ESTOQUE = r; } catch (e) {} }
const E = (window.ESTOQUE || []).map(c => ({ ...c, desc: c.fipe ? c.fipe - c.preco : 0, descPct: c.fipe ? (c.fipe - c.preco) / c.fipe : 0, anoMod: parseInt((c.ano || "").split("/").pop()) || 0 }));
const byId = id => E.find(c => c.id === id);
const nomeCarro = c => `${c.marca} ${c.modelo}`;

function waLink(tipo, dados = {}, numero = CONFIG.whatsapp) {
  const texto = fill(CONFIG.msg[tipo] || CONFIG.msg.geral, dados) + "\n" + CONFIG.assinatura;
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
function openWa(url, origem) {
  (window.dataLayer = window.dataLayer || []).push({ event: "whatsapp_clique", origem });
  window.open(url, "_blank", "noopener");
}
function carroDados(c) { return { carro: nomeCarro(c), ano: c.ano, preco: brl(c.preco) }; }

/* ---------------- links fixos ---------------- */
function wireLinks() {
  $$("[data-wa]").forEach(a => {
    const tipo = a.dataset.wa;
    a.href = waLink(tipo, { item: a.dataset.item || "" });
    a.target = "_blank"; a.rel = "noopener";
    a.addEventListener("click", () => (window.dataLayer = window.dataLayer || []).push({ event: "whatsapp_clique", origem: tipo }));
  });
  $$("[data-ig]").forEach(a => { a.href = CONFIG.instagram; a.target = "_blank"; a.rel = "noopener"; });
  const q = encodeURIComponent(CONFIG.endereco);
  $("#mapsLink").href = `https://www.google.com/maps/search/?api=1&query=${q}`;
  $("#wazeLink").href = `https://waze.com/ul?q=${q}&navigate=yes`;
  const m = $("#footMail"); m.href = "mailto:" + CONFIG.email; m.textContent = CONFIG.email;
  $("#footSite").href = CONFIG.site;
  const n = CONFIG.whatsapp.slice(2); $("#footWa").textContent = `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  $("#year").textContent = new Date().getFullYear();
}

/* =========================================================
   1. HERO: o carro atravessa o vidro
   ========================================================= */
const Shards = (() => {
  const cv = $("#shards"), ctx = cv.getContext("2d");
  let parts = [], raf = 0, dpr = 1;
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
  size(); addEventListener("resize", size);
  function burst(x, y, n = 26, power = 1) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = (2 + Math.random() * 9) * power;
      const r = 6 + Math.random() * 30 * power, k = 3 + (Math.random() * 3 | 0);
      const pts = Array.from({ length: k }, (_, j) => { const t = j / k * Math.PI * 2 + Math.random() * .8; const rr = r * (.5 + Math.random() * .6); return [Math.cos(t) * rr, Math.sin(t) * rr]; });
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4 * power, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, s: .6, vs: .012 + Math.random() * .02, life: 1, pts });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 80);
    for (const p of parts) {
      p.vy += .42; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.s += p.vs; p.life -= .012;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(p.s, p.s); ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
      ctx.beginPath(); p.pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath();
      const g = ctx.createLinearGradient(-20, -20, 20, 20); g.addColorStop(0, "rgba(220,245,255,.55)"); g.addColorStop(.5, "rgba(140,200,255,.12)"); g.addColorStop(1, "rgba(255,255,255,.35)");
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1.2 / p.s; ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.stroke(); ctx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(tick); else { raf = 0; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  return { burst };
})();

function crack(svg, x, y, big = true) {
  const w = svg.clientWidth, h = svg.clientHeight;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const NS = "http://www.w3.org/2000/svg";
  const rays = big ? 12 + (Math.random() * 5 | 0) : 7 + (Math.random() * 3 | 0);
  const reach = big ? Math.hypot(w, h) * .75 : Math.min(w, h) * .32;
  const ringPts = [[], [], []];
  for (let i = 0; i < rays; i++) {
    const a = i / rays * Math.PI * 2 + (Math.random() - .5) * .45;
    let px = x, py = y, d = "M" + x.toFixed(1) + " " + y.toFixed(1), len = 0;
    const L = reach * (.45 + Math.random() * .55), steps = 6 + (Math.random() * 4 | 0);
    for (let s = 1; s <= steps; s++) {
      const rr = L * s / steps, aa = a + (Math.random() - .5) * .22;
      const nx = x + Math.cos(aa) * rr, ny = y + Math.sin(aa) * rr;
      len += Math.hypot(nx - px, ny - py); px = nx; py = ny; d += ` L${nx.toFixed(1)} ${ny.toFixed(1)}`;
      [.12, .25, .42].forEach((f, k) => { if (Math.abs(s / steps - f) < .5 / steps) ringPts[k][i] = [nx, ny]; });
    }
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", d); p.setAttribute("stroke-width", (big ? 1.2 + Math.random() * 1.6 : 1 + Math.random()).toFixed(2));
    p.classList.add("draw"); p.style.setProperty("--len", Math.ceil(len)); p.style.animationDelay = (Math.random() * 120 | 0) + "ms";
    svg.appendChild(p);
  }
  ringPts.forEach((ring, k) => {
    if (!big && k > 1) return;
    for (let i = 0; i < rays; i++) {
      const A = ring[i], B = ring[(i + 1) % rays];
      if (!A || !B || Math.random() < .3) continue;
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", `M${A[0].toFixed(1)} ${A[1].toFixed(1)} L${B[0].toFixed(1)} ${B[1].toFixed(1)}`);
      p.setAttribute("stroke-width", "1"); p.classList.add("ring", "draw");
      p.style.setProperty("--len", Math.ceil(Math.hypot(A[0] - B[0], A[1] - B[1])));
      p.style.animationDelay = (160 + k * 60) + "ms"; svg.appendChild(p);
    }
  });
  // núcleo do impacto
  const c = document.createElementNS(NS, "circle");
  c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", big ? 7 : 4); c.setAttribute("fill", "rgba(255,255,255,.85)");
  svg.appendChild(c);
}

function hero() {
  const stage = $("#stage"), screen = $(".stage__screen", stage), svg = $("#cracks"), car = $("#stageCar"), bg = $("#stageBg");
  const priceBox = $("#stagePrice"), tag = $("#stageTag");
  const list = CONFIG.heroCarros.map(h => ({ ...h, c: byId(h.id) })).filter(h => h.c && h.c.status !== "vendido");
  if (!list.length) return;
  list.forEach(h => { const i = new Image(); i.src = h.recorte; });
  let idx = 0, timer = 0, visible = true;

  function setInfo(h) {
    const c = h.c;
    priceBox.classList.add("is-swap");
    setTimeout(() => {
      $("#spFipe").textContent = brl(c.fipe); $("#spNow").textContent = brl(c.preco);
      $("#spDiff").textContent = c.fipe ? `−${pct(c.desc, c.fipe)} abaixo da FIPE` : "Consulte a FIPE";
      tag.textContent = nomeCarro(c).toUpperCase() + (c.obs ? " · " + c.obs.toUpperCase() : "");
      car.alt = `${nomeCarro(c)} ${c.ano}, disponível no estoque`;
      priceBox.classList.remove("is-swap");
    }, 250);
  }
  function impact() {
    const r = screen.getBoundingClientRect();
    const x = r.width * (.3 + Math.random() * .12), y = r.height * (.55 + Math.random() * .1);
    svg.innerHTML = ""; crack(svg, x, y, true);
    stage.style.setProperty("--fx", (x / r.width * 100) + "%"); stage.style.setProperty("--fy", (y / r.height * 100) + "%");
    stage.classList.remove("is-hit", "is-shake"); void stage.offsetWidth; stage.classList.add("is-hit", "is-shake");
    Shards.burst(r.left + x, r.top + y, innerWidth < 700 ? 18 : 30, 1);
  }
  function show(h, first) {
    car.src = h.recorte; bg.src = h.c.foto; setInfo(h);
    if (reduce) { car.classList.add("is-static"); return; }
    car.classList.remove("is-out", "is-in"); void car.offsetWidth; car.classList.add("is-in");
    setTimeout(impact, first ? 380 : 360);
  }
  function next() {
    if (!visible || document.hidden) return schedule();
    car.classList.remove("is-in"); car.classList.add("is-out");
    setTimeout(() => { idx = (idx + 1) % list.length; show(list[idx]); schedule(); }, 560);
  }
  function schedule() { clearTimeout(timer); if (!reduce && list.length > 1) timer = setTimeout(next, CONFIG.heroIntervalo); }

  // toque no vidro: racha onde a pessoa tocou
  screen.addEventListener("pointerdown", e => {
    const r = screen.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    crack(svg, x, y, false);
    stage.style.setProperty("--fx", (x / r.width * 100) + "%"); stage.style.setProperty("--fy", (y / r.height * 100) + "%");
    stage.classList.remove("is-hit"); void stage.offsetWidth; stage.classList.add("is-hit");
    Shards.burst(e.clientX, e.clientY, 10, .55);
    $(".stage__hint")?.remove();
  });
  // leve inclinação com o mouse
  if (matchMedia("(hover:hover)").matches && !reduce) {
    stage.addEventListener("pointermove", e => {
      const r = stage.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
      screen.style.transform = `perspective(1200px) rotateY(${-9 + dx * 8}deg) rotateX(${3 - dy * 6}deg)`;
    });
    stage.addEventListener("pointerleave", () => screen.style.transform = "");
  }
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(stage);
  // começa quando a página carrega
  const start = () => { show(list[0], true); schedule(); };
  if (document.readyState === "complete") setTimeout(start, 350); else addEventListener("load", () => setTimeout(start, 350));
}

/* =========================================================
   ROLAGEM: barra, topo, revelar, contadores, matemática
   ========================================================= */
function scrollFx() {
  const root = document.documentElement, top = $(".top"), dock = $(".dock"), math = $("#matematica");
  const mc = byId(CONFIG.heroCarros[0]?.id) || E.filter(c => c.status === "disponivel" && c.fipe).sort((a, b) => b.desc - a.desc)[0];
  if (mc) $("#mathCar").textContent = `${nomeCarro(mc)} · ${mc.ano}${mc.obs ? " · " + mc.obs : ""}`;
  let ticking = false;
  function update() {
    ticking = false;
    const y = scrollY, H = root.scrollHeight - innerHeight;
    root.style.setProperty("--p", H > 0 ? (y / H).toFixed(4) : 0);
    top.classList.toggle("is-solid", y > 30);
    dock.classList.toggle("is-on", y > innerHeight * .6);
    if (mc && math) {
      const r = math.getBoundingClientRect(), span = r.height - innerHeight;
      let t = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : (r.top < innerHeight * .5 ? 1 : 0);
      if (reduce) t = 1;
      const e = 1 - Math.pow(1 - t, 3), val = mc.fipe - (mc.fipe - mc.preco) * e;
      $("#mathFipe").textContent = brl(mc.fipe);
      $("#mathPrice").textContent = brl(val);
      $("#mathDiff").textContent = `${brl(mc.fipe - val)} · −${pct(mc.fipe - val, mc.fipe)}`;
      const m = val / mc.fipe; $("#mathBar").style.transform = `scaleX(${m})`; math.style.setProperty("--m", m);
    }
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update); update();

  // revelar
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { threshold: .12 });
  $$(".section__head, .about__text, .pillars li, .steps li, .notice, .numbers .num, .where__map, .where__info, .sell__copy, .sell__form, .sim__form, .gauge, .stats div, .extra, .final__title").forEach((el, i) => { el.classList.add("rv"); el.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(el); });

  // contadores
  const co = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return; co.unobserve(en.target);
    const el = en.target, to = +el.dataset.count, pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    const f = v => pre + (el.hasAttribute("data-sep") ? Math.round(v).toLocaleString("pt-BR") : Math.round(v)) + suf;
    if (reduce) return el.textContent = f(to);
    const t0 = performance.now(), D = 1400;
    (function step(t) { const k = Math.min(1, (t - t0) / D); el.textContent = f(to * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(step); })(t0);
  }), { threshold: .5 });
  $$("[data-count]").forEach(el => co.observe(el));

  // menu ativo
  const links = $$(".top__nav a"), secs = links.map(a => $(a.getAttribute("href")));
  const so = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle("is-on", a.getAttribute("href") === "#" + en.target.id)); }), { rootMargin: "-45% 0px -50% 0px" });
  secs.forEach(s => s && so.observe(s));
}

/* =========================================================
   VITRINE, ESTOQUE E ASSISTENTE
   ========================================================= */
const state = { status: "disponivel", tipo: "todos", marca: "", precoMax: 0, precoMin: 0, ordem: "desconto", q: "", parsed: null };

function tagsHtml(c) {
  const t = [];
  if (c.status === "disponivel") t.push('<span class="pill pill--teal">Disponível</span>');
  if (c.status === "reservado") t.push('<span class="pill pill--dark">Reservado</span>');
  if (c.obs) t.push(`<span class="pill pill--dark">${c.obs}</span>`);
  if (c.premium) t.push('<span class="pill pill--dark">Premium</span>');
  return t.join("");
}
function cardHtml(c, i) {
  const sold = c.status === "vendido";
  return `<article class="card${sold ? " is-sold" : ""}" style="--i:${i}" data-id="${c.id}">
    <button class="card__img" type="button" data-open="${c.id}" aria-label="Ver detalhes do ${nomeCarro(c)}">
      <img loading="lazy" src="${c.foto}" alt="${nomeCarro(c)} ${c.ano}" width="960" height="581">
      <span class="card__tags">${tagsHtml(c)}</span>
      ${sold ? '<span class="stamp">VENDIDO</span>' : ""}
    </button>
    <div class="card__body">
      <span class="card__brand">${c.marca}</span>
      <h3 class="card__title">${c.modelo}</h3>
      <p class="card__ver">${c.versao || ""}</p>
      <div class="card__meta"><span>${c.ano}</span><span>${kmFmt(c.km)}</span><span>${c.combustivel}</span></div>
      <div class="card__price"><b>${brl(c.preco)}</b>${c.fipe ? `<small>FIPE ${brl(c.fipe)}</small>` : ""}</div>
      ${c.fipe ? `<span class="pill pill--green">${brl(c.desc)} abaixo da FIPE · −${pct(c.desc, c.fipe)}</span>` : ""}
      <div class="card__actions">
        <a class="btn btn--wa" href="${waLink(sold ? "vendido" : "carro", carroDados(c))}" target="_blank" rel="noopener" data-track="${sold ? "vendido" : "carro"}">
          <svg aria-hidden="true"><use href="#i-wa"/></svg><span>${sold ? "Quero um parecido" : "Quero esse"}</span></a>
        <button class="icon-btn" type="button" data-sim="${c.id}" aria-label="Simular margem do ${nomeCarro(c)}"><svg><use href="#i-gauge"/></svg></button>
      </div>
    </div></article>`;
}

function showcase() {
  const list = E.filter(c => c.status !== "vendido").sort((a, b) => (b.destaque - a.destaque) || (b.preco - a.preco)).slice(0, 5);
  $("#showcase").innerHTML = list.map(c => `
    <article class="vcard" data-open="${c.id}" tabindex="0" role="button" aria-label="Ver ${nomeCarro(c)}">
      <div class="vcard__img"><img loading="lazy" src="${c.foto}" alt="${nomeCarro(c)} ${c.ano}" width="960" height="581"></div>
      <div class="tagrow">${tagsHtml(c)}</div>
      <div class="vcard__body">
        <span class="vcard__brand">${c.marca}</span>
        <h3 class="vcard__title">${c.modelo}</h3>
        <p class="vcard__meta">${c.ano} · ${kmFmt(c.km)} · ${c.combustivel}</p>
        <div class="vcard__price"><b>${brl(c.preco)}</b>${c.fipe ? `<s>FIPE ${brl(c.fipe)}</s><span class="pill pill--green">−${pct(c.desc, c.fipe)}</span>` : ""}</div>
      </div></article>`).join("");
}

function buildFilters() {
  const tipos = ["todos", ...Object.keys(TIPOS).filter(t => t !== "todos" && E.some(c => t === "premium" ? c.premium : c.tipo === t))];
  $("#types").innerHTML = tipos.map(t => `<button type="button" class="type" data-tipo="${t}" aria-pressed="${t === "todos"}"><svg aria-hidden="true"><use href="#${TIPOS[t].icon}"/></svg><span>${TIPOS[t].nome}</span><small data-tc="${t}"></small></button>`).join("");
  const marcas = [...new Set(E.map(c => c.marca))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  $("#fMarca").innerHTML = '<option value="">Todas as marcas</option>' + marcas.map(m => `<option>${m}</option>`).join("");
  $("#brands").innerHTML = marcas.map(m => `<button type="button" class="chip" data-marca="${m}">${m}</button>`).join("");

  $("#types").addEventListener("click", e => { const b = e.target.closest(".type"); if (!b) return; state.tipo = b.dataset.tipo; render(); });
  $("#brands").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; state.marca = state.marca === b.dataset.marca ? "" : b.dataset.marca; render(); });
  $("#fMarca").addEventListener("change", e => { state.marca = e.target.value; render(); });
  $("#fPreco").addEventListener("change", e => { state.precoMax = +e.target.value || 0; render(); });
  $("#fOrdem").addEventListener("change", e => { state.ordem = e.target.value; render(); });
  $$(".tab").forEach(t => t.addEventListener("click", () => { state.status = t.dataset.status; render(); }));
}

/* ----- assistente: entende o que a pessoa escreve ----- */
const MARCAS = { "volkswagen": ["vw", "volks", "volkswagen"], "chevrolet": ["chevrolet", "chevrolet", "gm", "chev"], "land rover": ["land rover", "landrover", "range", "range rover"], "citroen": ["citroen"], "mercedes-benz": ["mercedes", "mb"] };
const TIPO_WORDS = { suv: ["suv", "suvs", "utilitario"], picape: ["picape", "picapes", "pickup", "pick-up", "caminhonete", "hilux", "s10", "ranger", "strada", "saveiro", "frontier", "l200", "montana", "maverick"], hatch: ["hatch", "hatchs", "compacto", "popular"], seda: ["seda", "sedan", "sedans", "sedas"], moto: ["moto", "motos", "motocicleta", "trail"], minivan: ["minivan", "van", "familia"], premium: ["premium", "luxo", "importado", "blindado", "blindada"] };
const FUEL = { diesel: "Diesel", flex: "Flex", gasolina: "Gasolina", hibrido: "Híbrido", eletrico: "Híbrido" };
function parse(qRaw) {
  let q = " " + norm(qRaw).replace(/[,;]/g, " ") + " ";
  const p = { tipo: null, marca: null, max: 0, min: 0, fuel: null, x4: false, lowKm: false, anoMin: 0, text: [], raw: qRaw.trim() };
  const money = s => { s = s.replace(/\./g, "").replace(",", "."); const m = s.match(/([\d.]+)\s*(mil|k)?/); if (!m) return 0; let v = parseFloat(m[1]); if (m[2] || v < 1000) v *= 1000; return v; };
  q = q.replace(/(ate|abaixo de|menos de|no maximo|max|ate r\$|por ate)\s*r?\$?\s*([\d.,]+\s*(mil|k)?)/g, (_, __, v) => { p.max = money(v); return " "; });
  q = q.replace(/(acima de|mais de|a partir de|minimo)\s*r?\$?\s*([\d.,]+\s*(mil|k)?)/g, (_, __, v) => { p.min = money(v); return " "; });
  q = q.replace(/\b(\d{2,3})\s*(mil|k)\b/g, (_, v) => { p.max = +v * 1000; return " "; });
  q = q.replace(/\b4x4\b|\btracao\b|\boff ?road\b/g, () => { p.x4 = true; return " "; });
  q = q.replace(/\b(pouco|baixa|baixo) ?km\b|\bpouco rodad[oa]\b/g, () => { p.lowKm = true; return " "; });
  q = q.replace(/\b(19[89]\d|20[0-3]\d)\b/g, (_, a) => { p.anoMin = +a; return " "; });
  for (const [f, v] of Object.entries(FUEL)) if (q.includes(" " + f + " ")) { p.fuel = v; q = q.replace(" " + f + " ", " "); }
  const marcasE = [...new Set(E.map(c => c.marca))];
  for (const m of marcasE) { const al = [norm(m), ...(MARCAS[norm(m)] || [])]; for (const a of al) if (q.includes(" " + a + " ")) { p.marca = m; q = q.replace(" " + a + " ", " "); break; } if (p.marca) break; }
  for (const [t, ws] of Object.entries(TIPO_WORDS)) for (const w of ws) if (q.includes(" " + w + " ")) { p.tipo = p.tipo || t; if (!["hilux", "s10", "ranger", "strada", "saveiro", "frontier", "l200", "montana", "maverick"].includes(w)) q = q.replace(" " + w + " ", " "); }
  const stop = ["quero", "procuro", "busco", "um", "uma", "de", "do", "da", "com", "para", "pra", "carro", "carros", "o", "a", "e", "tem", "voces", "vcs", "algum", "alguma", "r$", "reais", "preco", "barato", "barata", "mais", "ate", "no", "na", "em"];
  p.text = q.split(/\s+/).filter(w => w && w.length > 1 && !stop.includes(w));
  return p;
}
function matches(c, p, ignoreText) {
  if (!p) return true;
  if (p.tipo && !(p.tipo === "premium" ? c.premium : c.tipo === p.tipo)) return false;
  if (p.marca && c.marca !== p.marca) return false;
  if (p.max && c.preco > p.max) return false;
  if (p.min && c.preco < p.min) return false;
  if (p.fuel && c.combustivel !== p.fuel) return false;
  if (p.x4 && !/4x4/i.test(c.versao + c.modelo)) return false;
  if (p.lowKm && !(c.km != null && c.km <= 70000)) return false;
  if (p.anoMin && c.anoMod < p.anoMin) return false;
  if (!ignoreText && p.text.length) { const hay = norm(`${c.marca} ${c.modelo} ${c.versao} ${c.obs}`); if (!p.text.every(w => hay.includes(w))) return false; }
  return true;
}
function baseFilter(c, ignoreStatus) {
  if (!ignoreStatus && state.status !== "todos" && (state.status === "disponivel" ? c.status === "vendido" : c.status !== "vendido")) return false;
  if (state.tipo !== "todos" && !(state.tipo === "premium" ? c.premium : c.tipo === state.tipo)) return false;
  if (state.marca && c.marca !== state.marca) return false;
  if (state.precoMax && c.preco > state.precoMax) return false;
  return true;
}
function sortList(l) {
  const f = { desconto: (a, b) => b.descPct - a.descPct, menor: (a, b) => a.preco - b.preco, maior: (a, b) => b.preco - a.preco, novo: (a, b) => b.anoMod - a.anoMod, km: (a, b) => (a.km ?? 9e9) - (b.km ?? 9e9) }[state.ordem];
  return l.sort((a, b) => (state.status === "todos" ? (a.status === "vendido") - (b.status === "vendido") : 0) || f(a, b));
}

let typeTimer = 0;
function say(text) {
  const el = $("#assistMsg");
  clearInterval(typeTimer);
  if (reduce) { el.textContent = text; return; }
  el.classList.add("is-typing"); el.textContent = ""; let i = 0;
  typeTimer = setInterval(() => { el.textContent = text.slice(0, i += 2); if (i >= text.length) { clearInterval(typeTimer); el.textContent = text; el.classList.remove("is-typing"); } }, 14);
}
function chipsFor(p) {
  if (!p) return "";
  const c = [];
  if (p.tipo) c.push(["tipo", TIPOS[p.tipo].nome]);
  if (p.marca) c.push(["marca", p.marca]);
  if (p.max) c.push(["max", "até " + brl(p.max)]);
  if (p.min) c.push(["min", "a partir de " + brl(p.min)]);
  if (p.fuel) c.push(["fuel", p.fuel]);
  if (p.x4) c.push(["x4", "4x4"]);
  if (p.lowKm) c.push(["lowKm", "até 70 mil km"]);
  if (p.anoMin) c.push(["anoMin", p.anoMin + " ou mais novo"]);
  p.text.forEach(t => c.push(["text:" + t, "“" + t + "”"]));
  return c.map(([k, l]) => `<button type="button" class="chip chip--parsed" data-k="${k}" aria-label="Remover filtro ${l}">${l}</button>`).join("");
}

function render() {
  const p = state.parsed;
  // abas, tipos, marcas
  $$(".tab").forEach(t => t.setAttribute("aria-selected", t.dataset.status === state.status));
  $$(".type").forEach(t => t.setAttribute("aria-pressed", t.dataset.tipo === state.tipo));
  $$("#brands .chip").forEach(b => b.classList.toggle("chip--on", b.dataset.marca === state.marca));
  $("#fMarca").value = state.marca;
  const cnt = s => E.filter(c => (s === "todos" || (s === "disponivel" ? c.status !== "vendido" : c.status === "vendido")) && matches(c, p)).length;
  $("#cDisp").textContent = cnt("disponivel"); $("#cVend").textContent = cnt("vendido"); $("#cTodos").textContent = cnt("todos");
  const inStatus = c => state.status === "todos" || (state.status === "disponivel" ? c.status !== "vendido" : c.status === "vendido");
  $$("[data-tc]").forEach(s => { const t = s.dataset.tc; const n = E.filter(c => inStatus(c) && (t === "todos" || (t === "premium" ? c.premium : c.tipo === t)) && (!state.marca || c.marca === state.marca)).length; s.textContent = n ? n + (n > 1 ? " veículos" : " veículo") : "—"; });

  let list = sortList(E.filter(c => baseFilter(c) && matches(c, p)));
  let note = "";
  if (!list.length && p && p.text.length) {
    const alt = sortList(E.filter(c => baseFilter(c) && matches(c, p, true)));
    if (alt.length) { list = alt; note = "alt"; }
  }
  $("#grid").innerHTML = list.map(cardHtml).join("");
  $("#empty").hidden = !!list.length;
  const busca = p?.raw || [state.tipo !== "todos" ? TIPOS[state.tipo].nome : "", state.marca].filter(Boolean).join(" ") || "um seminovo para repasse";
  $("#emptyWa").href = waLink("encomenda", { busca });
  $("#result").innerHTML = list.length ? `<b>${list.length}</b> ${list.length > 1 ? "veículos" : "veículo"} ${state.status === "vendido" ? "já repassados" : state.status === "disponivel" ? "disponíveis" : "no total"}${note ? " parecidos com a sua busca" : ""}` : "";
  observeSold();
  return { list, note };
}

function assistant() {
  const inp = $("#q"); let t = 0, said = "";
  const run = () => {
    const v = inp.value.trim();
    state.parsed = v ? parse(v) : null;
    $("#assistChips").innerHTML = chipsFor(state.parsed);
    const before = state.status;
    let { list, note } = render();
    let msg;
    if (!v) msg = "Oi! Me diz o que você procura e eu filtro o estoque pra você.";
    else if (!list.length) {
      const other = E.filter(c => matches(c, state.parsed) && baseFilter(c, true));
      if (state.status === "disponivel" && other.length) msg = `Esse perfil já foi repassado (${other.length} no histórico). Quer que a equipe avise quando entrar outro? Toque em “Encomendar”.`;
      else msg = `Não tenho “${v}” no pátio agora. O estoque gira toda semana: posso pedir para a equipe procurar pra você.`;
    } else if (note === "alt") {
      msg = `Não achei “${state.parsed.text.join(" ")}” agora, mas separei ${list.length} ${list.length > 1 ? "opções parecidas" : "opção parecida"} com o resto da sua busca.`;
    } else {
      const best = list.filter(c => c.fipe).sort((a, b) => b.descPct - a.descPct)[0];
      msg = `Achei ${list.length} ${list.length > 1 ? "veículos" : "veículo"}.` + (best ? ` O de maior margem é o ${nomeCarro(best)}: −${pct(best.desc, best.fipe)} da FIPE.` : "") + (before === "disponivel" && list.every(c => c.status === "vendido") ? "" : "");
    }
    if (msg !== said) { said = msg; say(msg); }
  };
  inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(run, 280); });
  inp.addEventListener("focus", () => { if (!inp.value) say("Pode escrever do seu jeito: marca, tipo, combustível, “até 80 mil”, “4x4”…"); }, { once: true });
  $("#assistChips").addEventListener("click", e => {
    const b = e.target.closest("[data-k]"); if (!b) return;
    const k = b.dataset.k, p = state.parsed; if (!p) return;
    // remove o termo correspondente do texto digitado
    const map = { tipo: TIPO_WORDS[p.tipo] || [], marca: [norm(p.marca || ""), ...(MARCAS[norm(p.marca || "")] || [])], fuel: Object.keys(FUEL).filter(f => FUEL[f] === p.fuel), x4: ["4x4", "tracao", "off road", "offroad"] };
    let v = norm(inp.value);
    if (k.startsWith("text:")) v = v.replace(new RegExp("\\b" + k.slice(5) + "\\b"), "");
    else if (k === "max") v = v.replace(/(ate|abaixo de|menos de|no maximo|max|por ate)?\s*r?\$?\s*[\d.,]+\s*(mil|k)?/, "");
    else if (k === "min") v = v.replace(/(acima de|mais de|a partir de|minimo)\s*r?\$?\s*[\d.,]+\s*(mil|k)?/, "");
    else if (k === "lowKm") v = v.replace(/(pouco|baixa|baixo) ?km|pouco rodad[oa]/, "");
    else if (k === "anoMin") v = v.replace(String(p.anoMin), "");
    else (map[k] || []).some(w => { const r = new RegExp("\\b" + w + "\\b"); if (r.test(v)) { v = v.replace(r, ""); return true; } });
    inp.value = v.replace(/\s+/g, " ").trim(); run(); inp.focus();
  });
}

/* ----- vendidos (prova social) ----- */
let soldIO;
function observeSold() {
  soldIO = soldIO || new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-seen"); soldIO.unobserve(en.target); } }), { threshold: .5 });
  $$(".card.is-sold:not(.is-seen)").forEach(c => soldIO.observe(c));
}
function soldBlock() {
  const s = E.filter(c => c.status === "vendido" && c.fipe).sort((a, b) => b.descPct - a.descPct);
  $("#soldRail").innerHTML = s.map(c => `<article class="scard" data-open="${c.id}" tabindex="0" role="button" aria-label="Ver ${nomeCarro(c)}"><img loading="lazy" src="${c.foto}" alt="${nomeCarro(c)}" width="960" height="581"><span class="stamp">VENDIDO</span><div><b>${nomeCarro(c)}</b><span>−${pct(c.desc, c.fipe)} da FIPE</span></div></article>`).join("");
  const avg = s.reduce((a, c) => a + c.descPct, 0) / (s.length || 1), sum = s.reduce((a, c) => a + c.desc, 0);
  const io = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return; io.disconnect();
    const t0 = performance.now(), D = reduce ? 1 : 1500;
    (function step(t) { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 4);
      $("#stSold").textContent = Math.round(s.length * e);
      $("#stAvg").textContent = (avg * 100 * e).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%";
      $("#stSum").textContent = brl(sum * e); if (k < 1) requestAnimationFrame(step); })(t0);
  }, { threshold: .4 });
  io.observe($(".stats"));
}

/* ----- modal de detalhes ----- */
function modal() {
  const dlg = $("#modal"); let cur;
  function open(id) {
    const c = byId(id); if (!c) return; cur = c;
    $("#mImg").src = c.foto; $("#mImg").alt = `${nomeCarro(c)} ${c.ano}`;
    $("#mBrand").textContent = c.marca + (c.status === "vendido" ? " · já repassado" : c.status === "disponivel" ? " · disponível" : "");
    $("#mTitle").textContent = c.modelo; $("#mVer").textContent = c.versao;
    $("#mSpecs").innerHTML = [["Ano", c.ano], ["Km", kmFmt(c.km)], ["Combustível", c.combustivel], ["Tipo", TIPOS[c.tipo]?.nome || c.tipo]].map(([a, b]) => `<li>${a}<b>${b}</b></li>`).join("");
    $("#mPrice").innerHTML = `<b>${brl(c.preco)}</b>${c.fipe ? `<s>FIPE ${brl(c.fipe)}</s><span class="pill pill--green">${brl(c.desc)} abaixo · −${pct(c.desc, c.fipe)}</span>` : ""}`;
    const sold = c.status === "vendido";
    $("#mWa").href = waLink(sold ? "vendido" : "carro", carroDados(c)); $("#mWa span").textContent = sold ? "Quero um parecido" : "Quero esse carro";
    $("#mWa").target = "_blank"; $("#mWa").rel = "noopener";
    dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  }
  document.addEventListener("click", e => {
    const o = e.target.closest("[data-open]"); if (o) { e.preventDefault(); open(o.dataset.open); }
    const s = e.target.closest("[data-sim]"); if (s) { Sim.pick(s.dataset.sim); $("#simulador").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }
  });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-open][role=button]")) { e.preventDefault(); open(e.target.dataset.open); } });
  $("#mClose").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  $("#mSim").addEventListener("click", () => { dlg.close(); Sim.pick(cur.id); $("#simulador").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });
}

/* =========================================================
   SIMULADOR DE MARGEM (velocímetro)
   ========================================================= */
const Sim = (() => {
  let sel, prep, sell, car;
  const setFill = r => r.style.setProperty("--fill", ((r.value - r.min) / (r.max - r.min) * 100) + "%");
  function calc() {
    const buy = car.preco, p = +prep.value, v = +sell.value, cost = buy + p, m = v - cost, mp = m / cost;
    $("#simBuy").textContent = brl(buy); $("#simPrepOut").textContent = brl(p); $("#simSellOut").textContent = brl(v);
    setFill(prep); setFill(sell);
    $("#simMargin").textContent = brl(m);
    $("#simPct").textContent = (mp * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "% sobre o custo";
    const k = Math.max(0, Math.min(1, (mp + .1) / .6));
    $("#gNeedle").style.transform = `rotate(${-90 + k * 180}deg)`;
    $("#gArcPath").style.strokeDashoffset = 100 - k * 100;
    $(".gauge").classList.toggle("is-neg", m < 0);
    const tip = m < 0 ? "Nessa conta você perde dinheiro. Reveja a preparação ou o preço de revenda."
      : v > (car.fipe || Infinity) ? "Atenção: a revenda passou da FIPE. Pode demorar mais para girar."
      : mp >= .25 ? "Margem forte. Carro assim costuma sair rápido do pátio da Inter."
      : mp >= .1 ? "Margem saudável para repasse. Negocie a preparação para subir ainda mais."
      : "Margem apertada. Vale conferir o custo de preparação antes de fechar.";
    $("#simTip").textContent = tip;
    $("#simWa").href = waLink("simulador", { carro: nomeCarro(car), ano: car.ano, compra: brl(buy), prep: brl(p), venda: brl(v), margem: brl(m), pct: (mp * 100).toFixed(1).replace(".", ",") + "%" });
  }
  function pick(id) {
    car = byId(id) || car; sel.value = car.id;
    sell.max = Math.ceil(Math.max(car.fipe || car.preco * 1.4, car.preco * 1.5) / 1000) * 1000;
    sell.min = Math.floor(car.preco * .8 / 1000) * 1000;
    sell.value = car.fipe ? Math.round(car.fipe * .97 / 500) * 500 : Math.round(car.preco * 1.25 / 500) * 500;
    prep.max = Math.max(10000, Math.round(car.preco * .15 / 1000) * 1000);
    prep.value = Math.round(car.preco * .04 / 250) * 250;
    calc();
  }
  function init() {
    sel = $("#simCar"); prep = $("#simPrep"); sell = $("#simSell");
    const avail = E.filter(c => c.status !== "vendido"), sold = E.filter(c => c.status === "vendido");
    sel.innerHTML = `<optgroup label="Disponíveis">${avail.map(c => `<option value="${c.id}">${nomeCarro(c)} · ${c.ano} · ${brl(c.preco)}</option>`).join("")}</optgroup>` +
      `<optgroup label="Já repassados (para comparar)">${sold.map(c => `<option value="${c.id}">${nomeCarro(c)} · ${c.ano} · ${brl(c.preco)}</option>`).join("")}</optgroup>`;
    const ticks = $("#gTicks"); let h = "";
    for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI, r1 = 100, r2 = i % 3 ? 94 : 88; h += `<line x1="${150 + Math.cos(a) * r1}" y1="${160 + Math.sin(a) * r1}" x2="${150 + Math.cos(a) * r2}" y2="${160 + Math.sin(a) * r2}"/>`; }
    ticks.innerHTML = h;
    sel.addEventListener("change", () => pick(sel.value));
    [prep, sell].forEach(r => r.addEventListener("input", calc));
    $("#simWa").target = "_blank"; $("#simWa").rel = "noopener";
    pick((avail.sort((a, b) => b.descPct - a.descPct)[0] || E[0]).id);
  }
  return { init, pick };
})();

/* =========================================================
   VENDER MEU CARRO (formulário que monta a mensagem)
   ========================================================= */
function sellForm() {
  const f = $("#sellForm"), placa = $("#sPlaca"), ano = $("#sAno"), km = $("#sKm"), plate = $(".plate"), view = $("#plateView"), hint = $("#sellHint");
  const get = () => ({ placa: placa.value || "—", modelo: $("#sModelo").value.trim() || "—", ano: ano.value || "—", km: km.value ? km.value + " km" : "—", nome: $("#sNome").value.trim() || "—" });
  const preview = () => { $("#sellPreview").textContent = fill(CONFIG.msg.vender, get()) + "\n" + CONFIG.assinatura; };
  placa.addEventListener("input", () => {
    let v = placa.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
    placa.value = v;
    view.textContent = (v + "_______").slice(0, 7);
    const ok = /^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(v);
    plate.classList.toggle("is-ok", ok);
    plate.classList.remove("is-bump"); void plate.offsetWidth; plate.classList.add("is-bump");
    hint.textContent = !v ? "Comece pela placa: eu já formato pra você." : ok ? (/[A-Z]/.test(v[4]) ? "Placa Mercosul reconhecida. Agora, marca e modelo." : "Placa no padrão antigo reconhecida. Agora, marca e modelo.") : `Faltam ${Math.max(0, 7 - v.length)} caracteres na placa.`;
    preview();
  });
  $("#sModelo").addEventListener("input", e => {
    const v = norm(e.target.value); const m = E.find(c => v.length > 2 && norm(c.modelo).split(" ")[0] && v.includes(norm(c.modelo).split(" ")[0]));
    hint.textContent = m ? `Boa! Já repassamos ${nomeCarro(m)} por aqui: a avaliação tende a ser rápida.` : v ? "Pode colocar a versão também, ajuda na avaliação." : "";
    preview();
  });
  ano.addEventListener("input", () => { let v = ano.value.replace(/\D/g, "").slice(0, 8); ano.value = v.length > 4 ? v.slice(0, 4) + "/" + v.slice(4) : v; if (v.length === 4) hint.textContent = "Ano de fabricação/modelo, ex.: 2020/2021."; preview(); });
  km.addEventListener("input", () => { const v = km.value.replace(/\D/g, "").slice(0, 7); km.value = v ? (+v).toLocaleString("pt-BR") : ""; if (+v > 150000) hint.textContent = "Km alta não é problema: no repasse, tudo vira conta."; preview(); });
  $("#sNome").addEventListener("input", preview);
  f.addEventListener("submit", e => {
    e.preventDefault();
    if (!/^[A-Z]{3}-?\d[A-Z0-9]\d{2}$/.test(placa.value)) { hint.textContent = "Confira a placa antes de enviar, por favor."; placa.focus(); return; }
    openWa(waLink("vender", get(), CONFIG.whatsappVenda), "vender");
  });
  preview();
}

/* homenagem opcional */
function tribute() {
  const h = CONFIG.homenagem; if (!h.ativo) return;
  const s = $("#homenagem"); s.hidden = false;
  s.innerHTML = `<div class="tribute__card">${h.foto ? `<img src="${h.foto}" alt="${h.nome}" loading="lazy">` : ""}<p class="eyebrow">Em memória</p><h3 class="h3">${h.nome}</h3><p>${h.texto}</p></div>`;
}

/* ---------------- start ---------------- */
wireLinks();
showcase();
buildFilters();
render();
assistant();
soldBlock();
modal();
Sim.init();
sellForm();
tribute();
scrollFx();
hero();
