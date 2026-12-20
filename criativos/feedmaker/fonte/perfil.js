// Feed completo: 3 trios de artes (Videomaker, Fotografia, Media Kit) + 3 fileiras de fotos + mockup do perfil.
// node perfil.js → feed/v3/ (fica fora do git: tem foto de gente)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { C, FONT, simbolo, logoH } = require('./marca');
const { hudCamera, miniTimeline, cardsKit, veu, foto, url } = require('./real');

const W = 1080, H = 1440, M = 80, BAR_Y = 1262, NODE_X = 1000;
const D = __dirname, RAIZ = path.join(D, '..'), OUT = path.join(RAIZ, 'feed', 'v3');
const tr = (f) => 'file://' + path.join(RAIZ, 'fotos', f);   // foto original (só recortada em 3:4)
const orig = (f) => 'file://' + path.join(RAIZ, 'fotos', f);             // foto original
const img = (src, l, t, w, extra = '') => `<img src="${src}" style="position:absolute;left:${l}px;top:${t}px;width:${w}px;${extra}">`;
const chipEscuro = (t, l, top, extra = '') => `<div style="position:absolute;left:${l}px;top:${top}px;padding:16px 22px;border-radius:20px;background:rgba(23,23,28,.9);border:2px solid rgba(242,239,230,.14);font:700 22px ${FONT.mono};color:${C.paper};display:flex;gap:12px;align-items:center;box-shadow:0 20px 50px rgba(0,0,0,.45);white-space:nowrap;${extra}"><span style="color:${C.volt}">●</span>${t}</div>`;
const cantos = (l, t, w, h, cor = C.paper) => {
  const c = (p, a, b) => `<i style="position:absolute;${p};width:84px;height:84px;${a}:7px solid ${cor};${b}:7px solid ${cor}"></i>`;
  return `<div style="position:absolute;left:${l}px;top:${t}px;width:${w}px;height:${h}px">${c('left:0;top:0', 'border-left', 'border-top')}${c('right:0;top:0', 'border-right', 'border-top')}${c('left:0;bottom:0', 'border-left', 'border-bottom')}${c('right:0;bottom:0', 'border-right', 'border-bottom')}</div>`;
};

// celular em CSS (pra quando não tem foto de mão)
function celularCSS({ l, t, w = 330, rot = 0, tela }) {
  const h = Math.round(w * 2.05);
  return `<div style="position:absolute;left:${l}px;top:${t}px;width:${w}px;height:${h}px;transform:rotate(${rot}deg);border-radius:${w * 0.15}px;background:#1d1d22;padding:11px;box-shadow:0 50px 90px rgba(0,0,0,.6), inset 0 0 0 2px rgba(255,255,255,.1)">
    <div style="position:relative;width:100%;height:100%;border-radius:${w * 0.12}px;overflow:hidden;background:#000">${tela}
      <i style="position:absolute;left:50%;top:10px;transform:translateX(-50%);width:90px;height:24px;border-radius:14px;background:#000"></i></div></div>`;
}

