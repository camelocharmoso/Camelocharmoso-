// Panorama 3240x1440 = 3 posts de 1080x1440 (3:4), lidos da esquerda pra direita.
const { C, FONT, simbolo, logoH } = require('./marca');

const W = 1080, H = 1440, M = 80;

// ---------- visuais ----------
function visor() {
  const cantos = [['left:0;top:0', 'border-left', 'border-top'], ['right:0;top:0', 'border-right', 'border-top'],
                  ['left:0;bottom:0', 'border-left', 'border-bottom'], ['right:0;bottom:0', 'border-right', 'border-bottom']]
    .map(([p, a, b]) => `<i style="position:absolute;${p};width:84px;height:84px;${a}:7px solid ${C.paper};${b}:7px solid ${C.paper}"></i>`).join('');
  const meter = (n) => Array.from({ length: 14 }, (_, i) => `<i style="display:block;width:30px;height:9px;margin-top:5px;border-radius:2px;background:${i < 14 - n ? 'rgba(242,239,230,.15)' : i < 3 ? C.rec : i < 6 ? '#FFC53D' : C.volt}"></i>`).join('');
  return `
  <div style="position:absolute;left:${M}px;top:170px;width:920px;height:600px">
    <div style="position:absolute;inset:26px;border-radius:14px;overflow:hidden;background:
      radial-gradient(ellipse 60% 70% at 62% 30%, rgba(255,190,140,.30), transparent 60%),
      radial-gradient(ellipse 50% 60% at 20% 80%, rgba(123,108,255,.28), transparent 60%),
      linear-gradient(160deg,#2a2328,#141218)">
      <!-- creator (silhueta) -->
      <div style="position:absolute;left:470px;top:110px;width:170px;height:200px;border-radius:50%;background:linear-gradient(160deg,#3a3036,#1b171c)"></div>
      <div style="position:absolute;left:350px;top:290px;width:410px;height:420px;border-radius:200px 200px 0 0;background:linear-gradient(160deg,#3a3036,#1b171c)"></div>
      <!-- celular na mão / ring light -->
      <div style="position:absolute;left:130px;top:80px;width:200px;height:200px;border-radius:50%;border:16px solid rgba(255,236,210,.55);box-shadow:0 0 70px rgba(255,236,210,.35)"></div>
      <!-- terços -->
      <i style="position:absolute;left:33.33%;top:0;bottom:0;border-left:2px solid rgba(242,239,230,.14)"></i>
      <i style="position:absolute;left:66.66%;top:0;bottom:0;border-left:2px solid rgba(242,239,230,.14)"></i>
      <i style="position:absolute;top:33.33%;left:0;right:0;border-top:2px solid rgba(242,239,230,.14)"></i>
      <i style="position:absolute;top:66.66%;left:0;right:0;border-top:2px solid rgba(242,239,230,.14)"></i>
      <!-- foco -->
      <div style="position:absolute;left:440px;top:100px;width:230px;height:230px;border:4px solid ${C.volt};border-radius:8px"></div>
    </div>
    ${cantos}
    <!-- HUD -->
    <div style="position:absolute;left:66px;top:60px;display:flex;align-items:center;gap:14px;font:800 40px ${FONT.mono};color:${C.paper};background:rgba(11,11,13,.62);padding:10px 20px 10px 16px;border-radius:12px">
      <i style="width:28px;height:28px;border-radius:50%;background:${C.rec};box-shadow:0 0 24px ${C.rec}"></i>REC</div>
    <div style="position:absolute;left:0;right:0;top:66px;text-align:center;font:700 34px ${FONT.mono};color:${C.paper};letter-spacing:.04em">00:00:14:22</div>
    <div style="position:absolute;right:66px;top:60px;font:800 34px ${FONT.mono};color:${C.ink};background:${C.paper};padding:10px 16px;border-radius:12px">4K 60fps</div>
    <div style="position:absolute;left:66px;bottom:62px;display:flex;gap:6px">${'<div>' + meter(9) + '</div><div>' + meter(7) + '</div>'}</div>
    <div style="position:absolute;right:66px;bottom:66px;display:flex;align-items:center;gap:16px;font:700 28px ${FONT.mono};color:${C.paper}">
      <span style="opacity:.85">ISO 400 · f/1.8</span>
      <span style="display:inline-flex;align-items:center"><i style="display:block;width:64px;height:30px;border:4px solid ${C.paper};border-radius:6px;padding:3px;box-sizing:border-box"><b style="display:block;height:100%;width:72%;background:${C.volt};border-radius:2px"></b></i><i style="display:block;width:6px;height:12px;background:${C.paper};border-radius:0 3px 3px 0"></i></span>
    </div>
  </div>`;
}

