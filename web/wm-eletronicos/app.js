/* =========================================================
   CONFIG — edite aqui números, links, mensagens e preços.
   Toda mensagem de WhatsApp termina com "(Vim pelo site)".
   ========================================================= */
const CONFIG = {
  // Somente números: 55 + DDD + número. ⚠️ CONFIRMAR COM O CLIENTE (não aparece nos prints)
  whatsappPrincipal: "5581900000000",
  whatsappAtacado: "5581900000000",

  instagram: "https://www.instagram.com/wmeletronicosevelly/",
  mapa: "https://www.google.com/maps/search/?api=1&query=Rua+das+Cal%C3%A7adas%2C+246%2C+Recife+-+PE",
  email: "", // ⚠️ o perfil tem botão "Email", mas o endereço não aparece nos prints. Deixe vazio para esconder.

  horario: "consulte os horários", // ex.: "8h às 17h" — ⚠️ CONFIRMAR
  atacadoMinimo: 10,               // ⚠️ CONFIRMAR (aparece pequeno num cartaz da loja)

  mensagens: {
    topo: "Olá, WM Eletrônicos! Quero saber mais sobre os produtos.",
    hero: "Olá, WM Eletrônicos! Vi a loja no site e quero fazer um pedido.",
    visita: "Olá! Estou indo na loja da Rua das Calçadas. Vocês podem separar um pedido pra mim?",
    final: "Olá! Vi os produtos no site e quero saber disponibilidade e preço.",
    atacadoFinal: "Olá! Quero comprar no atacado para revender. Podem me mandar a lista de preços?",
    produto: "Olá! Tenho interesse em: {produto}. Tem disponível? Qual o valor?",
    destaque: "Olá! Quero ver as novidades de {categoria}."
  },
  assinatura: "(Vim pelo site)"
};

/* Produtos da vitrine — foto, categoria e o que aparece nos posts.
   precoAtacado / precoVarejo: só preencha com valores confirmados. */
const PRODUTOS = [
  { nome: "Fone Bluetooth Kaidi", cat: "audio", img: "fone-kaidi", tags: ["Bluetooth", "Over-ear", "Prata"], selo: "Destaque" },
  { nome: "Headphone com estojo", cat: "audio", img: "fone-estojo", tags: ["Bluetooth", "Estojo incluso", "Dourado"] },
  { nome: "Headset Gamer Rosa Lehmox LEY-2303", cat: "audio", img: "headset-rosa", tags: ["Iluminação RGB", "Microfone flexível", "USB + 3,5 mm"] },
  { nome: "Headphone Hrebos Premium", cat: "audio", img: "headphone-hrebos", tags: ["Acabamento prateado", "Almofadas em tecido"] },
  { nome: "Fone sem fio Kuromi MA-9", cat: "audio kids", img: "fone-kuromi", tags: ["Luz LED", "Almofadas macias"] },
  { nome: "Abafador de ruídos infantil Lehmox", cat: "kids", img: "abafador-verde", tags: ["Até 32 dB*", "Ajustável", "Almofadas confortáveis"], nota: "*Conforme embalagem" },
  { nome: "Câmera infantil", cat: "kids imagem", img: "camera-infantil", tags: ["Várias cores", "Recarregável"], precoAtacado: 70, precoVarejo: 85, selo: "Atacado" },
  { nome: "Copos térmicos com alça", cat: "termicos", img: "copo-atacado", tags: ["Com canudo", "Várias cores"], precoAtacado: 30, precoVarejo: 40, selo: "Mais vendido" },
  { nome: "Copo térmico 1200 ml", cat: "termicos", img: "copo-1200", tags: ["1200 ml", "Com alça e canudo"] },
  { nome: "Copo térmico 360 ml", cat: "termicos", img: "copo-360", tags: ["360 ml", "10 cores"] },
  { nome: "Garrafa térmica 750 ml", cat: "termicos", img: "garrafa-750", tags: ["750 ml", "Branca, rosa e verde"] },
  { nome: "Projetor portátil", cat: "imagem", img: "projetor", tags: ["Portátil", "Para filmes e jogos"] }
];