// ---------- VIDEOMAKER ----------
function vm3() {
  const icone = (s, n) => `<div style="text-align:center;color:#fff;font:700 15px ${FONT.text}"><div style="font-size:30px;line-height:1">${s}</div>${n}</div>`;
  const tela = `<div style="position:absolute;inset:0;background:url('${tr('foto-1-mc-palco.jpg')}') center 20%/cover"></div>
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35),transparent 25%,transparent 60%,rgba(0,0,0,.7))"></div>
    <div style="position:absolute;left:18px;top:44px;font:800 22px ${FONT.text};color:#fff">Reels</div>
    <div style="position:absolute;right:12px;bottom:120px;display:flex;flex-direction:column;gap:18px">${icone('♥', '')}${icone('💬', '')}${icone('↗', '')}</div>
    <div style="position:absolute;left:16px;right:70px;bottom:40px;color:#fff;font:600 15px/1.35 ${FONT.text}"><b>@cliente</b> · cobertura do show 🎤<br><span style="opacity:.8">♪ som original</span></div>
    <div style="position:absolute;left:16px;right:16px;bottom:22px;height:4px;border-radius:2px;background:rgba(255,255,255,.3)"><i style="display:block;width:62%;height:100%;border-radius:2px;background:#fff"></i></div>`;
  return celularCSS({ l: 590, t: 150, w: 320, rot: 4, tela }) +
    `<div style="position:absolute;left:${M}px;top:250px;width:440px;padding:26px 28px;border-radius:26px;background:rgba(242,239,230,.97);box-shadow:0 30px 70px rgba(0,0,0,.5)">
      <div style="font:700 18px ${FONT.mono};color:#6b6a70;letter-spacing:.06em">ENTREGA</div>
      <div style="font:900 38px/1.05 ${FONT.display};color:${C.ink};letter-spacing:-.02em;margin-top:8px">Pronto pra postar <span style="display:inline-grid;place-items:center;width:36px;height:36px;border-radius:50%;background:#1FBF5B;color:#fff;font-size:22px;vertical-align:4px">✓</span></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:18px">${['Reels', 'Stories', 'TikTok', '9:16', 'com legenda'].map(t => `<span style="padding:7px 14px;border-radius:99px;background:${C.ink};color:${C.paper};font:700 17px ${FONT.text}">${t}</span>`).join('')}</div>
    </div>` + chipEscuro('capa + 3 cortes do mesmo evento', M, 560);
}

// ---------- FOTOGRAFIA ----------
function ft1() {
  return cantos(M, 170, 920, 600) + `
    <div style="position:absolute;left:${M + 40}px;top:206px;font:800 34px ${FONT.mono};color:${C.paper};background:rgba(11,11,13,.55);padding:10px 18px;border-radius:12px">[ 248 ]</div>
    <div style="position:absolute;right:${M + 40}px;top:206px;font:800 30px ${FONT.mono};color:${C.ink};background:${C.paper};padding:10px 16px;border-radius:12px">RAW</div>
    <div style="position:absolute;left:430px;top:200px;width:220px;height:220px;border:4px solid ${C.volt};border-radius:10px;box-shadow:0 0 0 2000px rgba(0,0,0,0)"></div>
    <div style="position:absolute;left:${M + 40}px;right:${M + 40}px;top:690px;display:flex;justify-content:space-between;font:800 28px ${FONT.mono};color:${C.paper};text-shadow:0 2px 12px rgba(0,0,0,.8)">
      <span>1/200</span><span>f/2.8</span><span>ISO 800</span><span>85mm</span></div>`;
}

function ft2() {
  const sel = ['banco/22-retrato-creator-cacheado.jpg', 'foto-2-retrato-luz-dourada.jpg', 'banco/30-camisa-01-maos-cabelo.jpg', 'banco/19-rosa-sem-cracha.jpg',
    'banco/27-corset-branco-parede-verde.jpg', 'banco/14-selfie-angulo-baixo.jpg', 'banco/03-loiro-jaqueta-1.jpg', 'banco/05-vestido-vermelho.jpg'];
  const ok = [0, 2, 4, 6];
  const quadro = (f, k) => `<div style="position:relative;aspect-ratio:3/4;border-radius:10px;overflow:hidden;background:url('${tr(f)}') center/cover;${ok.includes(k) ? `outline:5px solid ${C.volt};outline-offset:-5px` : 'filter:brightness(.45) saturate(.6)'}">
      <span style="position:absolute;left:8px;bottom:6px;font:700 15px ${FONT.mono};color:#fff;text-shadow:0 1px 4px #000">IMG_${2580 + k * 7}</span>
      ${ok.includes(k) ? `<span style="position:absolute;right:8px;top:8px;width:34px;height:34px;border-radius:50%;background:${C.volt};display:grid;place-items:center;font:900 20px ${FONT.text};color:${C.ink}">✓</span>` : ''}</div>`;
  return `<div style="position:absolute;left:160px;top:180px;width:760px;padding:20px;border-radius:24px;background:rgba(18,18,22,.88);border:2px solid rgba(242,239,230,.12);box-shadow:0 30px 70px rgba(0,0,0,.55)">
      <div style="display:flex;justify-content:space-between;font:700 19px ${FONT.mono};color:${C.mute};margin-bottom:14px"><span>ensaio_rolê / 248 fotos</span><span style="color:${C.volt}">4 selecionadas</span></div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">${sel.map(quadro).join('')}</div></div>`;
}
const ft2fundo = () => img(tr('banco/18-parede-verde-neon.jpg'), -100, -200, 1280, 'filter:blur(26px) brightness(.5)');