function timeline() {
  const x0 = 130, tw = 750; // área das trilhas
  const wave = (n, seed, h, color) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const v = Math.abs(Math.sin(i * 0.37 + seed) * 0.6 + Math.sin(i * 1.7 + seed * 2) * 0.3 + Math.sin(i * 0.09) * 0.25);
      const bh = Math.max(4, Math.min(h, v * h));
      s += `<i style="display:block;width:5px;height:${bh.toFixed(0)}px;border-radius:3px;background:${color}"></i>`;
    }
    return `<div style="display:flex;align-items:center;gap:4px;height:100%;padding:0 10px">${s}</div>`;
  };
  const clip = (x, w, bg, label, extra = '') => `<div style="position:absolute;left:${x}px;width:${w}px;top:0;bottom:0;border-radius:10px;background:${bg};overflow:hidden;${extra}">
      ${label ? `<span style="position:absolute;left:12px;top:8px;font:700 20px ${FONT.mono};color:rgba(11,11,13,.75)">${label}</span>` : ''}</div>`;
  const thumbs = (hue) => `linear-gradient(90deg, rgba(0,0,0,.18) 1px, transparent 1px) 0 0/90px 100%, linear-gradient(160deg, hsl(${hue} 70% 70%), hsl(${hue + 40} 60% 45%))`;
  const row = (label, top, h, content) => `
    <div style="position:absolute;left:24px;top:${top}px;width:90px;height:${h}px;display:flex;align-items:center;font:800 24px ${FONT.mono};color:${C.mute}">${label}</div>
    <div style="position:absolute;left:${x0}px;top:${top}px;width:${tw}px;height:${h}px">${content}</div>`;
  const cap = (x, t) => `<span style="position:absolute;left:${x}px;top:6px;padding:8px 14px;border-radius:9px;background:${C.paper};font:800 22px ${FONT.text};color:${C.ink};white-space:nowrap">${t}</span>`;
  const cut = (x) => `<i style="position:absolute;left:${x0 + x - 2}px;top:132px;height:378px;border-left:3px dashed rgba(242,239,230,.45)"></i>
      <span style="position:absolute;left:${x0 + x - 17}px;top:96px;font:700 28px ${FONT.mono};color:${C.paper};opacity:.8">✂</span>`;
  let ruler = '';
  for (let i = 0; i <= 15; i++) {
    const x = x0 + (tw / 15) * i;
    ruler += `<i style="position:absolute;left:${x}px;top:${i % 5 ? 64 : 50}px;height:${i % 5 ? 14 : 28}px;border-left:2px solid rgba(242,239,230,.35)"></i>`;
    if (i % 5 === 0) ruler += `<span style="position:absolute;left:${x + 8}px;top:44px;font:600 20px ${FONT.mono};color:${C.mute}">00:${String(i).padStart(2, '0')}</span>`;
  }
  const ph = x0 + 452;
  return `
  <div style="position:absolute;left:${M}px;top:170px;width:920px;height:600px;border-radius:26px;background:rgba(23,23,28,.92);border:2px solid rgba(242,239,230,.10);box-shadow:0 40px 80px rgba(0,0,0,.45);overflow:hidden">
    <div style="position:absolute;left:24px;top:16px;display:flex;gap:10px">${['#FF5F57', '#FEBC2E', '#28C840'].map(c => `<i style="width:16px;height:16px;border-radius:50%;background:${c}"></i>`).join('')}</div>
    <span style="position:absolute;right:26px;top:12px;font:700 22px ${FONT.mono};color:${C.mute}">reels_final_v3.prj</span>
    ${ruler}
    ${row('LEG', 132, 58, cap(20, 'olha isso 👀') + cap(250, '3 dicas rápidas') + cap(520, 'salva! ✓'))}
    ${row('V2', 204, 70, clip(150, 170, thumbs(260), 'b-roll') + clip(430, 140, thumbs(200), 'b-roll'))}
    ${row('V1', 288, 96, clip(0, 236, thumbs(20), 'take 03') + clip(242, 196, thumbs(330), 'take 07') + clip(444, 306, thumbs(45), 'take 12'))}
    ${row('A1', 398, 58, `<div style="position:absolute;inset:0;border-radius:10px;background:rgba(200,255,46,.12);border:2px solid rgba(200,255,46,.35)">${wave(82, 1.2, 44, C.volt)}</div>`)}
    ${row('A2', 466, 50, `<div style="position:absolute;inset:0;border-radius:10px;background:rgba(123,108,255,.16);border:2px solid rgba(123,108,255,.45)">${wave(82, 4.1, 34, C.violet)}</div>`)}
    ${cut(242)}${cut(444)}
    <!-- playhead -->
    <i style="position:absolute;left:${ph}px;top:84px;bottom:40px;border-left:4px solid ${C.rec}"></i>
    <span style="position:absolute;left:${ph - 74}px;top:40px;width:148px;text-align:center;padding:6px 0;border-radius:9px;background:${C.rec};font:800 22px ${FONT.mono};color:#fff">00:09:12</span>
    <div style="position:absolute;left:0;right:0;bottom:0;height:40px;border-top:2px solid rgba(242,239,230,.08);display:flex;align-items:center;gap:26px;padding-left:24px;font:700 20px ${FONT.mono};color:${C.mute}">
      <span>▶ 0.9x</span><span>COR: LUT warm</span><span>9:16 · 1080p</span>
    </div>
  </div>`;
}

