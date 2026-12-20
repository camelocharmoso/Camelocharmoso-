// V2 "real": as mesmas 3 artes, agora com fotos de verdade (Unsplash) no lugar das ilustrações.
// node real.js  → feed/v2-real/*.png
// Créditos das fotos: ver LEIA-ME.md.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { C, FONT, simbolo, logoH } = require('./marca');
const { POSTS } = require('./feed');

const W = 1080, H = 1440, M = 80, BAR_Y = 1262, NODE_X = 1000;
const D = __dirname, ST = path.join(D, 'stock'), OUT = path.join(D, '..', 'feed', 'v2-real');
const url = (f) => 'file://' + path.join(ST, f);

// ---------- tela do celular (vai ser "colada" na foto da mão) ----------
function telaKit() {
  const stat = (n, l) => `<div style="flex:1;background:#fff;border-radius:14px;padding:12px 4px;text-align:center">
      <div style="font:900 27px ${FONT.display};color:${C.ink};letter-spacing:-.02em">${n}</div>
      <div style="font:600 13px ${FONT.text};color:#6b6a70;margin-top:2px">${l}</div></div>`;
  const chip = (t) => `<span style="padding:6px 12px;border-radius:99px;background:${C.ink};color:${C.paper};font:700 14px ${FONT.text}">${t}</span>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0}</style></head><body>
  <div id="t" style="position:relative;width:360px;height:818px;overflow:hidden;background:${C.paper};font-family:${FONT.text}">
    <div style="height:300px;background:url('${url('01-filmagem-show.jpg')}') center 35%/cover"></div>
    <div style="position:absolute;inset:0 0 auto;height:300px;background:linear-gradient(180deg,rgba(0,0,0,.35),transparent 40%)"></div>
    <div style="position:absolute;left:22px;right:22px;top:14px;display:flex;justify-content:space-between;font:700 15px ${FONT.text};color:#fff"><span>22:02</span><span>5G ▮</span></div>
    <span style="position:absolute;left:16px;right:16px;top:46px;padding:8px 0;text-align:center;border-radius:12px;background:rgba(255,255,255,.82);font:700 14px ${FONT.mono};color:${C.ink}">feedmaker.site/bia</span>
    <div style="position:absolute;left:22px;top:236px;width:110px;height:110px;border-radius:50%;border:6px solid ${C.paper};background:linear-gradient(150deg,${C.violet},${C.rec});display:grid;place-items:center;font:900 38px ${FONT.display};color:#fff">BT</div>
    <div style="padding:60px 22px 0">
      <div style="font:900 32px ${FONT.display};color:${C.ink};letter-spacing:-.02em">Bia Torres</div>
      <div style="font:600 16px ${FONT.text};color:#6b6a70">@bia.lifestyle · Recife</div>
      <div style="display:flex;gap:7px;margin-top:16px">${stat('248K', 'seguidores')}${stat('6,2%', 'engajam.')}${stat('1,1M', 'alcance')}</div>
      <div style="display:flex;gap:7px;margin-top:14px">${chip('Reels')}${chip('Stories')}${chip('TikTok')}</div>
      <div style="margin-top:16px;padding:15px;border-radius:14px;background:${C.volt};text-align:center;font:900 19px ${FONT.display};color:${C.ink}">VER PACOTES →</div>
      <div style="margin-top:12px;padding:13px;border-radius:14px;border:2px solid ${C.ink};text-align:center;font:800 16px ${FONT.text};color:${C.ink}">Marcas que já confiaram</div>
    </div>
    <i style="position:absolute;left:50%;bottom:10px;transform:translateX(-50%);width:120px;height:5px;border-radius:3px;background:rgba(11,11,13,.5)"></i>
  </div></body></html>`;
}

// ---------- camadas por post ----------
const foto = (f, left, top, width, extra = '') =>
  `<img src="${url(f)}" style="position:absolute;left:${left}px;top:${top}px;width:${width}px;${extra}">`;

// sombra de leitura: topo (logo) e base (texto). Tudo abaixo de ~860px é fundo da marca.
const veu = (cor) => `
  <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(11,11,13,.78) 0px, rgba(11,11,13,0) 260px, rgba(11,11,13,0) 600px, rgba(11,11,13,.85) 790px, ${C.ink} 900px)"></div>
  <div style="position:absolute;inset:0;background:${cor};mix-blend-mode:soft-light"></div>`;

