// Writes the MK logo SVG files into assets/brand/ from the single source in assets/brand/mk-logo.js.
// Run: node tools/export-logo.js   (PNG versions: see assets/brand/README.md)
const fs = require('fs');
const path = require('path');
const { buildLogo, ASPECT, VIEWBOX } = require('../assets/brand/mk-logo.js');

const OUT = path.join(__dirname, '..', 'assets', 'brand');
const DARK = '#050506';
const LIGHT_FG = '#0B0B0E';
const WHITE = '#FAFAFA';
const ORANGE = '#FF4D00';

const files = {
  'mk-logo-filled-dark.svg': buildLogo({ style: 'filled', fg: WHITE, accent: ORANGE }),
  'mk-logo-filled-light.svg': buildLogo({ style: 'filled', fg: LIGHT_FG, accent: ORANGE }),
  'mk-logo-outline-dark.svg': buildLogo({ style: 'outline', fg: WHITE, accent: ORANGE }),
  'mk-logo-outline-light.svg': buildLogo({ style: 'outline', fg: LIGHT_FG, accent: ORANGE }),
};

// Square icon: dark tile + filled mark. Mesh lines are dropped because they vanish at tab-icon size.
function squareIcon({ mesh, size = 64, inset = 0.14 }) {
  const w = size * (1 - 2 * inset);
  const h = w / ASPECT;
  const inner = buildLogo({ style: 'filled', fg: WHITE, accent: ORANGE, mesh, id: 'icon', title: false })
    .replace('<svg ', `<svg x="${(size - w) / 2}" y="${((size - h) / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" `);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${size * 0.18}" fill="${DARK}"/>${inner}</svg>`;
}
files['mk-favicon.svg'] = squareIcon({ mesh: false });
files['mk-avatar.svg'] = squareIcon({ mesh: true, size: 1024, inset: 0.16 }).replace(/rx="[^"]*"/, 'rx="0"'); // profile pictures are cropped by each site

for (const [name, svg] of Object.entries(files)) {
  fs.writeFileSync(path.join(OUT, name), svg + '\n');
  console.log('wrote', name);
}
console.log('viewBox', VIEWBOX, 'aspect', ASPECT.toFixed(4));

// EPS versions for print shops / Illustrator. Same geometry as the SVGs; mesh cut-outs are real holes
// (each cut line is removed from the clip region with eoclip, so the background shows through).
const { GEOM } = require('../assets/brand/mk-logo.js');
function eps({ style, fg, accent }) {
  const { W, H, PAD, CUT, M_POINTS, M_LINES, K_CELLS, cellRect, isAccent } = GEOM;
  const f = (n) => n.toFixed(2);
  const rgb = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4)).join(' ') + ' setrgbcolor';
  const bw = Math.ceil(W + 2 * PAD), bh = Math.ceil(H + 2 * PAD);
  const mPath = 'newpath ' + M_POINTS.map(([x, y], i) => `${f(x)} ${f(y)} ${i ? 'lineto' : 'moveto'}`).join(' ') + ' closepath';
  const out = [
    '%!PS-Adobe-3.0 EPSF-3.0',
    `%%BoundingBox: 0 0 ${bw} ${bh}`,
    `%%HiResBoundingBox: 0 0 ${f(W + 2 * PAD)} ${f(H + 2 * PAD)}`,
    `%%Title: MK logo (${style})`,
    '%%Creator: tools/export-logo.js',
    '%%EndComments',
    'gsave',
    `${PAD} ${H + PAD} translate 1 -1 scale`, // logo units, y down like the SVG
  ];
  if (style === 'outline') {
    out.push(rgb(fg), `${CUT} setlinewidth 0 setlinejoin 0 setlinecap`, `${mPath} stroke`);
    for (const [a, b, c, d] of M_LINES) out.push(`newpath ${f(a)} ${f(b)} moveto ${f(c)} ${f(d)} lineto stroke`);
    out.push(`${CUT * 0.8} setlinewidth`);
  } else {
    out.push('gsave');
    for (const [a, b, c, d] of M_LINES) {
      const len = Math.hypot(c - a, d - b), nx = (-(d - b) / len) * CUT / 2, ny = ((c - a) / len) * CUT / 2;
      out.push(`newpath ${-PAD} ${-PAD} moveto ${f(W + PAD)} ${-PAD} lineto ${f(W + PAD)} ${H + PAD} lineto ${-PAD} ${H + PAD} lineto closepath ` +
        `${f(a + nx)} ${f(b + ny)} moveto ${f(c + nx)} ${f(d + ny)} lineto ${f(c - nx)} ${f(d - ny)} lineto ${f(a - nx)} ${f(b - ny)} lineto closepath eoclip`);
    }
    out.push(rgb(fg), `${mPath} fill`, 'grestore');
  }
  for (const cell of K_CELLS) {
    const [x, y, s] = cellRect(cell);
    out.push(`${rgb(isAccent(cell) ? accent : fg)} ${f(x)} ${f(y)} ${f(s)} ${f(s)} ${style === 'outline' ? 'rectstroke' : 'rectfill'}`);
  }
  out.push('grestore', 'showpage', '%%EOF');
  return out.join('\n') + '\n';
}
for (const [name, opts] of Object.entries({
  'mk-logo-filled-dark.eps': { style: 'filled', fg: WHITE, accent: ORANGE },
  'mk-logo-filled-light.eps': { style: 'filled', fg: LIGHT_FG, accent: ORANGE },
  'mk-logo-outline-dark.eps': { style: 'outline', fg: WHITE, accent: ORANGE },
  'mk-logo-outline-light.eps': { style: 'outline', fg: LIGHT_FG, accent: ORANGE },
})) {
  fs.writeFileSync(path.join(OUT, name), eps(opts));
  console.log('wrote', name);
}