function celular() {
  const stat = (n, l) => `<div style="flex:1;background:#fff;border-radius:16px;padding:14px 8px;text-align:center">
      <div style="font:900 30px ${FONT.display};color:${C.ink};letter-spacing:-.02em">${n}</div>
      <div style="font:600 15px ${FONT.text};color:#6b6a70;margin-top:2px">${l}</div></div>`;
  const chip = (t) => `<span style="padding:7px 14px;border-radius:99px;background:${C.ink};color:${C.paper};font:700 16px ${FONT.text}">${t}</span>`;
  return `
  <div style="position:absolute;left:150px;top:150px;width:360px;height:640px;transform:rotate(-5deg);border-radius:56px;background:#1d1d22;padding:13px;box-shadow:0 50px 90px rgba(0,0,0,.55), inset 0 0 0 2px rgba(255,255,255,.08)">
    <div style="position:relative;width:100%;height:100%;border-radius:44px;overflow:hidden;background:${C.paper}">
      <div style="height:250px;background:radial-gradient(circle at 30% 30%, #ffb38a, transparent 60%), linear-gradient(150deg,#ff7a59,#7b6cff)"></div>
      <i style="position:absolute;left:50%;top:12px;transform:translateX(-50%);width:100px;height:28px;border-radius:20px;background:#000"></i>
      <span style="position:absolute;left:18px;right:18px;top:56px;padding:8px 0;text-align:center;border-radius:12px;background:rgba(255,255,255,.75);font:700 15px ${FONT.mono};color:${C.ink}">feedmaker.site/bia</span>
      <div style="position:absolute;left:24px;top:180px;width:118px;height:118px;border-radius:50%;border:6px solid ${C.paper};background:radial-gradient(circle at 40% 35%, #ffd9c2, #c9786a 70%)"></div>
      <div style="padding:66px 24px 0">
        <div style="font:900 34px ${FONT.display};color:${C.ink};letter-spacing:-.02em">Bia Torres</div>
        <div style="font:600 17px ${FONT.text};color:#6b6a70">@bia.lifestyle · Recife</div>
        <div style="display:flex;gap:8px;margin-top:16px">${stat('248K', 'seguidores')}${stat('6,2%', 'engajam.')}${stat('1,1M', 'alcance')}</div>
        <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">${chip('Reels')}${chip('Stories')}${chip('TikTok')}</div>
        <div style="margin-top:16px;padding:16px;border-radius:16px;background:${C.volt};text-align:center;font:900 20px ${FONT.display};color:${C.ink}">VER PACOTES →</div>
      </div>
    </div>
  </div>
  <!-- notificação -->
  <div style="position:absolute;left:440px;top:236px;width:560px;padding:24px 26px;border-radius:30px;background:rgba(242,239,230,.97);box-shadow:0 30px 70px rgba(0,0,0,.5);display:flex;gap:20px;align-items:center">
    <div style="flex:none;width:86px;height:86px;border-radius:22px;background:${C.ink};display:grid;place-items:center">${simbolo({ size: 58 })}</div>
    <div style="flex:1">
      <div style="display:flex;justify-content:space-between;font:600 20px ${FONT.text};color:#6b6a70"><span>FEEDMAKER</span><span>agora</span></div>
      <div style="font:900 38px ${FONT.display};color:${C.ink};letter-spacing:-.02em;margin-top:2px">Publi fechada <span style="display:inline-grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#1FBF5B;color:#fff;font-size:26px;vertical-align:4px">✓</span></div>
      <div style="font:600 22px ${FONT.text};color:#45444a;margin-top:2px">Marca parceira · 1 Reels + 3 stories</div>
    </div>
  </div>
  <div style="position:absolute;left:540px;top:480px;padding:18px 24px;border-radius:22px;background:${C.carbon};border:2px solid rgba(242,239,230,.12);font:700 24px ${FONT.mono};color:${C.paper};display:flex;gap:14px;align-items:center;box-shadow:0 20px 50px rgba(0,0,0,.4)">
    <span style="color:${C.volt}">●</span> media kit visto 12x hoje</div>
  <div style="position:absolute;left:600px;top:586px;padding:18px 24px;border-radius:22px;background:${C.carbon};border:2px solid rgba(242,239,230,.12);font:700 24px ${FONT.mono};color:${C.paper};display:flex;gap:14px;align-items:center;box-shadow:0 20px 50px rgba(0,0,0,.4)">
    <span style="color:${C.volt}">●</span> proposta aceita</div>`;
}

