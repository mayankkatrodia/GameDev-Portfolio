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