/* Destaques do Instagram viram categorias do site */
const DESTAQUES = [
  { id: "festividades", nome: "Festividades", foto: "dest-festividades", icone: "party",
    texto: "Natal, Halloween, Dia das Crianças: a loja entra no clima e as promoções também. Presentes para todos os bolsos.",
    fotos: ["copos-natal", "equipe-festa"] },
  { id: "portateis", nome: "Portáteis", foto: "dest-portateis", icone: "battery",
    texto: "Carregadores portáteis (power banks) para o dia inteiro fora de casa. Para você e para revender.",
    fotos: [] },
  { id: "relogios", nome: "Relógios", foto: "dest-relogios", icone: "watch",
    texto: "Relógios inteligentes e acessórios. Peça as fotos e os modelos do dia no WhatsApp.",
    fotos: [] },
  { id: "carregadores", nome: "Carregadores", foto: "dest-carregadores", icone: "plug",
    texto: "Carregadores de tomada, cabos USB-C, Lightning e carregamento rápido.",
    fotos: [] },
  { id: "caixas", nome: "Caixas de som", foto: null, icone: "speaker",
    texto: "Caixas de som Bluetooth de vários tamanhos, para festa, carro e dia a dia.",
    fotos: [] }
];

const ICONES = {
  party: '<path d="M4 20 9 7l8 8-13 5Z"/><path d="M14 4v2M19 9h2M17 6l1.5-1.5M12 8c1-2 3-3 4-2"/>',
  battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2M8 10l-2 3h4l-2 3"/>',
  watch: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6V3h6v3M9 18v3h6v-3M12 10v2l1.5 1.5"/>',
  plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0V8ZM12 17v4"/>',
  speaker: '<rect x="6" y="3" width="12" height="18" rx="3"/><circle cx="12" cy="14" r="3.5"/><circle cx="12" cy="7" r="1"/>'
};