// ---------- um post ----------
const POSTS = [
  { n: '01', etapa: 'FILMAGEM', l1: 'A GENTE', l2: 'GRAVA.', apoio: 'Reels, stories e cobertura de evento com olhar de quem vive o feed.', status: 'GRAVANDO', pct: '33%', vis: visor },
  { n: '02', etapa: 'EDIÇÃO', l1: 'A GENTE', l2: 'EDITA.', apoio: 'Corte, cor e legenda no ritmo que segura o scroll.', status: 'EDITANDO', pct: '66%', vis: timeline },
  { n: '03', etapa: 'MEDIA KIT', l1: 'A GENTE', l2: 'FECHA.', apoio: 'Teu media kit em site, pronto pra apresentar pra marca e fechar publi.', status: 'FECHOU ✓', pct: '100%', vis: celular },
];

const BAR_Y = 1262, NODE_X = 1000;

function post(p, i) {
  const fim = i === 2;
  return `
  <section style="position:absolute;left:${i * W}px;top:0;width:${W}px;height:${H}px">
    <header style="position:absolute;left:${M}px;right:${M}px;top:${M}px;height:60px;display:flex;justify-content:space-between;align-items:center">
      ${logoH({ h: 56 })}
      <span style="font:700 30px ${FONT.mono};color:${C.paper};letter-spacing:.02em;margin-right:64px"><span style="color:${C.mute}">${p.etapa} ·</span> ${p.n}/03</span>
    </header>
    ${p.vis()}
    <h1 style="position:absolute;left:${M}px;top:796px;margin:0;font:900 156px/0.86 ${FONT.display};letter-spacing:-0.035em;color:${C.paper}">${p.l1}<br><span style="color:${C.volt}">${p.l2}</span></h1>
    <p style="position:absolute;left:${M}px;top:1080px;width:900px;margin:0;font:500 36px/1.28 ${FONT.text};color:rgba(242,239,230,.82);letter-spacing:-0.005em">${p.apoio}</p>
    <!-- rótulo da barra -->
    <div style="position:absolute;left:${M}px;top:${BAR_Y - 56}px;width:${NODE_X - M}px;display:flex;justify-content:space-between;font:800 30px ${FONT.mono};letter-spacing:.04em">
      <span style="color:${fim ? C.volt : C.paper}">${i === 0 ? `<span style="color:${C.rec}">●</span> ` : ''}${p.status}</span>
      <span style="color:${fim ? C.volt : C.paper}">${p.pct}</span>
    </div>
    <!-- nó na barra -->
    ${fim
      ? `<span style="position:absolute;left:${NODE_X - 30}px;top:${BAR_Y + 7 - 30}px;width:60px;height:60px;border-radius:50%;background:${C.volt};display:grid;place-items:center;font:900 34px ${FONT.text};color:${C.ink};box-shadow:0 0 40px rgba(200,255,46,.6)">✓</span>`
      : `<span style="position:absolute;left:${NODE_X - 19}px;top:${BAR_Y + 7 - 19}px;width:38px;height:38px;border-radius:50%;background:${C.ink};border:8px solid ${C.paper};box-sizing:border-box"></span>`}
    <footer style="position:absolute;left:${M}px;right:${M}px;top:1318px;display:flex;justify-content:space-between;font:700 26px ${FONT.mono};color:${C.mute}">
      <span>@feedmakeroficial</span><span>${fim ? 'chama no direct ↗' : 'arrasta pro lado →'}</span>
    </footer>
  </section>`;
}

