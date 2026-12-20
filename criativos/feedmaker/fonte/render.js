// node render.js  → gera HTMLs em fonte/ e PNGs em feed/ e identidade/
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { C, FONT, simbolo, logoH, logoV } = require('./marca');
const { pagina, POSTS, W, H } = require('./feed');

const D = __dirname, OUT = path.join(D, '..');
const nomes = ['01-filmagem', '02-edicao', '03-media-kit'];

function previewGrade(fotos) {
  const foto = (k) => `<div style="aspect-ratio:3/4;background:linear-gradient(160deg,#2b2b31,#1a1a1f);display:grid;place-items:center;font:700 22px ${FONT.mono};color:#77767d;text-align:center">FOTO ${k}<br><span style="font-size:16px">influenciador</span></div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;background:#000;font-family:${FONT.text};color:#f5f5f5}</style></head><body>
  <div style="width:1080px;padding:40px 0 0">
    <div style="display:flex;align-items:center;gap:40px;padding:0 40px 30px">
      <div style="width:170px;height:170px;border-radius:50%;background:${C.ink};display:grid;place-items:center;outline:3px solid #333;outline-offset:6px">${simbolo({ size: 96 })}</div>
      <div><div style="font:700 36px ${FONT.text}">feedmakeroficial</div>
        <div style="display:flex;gap:40px;margin-top:14px;font:400 26px ${FONT.text}"><span><b>6</b> posts</span><span><b>0</b> seguidores</span><span><b>0</b> seguindo</span></div>
        <div style="margin-top:14px;font:400 24px/1.35 ${FONT.text};color:#ddd"><b>FeedMaker</b><br>Filmagem · edição · media kit pra creators<br>do REC ao FECHOU ↓ chama no direct</div></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:3px">
      ${nomes.map(n => `<div style="position:relative"><img src="../feed/${n}.png" style="display:block;width:100%"><span style="position:absolute;right:12px;top:12px;font-size:26px">📌</span></div>`).join('')}
      ${fotos ? fotos.map(f => `<img src="../fotos/${f}" style="display:block;width:100%;aspect-ratio:3/4;object-fit:cover">`).join('') : foto(1) + foto(2) + foto(3)}
    </div>
  </div></body></html>`;
}

function avatar() {
  return `<!DOCTYPE html><html><body style="margin:0"><div id="a" style="width:1080px;height:1080px;background:${C.ink};display:grid;place-items:center">${simbolo({ size: 560 })}</div></body></html>`;
}

function prancha() {
  const cor = (hex, nome, uso, dark = false) => `<div style="flex:1;border-radius:22px;overflow:hidden;border:2px solid rgba(242,239,230,.1)">
      <div style="height:170px;background:${hex}"></div>
      <div style="padding:18px 20px;background:${C.carbon}"><div style="font:800 26px ${FONT.display}">${nome}</div>
      <div style="font:600 20px ${FONT.mono};color:${C.mute};margin-top:4px">${hex}</div><div style="font:500 19px ${FONT.text};color:${C.mute};margin-top:6px">${uso}</div></div></div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0}*{box-sizing:border-box}</style></head><body>
  <div id="p" style="width:1600px;padding:90px;background:${C.ink};color:${C.paper};font-family:${FONT.text}">
    <div style="font:700 22px ${FONT.mono};color:${C.volt};letter-spacing:.1em">IDENTIDADE VISUAL · V1</div>
    <div style="font:900 96px/.95 ${FONT.display};letter-spacing:-.03em;margin:16px 0 60px">FeedMaker</div>
    <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:30px">
      <div style="border-radius:28px;background:${C.carbon};height:520px;display:grid;place-items:center">${logoV({ h: 230 })}</div>
      <div style="border-radius:28px;background:${C.paper};height:520px;display:grid;place-items:center">${logoV({ h: 170, fg: C.ink, accent: C.ink, dim: 'rgba(11,11,13,.25)' })}</div>
      <div style="border-radius:28px;background:${C.volt};height:260px;display:grid;place-items:center">${logoH({ h: 96, fg: C.ink, accent: C.ink, dim: 'rgba(11,11,13,.3)' })}</div>
      <div style="border-radius:28px;background:${C.carbon};height:260px;display:flex;gap:46px;align-items:center;justify-content:center">
        ${simbolo({ size: 150 })}<div style="width:150px;height:150px;border-radius:50%;background:${C.ink};display:grid;place-items:center;outline:3px solid #333">${simbolo({ size: 84 })}</div></div>
    </div>
    <div style="margin-top:40px;display:grid;grid-template-columns:repeat(3,1fr);gap:30px;font:500 24px/1.45 ${FONT.text};color:rgba(242,239,230,.8)">
      <div><b style="color:${C.paper}">O símbolo.</b> A grade 3×3 do perfil. As células cheias desenham um <b style="color:${C.volt}">F</b>.</div>
      <div><b style="color:${C.paper}">A engrenagem.</b> No canto, o “maker”: a gente faz o feed rodar.</div>
      <div><b style="color:${C.paper}">Duas versões.</b> Horizontal pra cabeçalho, empilhada (FEED/MAKER) pra capa e assinatura.</div>
    </div>
    <div style="display:flex;gap:20px;margin-top:60px">
      ${cor(C.ink, 'Ink', 'Fundo principal')}${cor(C.paper, 'Paper', 'Texto e fundo claro')}${cor(C.volt, 'Volt', 'Cor da marca, destaques')}${cor(C.violet, 'Violeta', 'Apoio')}${cor(C.rec, 'REC', 'Só REC e playhead')}
    </div>
    <div style="display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:30px;margin-top:60px;align-items:end">
      <div><div style="font:900 120px/.9 ${FONT.display};letter-spacing:-.035em">A GENTE<br><span style="color:${C.volt}">GRAVA.</span></div><div style="font:600 20px ${FONT.mono};color:${C.mute};margin-top:16px">Títulos · Inter Display Black</div></div>
      <div><div style="font:500 32px/1.3 ${FONT.text}">Corte, cor e legenda no ritmo que segura o scroll.</div><div style="font:600 20px ${FONT.mono};color:${C.mute};margin-top:16px">Apoio · Inter Medium</div></div>
      <div><div style="font:800 32px/1.3 ${FONT.mono}"><span style="color:${C.rec}">●</span> REC 00:14<br>4K 60fps · 01/03</div><div style="font:600 20px ${FONT.mono};color:${C.mute};margin-top:16px">Interface · JetBrains Mono</div></div>
    </div>
  </div></body></html>`;
}