function ft3() {
  const fotos = ['banco/05-vestido-vermelho.jpg', 'banco/09-neon-music.jpg', 'banco/10-cbf-azul-escuro.jpg', 'banco/11-bone-vermelho-sorriso.jpg', 'banco/13-loira-copo.jpg', 'banco/15-bucket-hat-amarelo.jpg', 'banco/23-corset-branco-neon.jpg', 'banco/25-oculos-regata-branca.jpg', 'banco/29-cbf-azul-oculos.jpg'];
  const tela = `<div style="position:absolute;inset:0;background:#000;padding:46px 0 0">
      <div style="display:flex;align-items:center;gap:12px;padding:0 14px 12px">
        <div style="width:52px;height:52px;border-radius:50%;background:${C.ink};display:grid;place-items:center;outline:2px solid ${C.volt};outline-offset:2px">${simbolo({ size: 30 })}</div>
        <div style="font:700 16px ${FONT.text};color:#fff">teu.perfil<br><span style="font-weight:500;color:#aaa;font-size:13px">ensaio · cobertura</span></div></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px">${fotos.map(f => `<div style="aspect-ratio:3/4;background:url('${tr(f)}') center/cover"></div>`).join('')}</div></div>`;
  return celularCSS({ l: 170, t: 160, w: 296, rot: -4, tela }) + `
    <div style="position:absolute;left:560px;top:250px;width:440px;padding:26px 28px;border-radius:26px;background:rgba(242,239,230,.97);box-shadow:0 30px 70px rgba(0,0,0,.5)">
      <div style="font:700 18px ${FONT.mono};color:#6b6a70;letter-spacing:.06em">FORMATO</div>
      <div style="font:900 40px/1.05 ${FONT.display};color:${C.ink};letter-spacing:-.02em;margin-top:8px">3:4 · 1080×1440</div>
      <div style="font:600 20px/1.35 ${FONT.text};color:#45444a;margin-top:10px">Recorte certo pra grade nova do Instagram. Nada cortado no perfil.</div>
    </div>${chipEscuro('grade organizada ✓', 600, 540)}`;
}
const ft3fundo = () => img(tr('banco/18-parede-verde-neon.jpg'), -100, -200, 1280, 'filter:blur(26px) brightness(.55)');

// ---------- MEDIA KIT ----------
function mk1() {
  const card = (n, l, top, destaque) => `<div style="position:absolute;left:${M}px;top:${top}px;width:400px;padding:20px 26px;border-radius:24px;background:${destaque ? C.volt : 'rgba(242,239,230,.97)'};box-shadow:0 24px 60px rgba(0,0,0,.5)">
      <div style="font:900 52px/1 ${FONT.display};color:${C.ink};letter-spacing:-.03em">${n}</div>
      <div style="font:700 19px ${FONT.mono};color:${destaque ? C.ink : '#6b6a70'};margin-top:6px;letter-spacing:.04em">${l}</div></div>`;
  return card('248K', 'SEGUIDORES', 190) + card('6,2%', 'ENGAJAMENTO', 340, true) + card('1,1M', 'ALCANCE / MÊS', 490) +
    chipEscuro('público: 72% entre 18–34', M, 650) +
    `<div style="position:absolute;right:${M}px;top:190px;font:700 18px ${FONT.mono};color:rgba(242,239,230,.7)">exemplo · @bia.lifestyle</div>`;
}