function hudCamera() {
  const canto = (p, a, b) => `<i style="position:absolute;${p};width:84px;height:84px;${a}:7px solid ${C.paper};${b}:7px solid ${C.paper}"></i>`;
  return `
  <div style="position:absolute;left:${M}px;top:170px;width:920px;height:600px">
    ${canto('left:0;top:0', 'border-left', 'border-top')}${canto('right:0;top:0', 'border-right', 'border-top')}
    ${canto('left:0;bottom:0', 'border-left', 'border-bottom')}${canto('right:0;bottom:0', 'border-right', 'border-bottom')}
    <div style="position:absolute;left:40px;top:36px;display:flex;align-items:center;gap:14px;font:800 40px ${FONT.mono};color:${C.paper};background:rgba(11,11,13,.55);padding:10px 20px 10px 16px;border-radius:12px">
      <i style="width:28px;height:28px;border-radius:50%;background:${C.rec};box-shadow:0 0 24px ${C.rec}"></i>REC</div>
    <div style="position:absolute;left:0;right:0;top:46px;text-align:center;font:700 34px ${FONT.mono};color:${C.paper};text-shadow:0 2px 10px rgba(0,0,0,.7)">00:00:14:22</div>
    <div style="position:absolute;right:40px;top:36px;font:800 34px ${FONT.mono};color:${C.ink};background:${C.paper};padding:10px 16px;border-radius:12px">4K 60fps</div>
    <div style="position:absolute;left:50%;top:50%;width:70px;height:70px;transform:translate(-50%,-50%)">
      <i style="position:absolute;left:50%;top:0;bottom:0;border-left:3px solid rgba(242,239,230,.8)"></i>
      <i style="position:absolute;top:50%;left:0;right:0;border-top:3px solid rgba(242,239,230,.8)"></i></div>
    <div style="position:absolute;left:300px;top:150px;width:250px;height:250px;border:4px solid ${C.volt};border-radius:8px"></div>
  </div>`;
}

function miniTimeline() {
  const x0 = 110, tw = 780;
  let wave = '';
  for (let i = 0; i < 84; i++) {
    const v = Math.abs(Math.sin(i * 0.37 + 1.2) * 0.6 + Math.sin(i * 1.7 + 2.4) * 0.3 + Math.sin(i * 0.09) * 0.25);
    wave += `<i style="display:block;width:5px;height:${Math.max(4, Math.min(36, v * 36)).toFixed(0)}px;border-radius:3px;background:${C.volt}"></i>`;
  }
  const clip = (x, w, img, pos, label) => `<div style="position:absolute;left:${x}px;width:${w}px;top:0;bottom:0;border-radius:9px;overflow:hidden;background:url('${url(img)}') ${pos}/cover;border:2px solid rgba(242,239,230,.25)">
      <span style="position:absolute;left:8px;top:6px;padding:2px 8px;border-radius:6px;background:rgba(11,11,13,.7);font:700 17px ${FONT.mono};color:${C.paper}">${label}</span></div>`;
  const cap = (x, t) => `<span style="position:absolute;left:${x}px;top:0;padding:6px 12px;border-radius:8px;background:${C.paper};font:800 19px ${FONT.text};color:${C.ink};white-space:nowrap">${t}</span>`;
  const row = (l, top, h, c) => `<div style="position:absolute;left:20px;top:${top}px;height:${h}px;display:flex;align-items:center;font:800 20px ${FONT.mono};color:${C.mute}">${l}</div>
      <div style="position:absolute;left:${x0}px;top:${top}px;width:${tw}px;height:${h}px">${c}</div>`;
  const ph = x0 + 470;
  return `
  <div style="position:absolute;left:${M}px;top:520px;width:920px;height:250px;border-radius:22px;background:rgba(18,18,22,.86);backdrop-filter:blur(14px);border:2px solid rgba(242,239,230,.12);box-shadow:0 30px 70px rgba(0,0,0,.55);overflow:hidden">
    <span style="position:absolute;left:20px;top:12px;font:700 19px ${FONT.mono};color:${C.mute}">reels_final_v3.prj</span>
    <span style="position:absolute;right:20px;top:12px;font:700 19px ${FONT.mono};color:${C.mute}">COR: LUT warm · 9:16</span>
    ${row('LEG', 48, 38, cap(10, 'olha isso 👀') + cap(260, '3 dicas rápidas') + cap(560, 'salva! ✓'))}
    ${row('V1', 96, 84, clip(0, 250, '01-filmagem-show.jpg', 'center 30%', 'take 03') + clip(256, 220, '02-edicao-estudio.jpg', '30% 35%', 'take 07') + clip(482, 298, '03-celular-mao.jpg', 'center 40%', 'take 12'))}
    ${row('A1', 190, 46, `<div style="position:absolute;inset:0;border-radius:9px;background:rgba(200,255,46,.12);border:2px solid rgba(200,255,46,.35);display:flex;align-items:center;gap:4px;padding:0 8px;overflow:hidden">${wave}</div>`)}
    <i style="position:absolute;left:${ph}px;top:40px;bottom:8px;border-left:4px solid ${C.rec}"></i>
    <span style="position:absolute;left:${ph - 66}px;top:8px;width:132px;text-align:center;padding:3px 0;border-radius:8px;background:${C.rec};font:800 19px ${FONT.mono};color:#fff">00:09:12</span>
  </div>`;
}