function pagina() {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box} html,body{margin:0;background:${C.ink}}
  #pano{position:relative;width:${W * 3}px;height:${H}px;overflow:hidden;background:${C.ink};font-family:${FONT.text}}
  </style></head><body><div id="pano">
    <!-- fundo contínuo -->
    <div style="position:absolute;inset:0;background:
      radial-gradient(ellipse 900px 800px at 420px 520px, rgba(255,59,48,.20), transparent 70%),
      radial-gradient(ellipse 1000px 900px at 1620px 560px, rgba(123,108,255,.22), transparent 70%),
      radial-gradient(ellipse 900px 800px at 2860px 520px, rgba(200,255,46,.16), transparent 70%)"></div>
    <div style="position:absolute;inset:0;background-image:radial-gradient(rgba(242,239,230,.10) 2px, transparent 2.5px);background-size:40px 40px;background-position:20px 20px"></div>
    <!-- conceito atravessando a grade -->
    <div style="position:absolute;left:0;width:${W * 3}px;top:330px;text-align:center;white-space:nowrap;font:900 330px/1 ${FONT.display};letter-spacing:-0.04em;color:transparent;-webkit-text-stroke:3px rgba(242,239,230,.07)">DO REC AO FECHOU</div>
    <!-- barra contínua -->
    <div style="position:absolute;left:${M}px;width:${W * 3 - M - (W - NODE_X)}px;top:${BAR_Y}px;height:14px;border-radius:7px;background:rgba(242,239,230,.12)"></div>
    <div style="position:absolute;left:${M}px;width:${W * 3 - M - (W - NODE_X)}px;top:${BAR_Y}px;height:14px;border-radius:7px;background:linear-gradient(90deg, ${C.rec} 0%, ${C.violet} 50%, ${C.volt} 100%);box-shadow:0 0 30px rgba(200,255,46,.25)"></div>
    ${POSTS.map(post).join('')}
  </div></body></html>`;
}

module.exports = { pagina, POSTS, W, H };