function mk2() {
  const pac = (t, d) => `<div style="flex:1;border-radius:14px;border:2px solid #e2dfd6;padding:14px"><div style="font:900 22px ${FONT.display};color:${C.ink}">${t}</div><div style="font:600 14px ${FONT.text};color:#6b6a70;margin-top:4px">${d}</div></div>`;
  return `
  <div style="position:absolute;left:${M}px;top:180px;width:920px;height:590px;border-radius:22px;background:${C.paper};overflow:hidden;box-shadow:0 40px 90px rgba(0,0,0,.6)">
    <div style="height:56px;background:#e6e3da;display:flex;align-items:center;gap:10px;padding:0 20px">
      ${['#FF5F57', '#FEBC2E', '#28C840'].map(c => `<i style="width:14px;height:14px;border-radius:50%;background:${c}"></i>`).join('')}
      <div style="flex:1;margin-left:20px;height:34px;border-radius:10px;background:#fff;display:flex;align-items:center;padding:0 16px;font:700 17px ${FONT.mono};color:${C.ink}">🔒 feedmaker.site/bia</div></div>
    <div style="display:flex;height:534px">
      <div style="width:360px;position:relative;background:url('${url('01-filmagem-show.jpg')}') center 35%/cover">
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,transparent 50%,rgba(0,0,0,.75))"></div>
        <div style="position:absolute;left:24px;bottom:24px;color:#fff"><div style="font:900 40px ${FONT.display};letter-spacing:-.02em">Bia Torres</div><div style="font:600 17px ${FONT.text};opacity:.85">lifestyle · Recife</div></div></div>
      <div style="flex:1;padding:24px 28px">
        <div style="font:700 15px ${FONT.mono};color:#6b6a70;letter-spacing:.06em">SOBRE</div>
        <div style="font:600 18px/1.4 ${FONT.text};color:${C.ink};margin-top:6px">Rotina, moda e rolê em Recife. Público jovem que compra o que indico.</div>
        <div style="display:flex;gap:10px;margin-top:18px">${[['248K', 'seguidores'], ['6,2%', 'engajam.'], ['1,1M', 'alcance']].map(([n, l]) => `<div style="flex:1;background:#fff;border-radius:12px;padding:12px;text-align:center"><div style="font:900 26px ${FONT.display};color:${C.ink}">${n}</div><div style="font:600 13px ${FONT.text};color:#6b6a70">${l}</div></div>`).join('')}</div>
        <div style="font:700 15px ${FONT.mono};color:#6b6a70;letter-spacing:.06em;margin-top:20px">PACOTES</div>
        <div style="display:flex;gap:10px;margin-top:8px">${pac('Reels', '1 vídeo + 3 stories')}${pac('Combo', 'Reels + TikTok')}</div>
        <div style="display:flex;gap:10px;margin-top:16px"><div style="flex:1;padding:14px;border-radius:12px;background:${C.volt};text-align:center;font:900 18px ${FONT.display};color:${C.ink}">FALAR COM A BIA →</div><div style="padding:14px 18px;border-radius:12px;border:2px solid ${C.ink};font:800 16px ${FONT.text};color:${C.ink}">PDF ↓</div></div>
      </div></div></div>${chipEscuro('link na bio', 700, 700)}`;
}