function cardsKit() {
  return `
  <div style="position:absolute;left:520px;top:222px;width:480px;padding:22px 22px;border-radius:28px;background:rgba(242,239,230,.97);box-shadow:0 30px 70px rgba(0,0,0,.55);display:flex;gap:18px;align-items:center">
    <div style="flex:none;width:76px;height:76px;border-radius:20px;background:${C.ink};display:grid;place-items:center">${simbolo({ size: 50 })}</div>
    <div style="flex:1">
      <div style="display:flex;justify-content:space-between;font:600 18px ${FONT.text};color:#6b6a70"><span>FEEDMAKER</span><span>agora</span></div>
      <div style="font:900 34px ${FONT.display};color:${C.ink};letter-spacing:-.02em;margin-top:2px">Publi fechada <span style="display:inline-grid;place-items:center;width:36px;height:36px;border-radius:50%;background:#1FBF5B;color:#fff;font-size:22px;vertical-align:3px">✓</span></div>
      <div style="font:600 19px ${FONT.text};color:#45444a;margin-top:2px">Marca parceira · 1 Reels + 3 stories</div>
    </div>
  </div>
  <div style="position:absolute;left:640px;top:420px;padding:16px 22px;border-radius:20px;background:rgba(23,23,28,.92);border:2px solid rgba(242,239,230,.14);font:700 22px ${FONT.mono};color:${C.paper};display:flex;gap:12px;align-items:center;box-shadow:0 20px 50px rgba(0,0,0,.45)">
    <span style="color:${C.volt}">●</span> media kit visto 12x hoje</div>`;
}

const CAMADAS = [
  { fundo: foto('01-filmagem-show.jpg', 0, -270, 1080), cor: 'rgba(255,59,48,.18)', ui: hudCamera },
  { fundo: foto('02-edicao-estudio.jpg', -40, -150, 1160), cor: 'rgba(123,108,255,.22)', ui: miniTimeline },
  { fundo: foto('03-celular-mao-kit.jpg', -72, -361, 1152), cor: 'rgba(200,255,46,.10)', ui: cardsKit },
];

