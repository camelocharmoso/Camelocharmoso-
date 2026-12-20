// FeedMaker — identidade visual (Tarefa 1)
// Símbolo: grade 3x3 do feed. As 6 células cheias desenham um "F".
// Na última célula, uma engrenagem: o "maker", quem faz o feed rodar.

const C = {
  ink: '#0B0B0D',     // fundo principal
  carbon: '#17171C',  // superfícies
  paper: '#F2EFE6',   // texto / fundo claro
  volt: '#C8FF2E',    // cor da marca
  rec: '#FF3B30',     // só pra REC / playhead
  violet: '#7B6CFF',  // apoio (edição)
  mute: '#8D8C93',    // textos secundários
};

const FONT = {
  display: "'Inter Display', 'Inter', system-ui, sans-serif", // títulos: Black 900
  text: "'Inter', system-ui, sans-serif",                       // apoio: Medium 500
  mono: "'JetBrains Mono', ui-monospace, monospace",            // interface: SemiBold
};

// engrenagem como path (evenodd, com furo no meio)
function gearPath(cx, cy, R, teeth = 8) {
  const r = R * 0.74, hole = R * 0.34, n = teeth, pts = [];
  const step = (Math.PI * 2) / n, w = step * 0.26, wt = step * 0.17;
  for (let i = 0; i < n; i++) {
    const a = i * step - Math.PI / 2;
    pts.push([r, a - w * 1.25], [R, a - wt], [R, a + wt], [r, a + w * 1.25]);
  }
  const f = (v) => +v.toFixed(2);
  let d = pts.map(([rad, a], i) => `${i ? 'L' : 'M'}${f(cx + rad * Math.cos(a))} ${f(cy + rad * Math.sin(a))}`).join(' ') + ' Z';
  d += ` M${f(cx + hole)} ${cy} A${hole} ${hole} 0 1 0 ${f(cx - hole)} ${cy} A${hole} ${hole} 0 1 0 ${f(cx + hole)} ${cy} Z`;
  return d;
}

// símbolo em viewBox 0 0 100 100
function simbolo({ fg = C.volt, dim = 'rgba(242,239,230,.22)', size = 100, gear = fg } = {}) {
  const s = 28, g = 8, pos = [0, 36, 72], cheias = [[0,0],[1,0],[2,0],[0,1],[1,1],[0,2]];
  let out = '';
  for (const [x, y] of cheias) out += `<rect x="${pos[x]}" y="${pos[y]}" width="${s}" height="${s}" rx="6" fill="${fg}"/>`;
  for (const [x, y] of [[2,1],[1,2]]) out += `<rect x="${pos[x]+1.5}" y="${pos[y]+1.5}" width="${s-3}" height="${s-3}" rx="5" fill="none" stroke="${dim}" stroke-width="3"/>`;
  out += `<path fill-rule="evenodd" fill="${gear}" d="${gearPath(86, 86, 15)}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">${out}</svg>`;
}

// logo horizontal: símbolo + FEEDMAKER
function logoH({ fg = C.paper, accent = C.volt, dim, h = 60 } = {}) {
  return `<span style="display:inline-flex;align-items:center;gap:${h * 0.28}px;height:${h}px">
    ${simbolo({ fg: accent, gear: accent, dim, size: h })}
    <span style="font-family:${FONT.display};font-weight:900;font-size:${h * 0.56}px;letter-spacing:-0.01em;color:${fg};line-height:1">FEED<span style="color:${accent}">MAKER</span></span>
  </span>`;
}

// logo empilhado (versão clean: FEED em cima, MAKER embaixo)
function logoV({ fg = C.paper, accent = C.volt, dim, h = 200 } = {}) {
  return `<span style="display:inline-flex;align-items:center;gap:${h * 0.16}px">
    ${simbolo({ fg: accent, gear: accent, dim, size: h })}
    <span style="display:flex;flex-direction:column;font-family:${FONT.display};font-weight:900;font-size:${h * 0.5}px;line-height:.86;letter-spacing:-0.02em;color:${fg}">
      <span>FEED</span><span style="color:${accent}">MAKER</span>
    </span>
  </span>`;
}

module.exports = { C, FONT, simbolo, logoH, logoV, gearPath };