// ---------- trios ----------
const TRIOS = {
  mk: { nome: 'MEDIA KIT', passos: ['DADOS', 'SITE', 'FECHOU ✓'], posts: [
    { l1: 'TEU', l2: 'ALCANCE.', apoio: 'Seguidores, engajamento e público num lugar só, sempre atualizado.', fundo: () => foto('mk-creator-ringlight.jpg', 0, -120, 1080), cor: 'rgba(200,255,46,.08)', ui: mk1 },
    { l1: 'TEU', l2: 'SITE.', apoio: 'Media kit em página própria: link na bio e pronto pra mandar pra marca.', fundo: () => foto('mk-mesa-laptop.jpg', -260, 0, 1400, 'filter:blur(3px)'), cor: 'rgba(123,108,255,.18)', ui: mk2 },
    { l1: 'TUA', l2: 'PUBLI.', apoio: 'A marca vê teu valor e fecha. Quer o teu? Chama no direct.', fundo: () => foto('03-celular-mao-kit.jpg', -72, -361, 1152), cor: 'rgba(200,255,46,.10)', ui: cardsKit },
  ] },
  ft: { nome: 'FOTOGRAFIA', passos: ['CLICA', 'SELECIONA', 'POSTA'], posts: [
    { l1: 'FOTO', l2: 'QUE VENDE.', apoio: 'Ensaio e cobertura com luz pensada pra tela do celular.', fundo: () => img(tr('banco/22-retrato-creator-cacheado.jpg'), 0, -40, 1080), cor: 'rgba(255,59,48,.08)', ui: ft1 },
    { l1: 'SÓ AS', l2: 'MELHORES.', apoio: 'A gente fotografa muito e seleciona as fotos que fazem o teu perfil crescer.', fundo: ft2fundo, cor: 'rgba(123,108,255,.10)', ui: ft2 },
    { l1: 'FEED', l2: 'PRONTO.', apoio: 'Fotos no formato da grade, prontas pra postar. Chama no direct.', fundo: ft3fundo, cor: 'rgba(200,255,46,.06)', ui: ft3 },
  ] },
  vm: { nome: 'VIDEOMAKER', passos: ['GRAVA', 'EDITA', 'POSTA'], posts: [
    { l1: 'A GENTE', l2: 'GRAVA.', apoio: 'Reels, stories e cobertura de evento com olhar de quem vive o feed.', fundo: () => foto('01-filmagem-show.jpg', 0, -270, 1080), cor: 'rgba(255,59,48,.18)', ui: hudCamera },
    { l1: 'A GENTE', l2: 'EDITA.', apoio: 'Corte, cor e legenda no ritmo que segura o scroll.', fundo: () => foto('02-edicao-estudio.jpg', -40, -150, 1160), cor: 'rgba(123,108,255,.22)', ui: miniTimeline },
    { l1: 'VOCÊ', l2: 'POSTA.', apoio: 'Entrega no formato certo pra Reels, stories e TikTok. Chama no direct.', fundo: () => foto('vm-gimbal-evento.jpg', -60, -200, 1200), cor: 'rgba(200,255,46,.08)', ui: vm3 },
  ] },
};

function post(trio, p, i) {
  const fim = i === 2, pct = ['33%', '66%', '100%'][i];
  const tam = Math.max(p.l1.length, p.l2.length) > 8 ? 140 : 156;
  return `
  <section style="position:absolute;left:${i * W}px;top:0;width:${W}px;height:${H}px;overflow:hidden">
    <div style="position:absolute;left:0;top:0;width:${W}px;height:920px;overflow:hidden">${p.fundo()}${veu(p.cor)}</div>
    ${p.ui()}
    <header style="position:absolute;left:${M}px;right:${M}px;top:${M}px;height:60px;display:flex;justify-content:space-between;align-items:center">
      ${logoH({ h: 56 })}
      <span style="font:700 30px ${FONT.mono};color:${C.paper};letter-spacing:.02em"><span style="color:rgba(242,239,230,.7)">${trio.nome} ·</span> 0${i + 1}/03</span>
    </header>
    <h1 style="position:absolute;left:${M}px;top:796px;margin:0;font:900 ${tam}px/0.86 ${FONT.display};letter-spacing:-0.035em;color:${C.paper};text-shadow:0 6px 30px rgba(0,0,0,.5)">${p.l1}<br><span style="color:${C.volt}">${p.l2}</span></h1>
    <p style="position:absolute;left:${M}px;top:1080px;width:900px;margin:0;font:500 36px/1.28 ${FONT.text};color:rgba(242,239,230,.82)">${p.apoio}</p>
    <div style="position:absolute;left:${M}px;top:${BAR_Y - 56}px;width:${NODE_X - M}px;display:flex;justify-content:space-between;font:800 30px ${FONT.mono};letter-spacing:.04em;color:${fim ? C.volt : C.paper}">
      <span>${i === 0 ? `<span style="color:${C.rec}">●</span> ` : ''}${trio.passos[i]}</span><span>${pct}</span></div>
    ${fim
      ? `<span style="position:absolute;left:${NODE_X - 30}px;top:${BAR_Y + 7 - 30}px;width:60px;height:60px;border-radius:50%;background:${C.volt};display:grid;place-items:center;font:900 34px ${FONT.text};color:${C.ink};box-shadow:0 0 40px rgba(200,255,46,.6);z-index:2">✓</span>`
      : `<span style="position:absolute;left:${NODE_X - 19}px;top:${BAR_Y + 7 - 19}px;width:38px;height:38px;border-radius:50%;background:${C.ink};border:8px solid ${C.paper};box-sizing:border-box;z-index:2"></span>`}
    <footer style="position:absolute;left:${M}px;right:${M}px;top:1318px;display:flex;justify-content:space-between;font:700 26px ${FONT.mono};color:${C.mute}">
      <span>@feedmakeroficial</span><span>${fim ? 'chama no direct ↗' : 'arrasta pro lado →'}</span></footer>
  </section>`;
}