function post(p, i) {
  const fim = i === 2, L = CAMADAS[i];
  return `
  <section style="position:absolute;left:${i * W}px;top:0;width:${W}px;height:${H}px;overflow:hidden">
    <div style="position:absolute;left:0;top:0;width:${W}px;height:920px;overflow:hidden">${L.fundo}${veu(L.cor)}</div>
    ${L.ui()}
    <header style="position:absolute;left:${M}px;right:${M}px;top:${M}px;height:60px;display:flex;justify-content:space-between;align-items:center">
      ${logoH({ h: 56 })}
      <span style="font:700 30px ${FONT.mono};color:${C.paper};letter-spacing:.02em;margin-right:64px"><span style="color:rgba(242,239,230,.7)">${p.etapa} ·</span> ${p.n}/03</span>
    </header>
    <h1 style="position:absolute;left:${M}px;top:796px;margin:0;font:900 156px/0.86 ${FONT.display};letter-spacing:-0.035em;color:${C.paper};text-shadow:0 6px 30px rgba(0,0,0,.5)">${p.l1}<br><span style="color:${C.volt}">${p.l2}</span></h1>
    <p style="position:absolute;left:${M}px;top:1080px;width:900px;margin:0;font:500 36px/1.28 ${FONT.text};color:rgba(242,239,230,.82)">${p.apoio}</p>
    <div style="position:absolute;left:${M}px;top:${BAR_Y - 56}px;width:${NODE_X - M}px;display:flex;justify-content:space-between;font:800 30px ${FONT.mono};letter-spacing:.04em">
      <span style="color:${fim ? C.volt : C.paper}">${i === 0 ? `<span style="color:${C.rec}">●</span> ` : ''}${p.status}</span>
      <span style="color:${fim ? C.volt : C.paper}">${p.pct}</span>
    </div>
    ${fim
      ? `<span style="position:absolute;left:${NODE_X - 30}px;top:${BAR_Y + 7 - 30}px;width:60px;height:60px;border-radius:50%;background:${C.volt};display:grid;place-items:center;font:900 34px ${FONT.text};color:${C.ink};box-shadow:0 0 40px rgba(200,255,46,.6);z-index:2">✓</span>`
      : `<span style="position:absolute;left:${NODE_X - 19}px;top:${BAR_Y + 7 - 19}px;width:38px;height:38px;border-radius:50%;background:${C.ink};border:8px solid ${C.paper};box-sizing:border-box;z-index:2"></span>`}
    <footer style="position:absolute;left:${M}px;right:${M}px;top:1318px;display:flex;justify-content:space-between;font:700 26px ${FONT.mono};color:${C.mute}">
      <span>@feedmakeroficial</span><span>${fim ? 'chama no direct ↗' : 'arrasta pro lado →'}</span>
    </footer>
  </section>`;
}

function pagina() {
  const larg = W * 3 - M - (W - NODE_X);
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box} html,body{margin:0;background:${C.ink}}
  #pano{position:relative;width:${W * 3}px;height:${H}px;overflow:hidden;background:${C.ink};font-family:${FONT.text}}
  </style></head><body><div id="pano">
    <div style="position:absolute;inset:0;background:
      radial-gradient(ellipse 900px 500px at 420px 1250px, rgba(255,59,48,.16), transparent 70%),
      radial-gradient(ellipse 1000px 500px at 1620px 1250px, rgba(123,108,255,.18), transparent 70%),
      radial-gradient(ellipse 900px 500px at 2860px 1250px, rgba(200,255,46,.12), transparent 70%)"></div>
    ${POSTS.map(post).join('')}
    <div style="position:absolute;left:${M}px;width:${larg}px;top:${BAR_Y}px;height:14px;border-radius:7px;background:linear-gradient(90deg, ${C.rec} 0%, ${C.violet} 50%, ${C.volt} 100%);box-shadow:0 0 30px rgba(200,255,46,.25)"></div>
  </div></body></html>`;
}

module.exports = { telaKit, hudCamera, miniTimeline, cardsKit, veu, foto, url };

if (require.main === module) (async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  // 1. tela do media kit → PNG → colada na tela do celular da foto
  const pg = await browser.newPage({ deviceScaleFactor: 2 });
  fs.writeFileSync(path.join(D, 'real-tela.html'), telaKit());
  await pg.goto('file://' + path.join(D, 'real-tela.html'));
  await pg.waitForLoadState('networkidle');
  await pg.locator('#t').screenshot({ path: path.join(ST, 'tela-kit.png') });
  execFileSync('python3', [path.join(D, 'colar-tela.py'), path.join(ST, '03-celular-mao.jpg'), path.join(ST, 'tela-kit.png'), path.join(ST, '03-celular-mao-kit.jpg')]);
  // 2. panorama + 3 posts
  const p2 = await browser.newPage({ viewport: { width: W * 3, height: H } });
  fs.writeFileSync(path.join(D, 'real.html'), pagina());
  await p2.goto('file://' + path.join(D, 'real.html'));
  await p2.waitForLoadState('networkidle');
  await p2.screenshot({ path: path.join(OUT, 'panorama-3240x1440.png') });
  const nomes = ['01-filmagem', '02-edicao', '03-media-kit'];
  for (let i = 0; i < 3; i++) await p2.screenshot({ path: path.join(OUT, nomes[i] + '.png'), clip: { x: i * W, y: 0, width: W, height: H } });
  await browser.close();
  console.log('ok');
})();