/* ========================================================= */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function waLink(qual, texto) {
  const numero = qual === "atacado" ? CONFIG.whatsappAtacado : CONFIG.whatsappPrincipal;
  const msg = `${texto.trim()}\n\n${CONFIG.assinatura}`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(msg)}`;
}

/* Liga todos os botões [data-wa] e links [data-link] */
function ligarLinks(root = document) {
  $$("[data-wa]", root).forEach(a => {
    const texto = a.dataset.text || CONFIG.mensagens[a.dataset.msg] || CONFIG.mensagens.topo;
    a.href = waLink(a.dataset.wa, texto);
    a.target = "_blank";
    a.rel = "noopener";
  });
  $$("[data-link]", root).forEach(a => {
    const k = a.dataset.link;
    if (k === "email") a.href = CONFIG.email ? `mailto:${CONFIG.email}` : "#";
    else a.href = CONFIG[k];
  });
  if (!CONFIG.email) $$("[data-only='email']").forEach(el => el.remove());
  $$("[data-cfg]").forEach(el => { el.textContent = CONFIG[el.dataset.cfg]; });
}

/* ---------- Vitrine ---------- */
function montarVitrine() {
  const grid = $("#grid");
  grid.innerHTML = PRODUTOS.map((p, i) => {
    const precos = p.precoAtacado ? `
      <div class="card__price">
        <span class="price price--atac"><small>ATACADO</small>${brl(p.precoAtacado)}</span>
        <span class="price price--var"><small>VAREJO</small>${brl(p.precoVarejo)}</span>
      </div>` : "";
    return `
    <article class="card reveal" data-cat="${p.cat}" style="transition-delay:${(i % 4) * 60}ms">
      ${p.selo ? `<span class="card__badge">${p.selo}</span>` : ""}
      <div class="card__img"><img src="assets/${p.img}.webp" alt="${p.nome}" loading="lazy" width="600" height="600"></div>
      <div class="card__body">
        <h3>${p.nome}</h3>
        <ul class="card__tags">${p.tags.map(t => `<li>${t}</li>`).join("")}</ul>
        ${precos}
        <a class="btn btn--wa" data-wa="principal" data-text="${CONFIG.mensagens.produto.replace("{produto}", p.nome)}" href="#">
          <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg> Quero esse
        </a>
      </div>
    </article>`;
  }).join("");

  $$(".chip-btn").forEach(b => b.addEventListener("click", () => {
    $$(".chip-btn").forEach(x => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-selected", x === b); });
    const f = b.dataset.filter;
    $$(".card", grid).forEach(c => c.classList.toggle("is-hidden", f !== "todos" && !c.dataset.cat.split(" ").includes(f)));
  }));
}

/* ---------- Destaques ---------- */
function montarDestaques() {
  const rings = $(".rings"), panel = $("#ring-panel");
  rings.innerHTML = DESTAQUES.map((d, i) => `
    <button class="ring" role="tab" aria-selected="${i === 0}" aria-controls="ring-panel" data-id="${d.id}">
      <span class="ring__disc"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONES[d.icone]}</svg></span></span>
      ${d.nome}
    </button>`).join("");

  const mostrar = d => {
    const midia = [d.foto ? `<img class="round" src="assets/${d.foto}.webp" alt="Capa do destaque ${d.nome} no Instagram" loading="lazy">` : "",
      ...d.fotos.map(f => `<img src="assets/${f}.webp" alt="" loading="lazy">`)].filter(Boolean).slice(0, 2).join("");
    panel.innerHTML = `
      <div>
        <h3>${d.nome}</h3>
        <p>${d.texto}</p>
        <a class="btn btn--gold" data-wa="principal" data-text="${CONFIG.mensagens.destaque.replace("{categoria}", d.nome.toLowerCase())}" href="#">Ver novidades de ${d.nome.toLowerCase()}</a>
      </div>
      <div class="ring-panel__media">${midia}</div>`;
    ligarLinks(panel);
    panel.classList.remove("is-swap"); void panel.offsetWidth; panel.classList.add("is-swap");
  };
  $$(".ring", rings).forEach(r => r.addEventListener("click", () => {
    $$(".ring", rings).forEach(x => x.setAttribute("aria-selected", x === r));
    mostrar(DESTAQUES.find(d => d.id === r.dataset.id));
  }));
  mostrar(DESTAQUES[0]);
}

/* ---------- Chave LOJA ON ---------- */
function chaveLoja() {
  const hero = $(".hero"), sw = $(".power__switch"), hint = $(".power__hint");
  let mexeu = false;
  const set = on => {
    hero.dataset.power = on ? "on" : "off";
    sw.setAttribute("aria-checked", on);
    sw.setAttribute("aria-label", on ? "Desligar a loja" : "Ligar a loja");
    hint.textContent = on ? "Loja ligada! Agora é só chamar 💚" : "Desligou? A gente nunca desliga. Liga de novo 👉";
    if (on && navigator.vibrate && mexeu) navigator.vibrate(18);
  };
  sw.addEventListener("click", () => { mexeu = true; set(sw.getAttribute("aria-checked") !== "true"); });
  if (reduz) set(true);
  else setTimeout(() => { if (!mexeu) set(true); }, 2600); // liga sozinha se ninguém mexer
}

/* ---------- Montador de pedido de atacado ---------- */
function montador() {
  const itens = PRODUTOS.filter(p => p.precoAtacado);
  const qtd = Object.fromEntries(itens.map(p => [p.nome, 0]));
  const box = $("#builder-items");
  box.innerHTML = itens.map((p, i) => `
    <div class="builder__row">
      <div class="item__name">${p.nome}<small>Atacado ${brl(p.precoAtacado)} · Varejo ${brl(p.precoVarejo)}</small></div>
      <div class="stepper">
        <button type="button" data-i="${i}" data-d="-1" aria-label="Menos ${p.nome}">−</button>
        <output id="q${i}" aria-live="polite">0</output>
        <button type="button" data-i="${i}" data-d="1" aria-label="Mais ${p.nome}">+</button>
      </div>
    </div>`).join("");
  $$(".builder__status b").forEach(b => b.textContent = CONFIG.atacadoMinimo);

  const atualizar = () => {
    let total = 0, varejo = 0, atacado = 0;
    itens.forEach((p, i) => {
      const q = qtd[p.nome]; total += q; varejo += q * p.precoVarejo; atacado += q * p.precoAtacado;
      $("#q" + i).textContent = q;
    });
    const ok = total >= CONFIG.atacadoMinimo;
    animarValor($("#t-varejo"), varejo);
    animarValor($("#t-atacado"), ok ? atacado : varejo);
    animarValor($("#t-economia"), ok ? varejo - atacado : 0);
    $("#meter-fill").style.width = Math.min(100, (total / CONFIG.atacadoMinimo) * 100) + "%";
    const falta = CONFIG.atacadoMinimo - total;
    $("#builder-status").innerHTML = ok
      ? `⚡ Atacado liberado! <b>${total} peças</b>, economia de <b>${brl(varejo - atacado)}</b>.`
      : total === 0 ? `Escolha pelo menos <b>${CONFIG.atacadoMinimo}</b> peças para liberar o atacado.`
      : `Faltam <b>${falta}</b> ${falta === 1 ? "peça" : "peças"} para o preço de atacado.`;
  };
  box.addEventListener("click", e => {
    const b = e.target.closest("button[data-i]"); if (!b) return;
    const p = itens[+b.dataset.i];
    qtd[p.nome] = Math.max(0, Math.min(999, qtd[p.nome] + +b.dataset.d));
    atualizar();
  });
  atualizar();

  $("#form-atacado").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, err = $("#form-error");
    const nome = f.nome.value.trim(), cidade = f.cidade.value.trim();
    if (!nome || !cidade) { err.textContent = "Preencha seu nome e sua cidade."; (nome ? f.cidade : f.nome).focus(); return; }
    err.textContent = "";
    const linhas = itens.filter(p => qtd[p.nome] > 0).map(p => `• ${qtd[p.nome]}x ${p.nome}`);
    const msg = [
      `Olá! Sou ${nome}, de ${cidade}, e quero comprar no atacado.`,
      `Vendo em: ${f.canal.value}.`,
      linhas.length ? `Meu pedido:\n${linhas.join("\n")}` : "Ainda não escolhi as quantidades, quero a lista de preços.",
      f.extra.value.trim() ? `Também procuro: ${f.extra.value.trim()}.` : ""
    ].filter(Boolean).join("\n");
    window.open(waLink("atacado", msg), "_blank", "noopener");
    toast("Abrindo o WhatsApp do atacado…");
  });
}

function animarValor(el, alvo) {
  const de = el._v || 0; el._v = alvo;
  if (reduz) { el.textContent = brl(alvo); return; }
  const t0 = performance.now(), dur = 450;
  const passo = t => {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = brl(de + (alvo - de) * e);
    if (k < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

/* ---------- Contadores ---------- */
function contadores() {
  const fmt = (v, dec) => v.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const rodar = el => {
    const alvo = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || "";
    if (reduz) { el.textContent = fmt(alvo, dec) + suf; return; }
    const t0 = performance.now(), dur = 1600;
    const passo = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = fmt(alvo * e, dec) + suf;
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { rodar(en.target); io.unobserve(en.target); } }), { threshold: .5 });
  $$("[data-count]").forEach(el => io.observe(el));
}

/* ---------- Revelar ao rolar ---------- */
function revelar() {
  const els = $$(".reveal");
  if (reduz || !("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("is-in")); return; }
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: .08 });
  els.forEach(e => io.observe(e));
}

/* ---------- Topo, bateria e barra fixa ---------- */
function rolagem() {
  const top = $(".topbar"), bat = $(".battery"), pct = $(".battery__pct"), dock = $(".dock");
  let pend = false;
  const upd = () => {
    pend = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    const p = Math.round(Math.min(1, y / Math.max(1, max)) * 100);
    bat.style.setProperty("--p", p + "%"); pct.textContent = p + "%";
    top.classList.toggle("is-solid", y > 40);
    dock.classList.toggle("is-on", y > innerHeight * 0.5);
  };
  addEventListener("scroll", () => { if (!pend) { pend = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
}

function toast(txt) {
  const t = $("#toast"); t.textContent = txt; t.classList.add("is-on");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("is-on"), 2400);
}

document.addEventListener("DOMContentLoaded", () => {
  montarVitrine();
  montarDestaques();
  montador();
  ligarLinks();
  chaveLoja();
  contadores();
  revelar();
  rolagem();
  $("#ano").textContent = new Date().getFullYear();
});