function panorama(trio) {
  const larg = W * 3 - M - (W - NODE_X);
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box} html,body{margin:0;background:${C.ink}}
  #pano{position:relative;width:${W * 3}px;height:${H}px;overflow:hidden;background:${C.ink};font-family:${FONT.text}}</style></head><body><div id="pano">
    <div style="position:absolute;inset:0;background:
      radial-gradient(ellipse 900px 500px at 420px 1250px, rgba(255,59,48,.16), transparent 70%),
      radial-gradient(ellipse 1000px 500px at 1620px 1250px, rgba(123,108,255,.18), transparent 70%),
      radial-gradient(ellipse 900px 500px at 2860px 1250px, rgba(200,255,46,.12), transparent 70%)"></div>
    ${trio.posts.map((p, i) => post(trio, p, i)).join('')}
    <div style="position:absolute;left:${M}px;width:${larg}px;top:${BAR_Y}px;height:14px;border-radius:7px;background:linear-gradient(90deg, ${C.rec} 0%, ${C.violet} 50%, ${C.volt} 100%);box-shadow:0 0 30px rgba(200,255,46,.25)"></div>
  </div></body></html>`;
}

// ---------- grade do perfil (de cima pra baixo = do mais novo pro mais antigo) ----------
const GRADE = [
  { tipo: 'arte', trio: 'mk' },
  { tipo: 'foto', fotos: ['banco/31-camisa-01-frente.jpg', 'banco/18-parede-verde-neon.jpg', 'banco/07-loira-make-brasil.jpg'] },
  { tipo: 'arte', trio: 'ft' },
  { tipo: 'foto', fotos: ['banco/33-bucket-brasil-amarelo.jpg', 'banco/12-cabelo-verde-amarelo.jpg', 'banco/28-ruiva-top-brazil.jpg'] },
  { tipo: 'arte', trio: 'vm' },
  { tipo: 'foto', fotos: ['foto-1-mc-palco.jpg', 'banco/08-dj-bone-vermelho.jpg', 'foto-3-bolo-jr.jpg'] },
];

function perfil() {
  const nPosts = GRADE.length * 3;
  const destaque = (rotulo, conteudo) => `<div style="width:150px;text-align:center">
      <div style="width:132px;height:132px;margin:0 auto;border-radius:50%;padding:5px;border:3px solid #3a3a40"><div style="width:100%;height:100%;border-radius:50%;background:${C.carbon};display:grid;place-items:center;font:900 34px ${FONT.display};color:${C.volt}">${conteudo}</div></div>
      <div style="font:500 22px ${FONT.text};color:#f5f5f5;margin-top:10px">${rotulo}</div></div>`;
  const celulas = GRADE.flatMap(l => l.tipo === 'arte'
    ? ['01', '02', '03'].map((n, i) => `file://${path.join(OUT, `${l.trio}-${n}.png`)}`)
    : l.fotos.map(tr));
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;background:#000;font-family:${FONT.text};color:#f5f5f5}</style></head><body>
  <div id="perfil" style="width:1080px;background:#000">
    <div style="display:flex;justify-content:space-between;align-items:center;padding:26px 40px 10px;font:700 30px ${FONT.text}"><span>9:41</span><span style="font-size:26px">5G ▮▮</span></div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:16px 40px 26px">
      <div style="font:700 44px ${FONT.text};letter-spacing:-.01em">feedmakeroficial <span style="font-size:28px">⌄</span></div>
      <div style="display:flex;gap:40px;font:400 44px ${FONT.text}"><span>⊕</span><span>☰</span></div></div>
    <div style="display:flex;align-items:center;gap:56px;padding:0 40px">
      <div style="flex:none;width:200px;height:200px;border-radius:50%;padding:7px;background:conic-gradient(${C.volt},${C.violet},${C.rec},${C.volt})">
        <div style="width:100%;height:100%;border-radius:50%;border:6px solid #000;background:${C.ink};display:grid;place-items:center">${simbolo({ size: 104 })}</div></div>
      <div style="flex:1">
        <div style="font:600 34px ${FONT.text};margin-bottom:12px">FeedMaker</div>
        <div style="display:flex;justify-content:space-between;padding-right:40px">${[[nPosts, 'posts'], ['1.204', 'seguidores'], ['312', 'seguindo']].map(([n, l]) => `<div><div style="font:700 36px ${FONT.text}">${n}</div><div style="font:400 28px ${FONT.text}">${l}</div></div>`).join('')}</div></div></div>
    <div style="padding:26px 40px 0;font:400 29px/1.4 ${FONT.text}">
      <div style="color:#a8a8a8">Agência de marketing</div>
      🎬 Videomaker · 📸 Fotografia · 📊 Media kit<br>Pra creators e marcas. Do REC ao FECHOU.<br>👇 Chama no direct
      <div style="color:#e0f1ff;font-weight:600">🔗 feedmaker.site</div></div>
    <div style="display:flex;gap:14px;padding:28px 40px">${['Seguir', 'Mensagem', 'Contato'].map((t, i) => `<div style="flex:${i === 2 ? .8 : 1};padding:18px 0;border-radius:16px;text-align:center;font:600 28px ${FONT.text};background:${i === 0 ? '#0095f6' : '#262626'}">${t}</div>`).join('')}</div>
    <div style="display:flex;gap:30px;padding:8px 40px 30px">
      ${destaque('Vídeo', '▶')}${destaque('Foto', '◉')}${destaque('Media kit', 'MK')}${destaque('Bastidor', '✦')}${destaque('Preços', 'R$')}</div>
    <div style="display:flex;border-top:1px solid #262626">${['▦', '▶', '◫'].map((s, i) => `<div style="flex:1;text-align:center;padding:22px 0;font-size:38px;color:${i ? '#777' : '#fff'};border-bottom:${i ? 'none' : '3px solid #fff'}">${s}</div>`).join('')}</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:3px">${celulas.map(s => `<div style="aspect-ratio:3/4;background:url('${s}') center/cover"></div>`).join('')}</div>
    <div style="display:flex;justify-content:space-around;padding:30px 0 50px;font-size:44px;border-top:1px solid #262626"><span>⌂</span><span>⌕</span><span>⊞</span><span>▶</span><span style="width:52px;height:52px;border-radius:50%;background:${C.ink};outline:3px solid #fff;display:grid;place-items:center">${simbolo({ size: 30 })}</span></div>
  </div></body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const pg = await browser.newPage({ viewport: { width: W * 3, height: H } });
  for (const [k, trio] of Object.entries(TRIOS)) {
    const html = path.join(D, `perfil-${k}.html`);
    fs.writeFileSync(html, panorama(trio));
    await pg.goto('file://' + html);
    await pg.waitForLoadState('networkidle');
    await pg.screenshot({ path: path.join(OUT, `${k}-panorama.png`) });
    for (let i = 0; i < 3; i++) await pg.screenshot({ path: path.join(OUT, `${k}-0${i + 1}.png`), clip: { x: i * W, y: 0, width: W, height: H } });
  }
  const p2 = await browser.newPage({ viewport: { width: 1080, height: 1000 }, deviceScaleFactor: 2 });
  fs.writeFileSync(path.join(D, 'perfil-mockup.html'), perfil());
  await p2.goto('file://' + path.join(D, 'perfil-mockup.html'));
  await p2.waitForLoadState('networkidle');
  await p2.locator('#perfil').screenshot({ path: path.join(OUT, 'perfil-mockup.png') });
  await browser.close();
  console.log('ok');
})();
