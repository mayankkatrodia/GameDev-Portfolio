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

// Square icon: dark tile + filled mark.
function squareIcon({ size = 64, inset = 0.14 }) {
  const w = size * (1 - 2 * inset);
  const h = w / ASPECT;
  const inner = buildLogo({ style: 'filled', fg: WHITE, accent: ORANGE, title: false })
    .replace('<svg ', `<svg x="${(size - w) / 2}" y="${((size - h) / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" `);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${size * 0.18}" fill="${DARK}"/>${inner}</svg>`;
}
files['mk-favicon.svg'] = squareIcon({});
files['mk-avatar.svg'] = squareIcon({ size: 1024, inset: 0.16 }).replace(/rx="[^"]*"/, 'rx="0"'); // profile pictures are cropped by each site

for (const [name, svg] of Object.entries(files)) {
  fs.writeFileSync(path.join(OUT, name), svg + '\n');
  console.log('wrote', name);
}
console.log('viewBox', VIEWBOX, 'aspect', ASPECT.toFixed(4));

// EPS versions for print shops / Illustrator: the same five shapes as the SVGs.
// The paths use only absolute M, L, C and Z, which map one-to-one onto PostScript.
const { GEOM } = require('../assets/brand/mk-logo.js');
function eps({ style, fg, accent }) {
  const { W, H, PAD, FILLED, OUTLINE, ACCENT_PART, OUTLINE_ACCENT } = GEOM;
  const f = (n) => n.toFixed(3);
  const rgb = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4)).join(' ') + ' setrgbcolor';
  const ps = (d) => d.match(/[MLCZ][^MLCZ]*/g).map((seg) => {
    const n = (seg.slice(1).match(/-?[\d.]+/g) || []).map(Number).map(f).join(' ');
    return { M: `${n} moveto`, L: `${n} lineto`, C: `${n} curveto`, Z: 'closepath' }[seg[0]];
  }).join(' ');
  const out = [
    '%!PS-Adobe-3.0 EPSF-3.0',
    `%%BoundingBox: 0 0 ${Math.ceil(W + 2 * PAD)} ${H + 2 * PAD}`,
    `%%HiResBoundingBox: 0 0 ${f(W + 2 * PAD)} ${f(H + 2 * PAD)}`,
    `%%Title: MK logo (${style})`,
    '%%Creator: tools/export-logo.js',
    '%%EndComments',
    'gsave',
    `${PAD} ${H + PAD} translate 1 -1 scale`, // logo units, y down like the SVG
  ];
  const part = style === 'outline' ? OUTLINE_ACCENT : ACCENT_PART;
  (style === 'outline' ? OUTLINE : FILLED).forEach((d, i) => out.push(`${rgb(i === part ? accent : fg)} newpath ${ps(d)} eofill`));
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