(async () => {
  const w = (f, s) => { fs.writeFileSync(path.join(D, f), s); return 'file://' + path.join(D, f); };
  const b = await chromium.launch();
  const shot = async (url, vw, vh, fn) => { const p = await b.newPage({ viewport: { width: vw, height: vh } }); await p.goto(url); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await fn(p); await p.close(); };

  // feed
  await shot(w('feed.html', pagina()), W * 3, H, async (p) => {
    await p.screenshot({ path: path.join(OUT, 'feed', 'panorama-3240x1440.png'), clip: { x: 0, y: 0, width: W * 3, height: H } });
    for (let i = 0; i < 3; i++) await p.screenshot({ path: path.join(OUT, 'feed', nomes[i] + '.png'), clip: { x: i * W, y: 0, width: W, height: H } });
  });
  await shot(w('preview-grade.html', previewGrade()), 1080, 1000, (p) => p.screenshot({ path: path.join(OUT, 'feed', 'preview-perfil.png'), fullPage: true }));

  const fdir = path.join(OUT, 'fotos');
  if (fs.existsSync(fdir)) {
    const fotos = fs.readdirSync(fdir).filter(f => /^foto-\d/.test(f)).sort();
    if (fotos.length >= 3) await shot(w('preview-grade-fotos.html', previewGrade(fotos.slice(0, 3))), 1080, 1000, (p) => p.screenshot({ path: path.join(OUT, 'feed', 'preview-perfil-com-fotos.png'), fullPage: true }));
  }

  // identidade
  await shot(w('identidade.html', prancha()), 1600, 1000, (p) => p.locator('#p').screenshot({ path: path.join(OUT, 'identidade', 'prancha-identidade.png') }));
  await shot(w('avatar.html', avatar()), 1080, 1080, (p) => p.screenshot({ path: path.join(OUT, 'identidade', 'foto-perfil-1080.png') }));
  const logos = {
    'logo-horizontal-escuro': logoH({ h: 200 }),
    'logo-empilhado-escuro': logoV({ h: 300 }),
    'logo-empilhado-claro': logoV({ h: 300, fg: C.ink, accent: C.ink, dim: 'rgba(11,11,13,.25)' }),
  };
  for (const [n, html] of Object.entries(logos)) {
    await shot(w('_logo.html', `<!DOCTYPE html><html><body style="margin:0;background:transparent"><div id="l" style="display:inline-block;padding:60px">${html}</div></body></html>`), 2000, 800,
      (p) => p.locator('#l').screenshot({ path: path.join(OUT, 'identidade', n + '.png'), omitBackground: true }));
  }
  fs.unlinkSync(path.join(D, '_logo.html'));
  fs.writeFileSync(path.join(OUT, 'identidade', 'simbolo.svg'), simbolo({ size: 512 }));
  fs.writeFileSync(path.join(OUT, 'identidade', 'simbolo-preto.svg'), simbolo({ size: 512, fg: C.ink, gear: C.ink, dim: 'rgba(11,11,13,.25)' }));
  await b.close();
  console.log('ok');
})();
