// Reads assets/brand/source/mk-logo-source.svg (Affinity export of the MK mark: stroked lines with round caps
// and joins, plus the filled orange accent) and writes filled shapes into the GENERATED block of assets/brand/mk-logo.js.
// Strokes are expanded into outlines here (like "Expand Stroke"), so everything that draws the logo only fills shapes.
//
// Run after changing the source logo:
//   npm i --no-save clipper-lib@6.4.2      (polygon offsetting; node_modules/ is git-ignored)
//   node tools/import-logo.js  then  node tools/export-logo.js
const fs = require('fs');
const path = require('path');
let ClipperLib;
try { ClipperLib = require('clipper-lib'); } catch {
  console.error('Needs clipper-lib: run  npm i --no-save clipper-lib@6.4.2  first.');
  process.exit(1);
}

const SRC = path.join(__dirname, '..', 'assets', 'brand', 'source', 'mk-logo-source.svg');
const DEST = path.join(__dirname, '..', 'assets', 'brand', 'mk-logo.js');
const H = 100; // mark height in logo units
const SC = 1000; // Clipper works in integers: source units × SC
const CURVE_STEPS = 48; // points per cubic curve before offsetting
const ARC_TOL = 8; // max deviation of round caps/joins from a true arc, in source units × SC (~0.01 logo units)
const OUTLINE = 0.24; // outline version: line thickness as a share of the stroke width

const mul = (p, q) => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3],
  p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const styleOf = (attrs) => Object.fromEntries((/style="([^"]*)"/.exec(attrs)?.[1] || '').split(';').filter(Boolean).map((kv) => kv.split(':').map((s) => s.trim())));
const attr = (attrs, name) => +(new RegExp(`\\b${name}="([^"]*)"`).exec(attrs)?.[1] ?? 0);

// ---------- read the source: each drawn element becomes one piece ----------
const svg = fs.readFileSync(SRC, 'utf8');
const stack = [[1, 0, 0, 1, 0, 0]];
const pieces = []; // { color, fill: [poly] | null, stroke: { lines: [polyline], width } | null }
for (const [, close, tag, attrs] of svg.matchAll(/<(\/?)(g|path|rect)\b([^>]*?)\/?>/g)) {
  if (tag === 'g') {
    if (close) stack.pop();
    else {
      const m = /matrix\(([^)]*)\)/.exec(attrs);
      stack.push(mul(stack[stack.length - 1], m ? m[1].split(',').map(Number) : [1, 0, 0, 1, 0, 0]));
    }
    continue;
  }
  const m = stack[stack.length - 1], st = styleOf(attrs);
  if (tag === 'rect') {
    const x = attr(attrs, 'x'), y = attr(attrs, 'y'), w = attr(attrs, 'width'), h = attr(attrs, 'height');
    pieces.push({ color: st.fill, fill: [[[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([px, py]) => apply(m, px, py))] });
    continue;
  }
  // path: absolute M, L, C only (what Affinity writes); curves become fine polylines
  const d = /\bd="([^"]*)"/.exec(attrs)[1];
  const lines = [];
  let cur = null;
  for (const [, cmd, nums] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const n = nums.trim() ? nums.trim().split(/[\s,]+/).map(Number) : [];
    if (cmd === 'M') { cur = [apply(m, n[0], n[1])]; lines.push(cur); for (let i = 2; i < n.length; i += 2) cur.push(apply(m, n[i], n[i + 1])); }
    else if (cmd === 'L') for (let i = 0; i < n.length; i += 2) cur.push(apply(m, n[i], n[i + 1]));
    else if (cmd === 'C') {
      for (let i = 0; i < n.length; i += 6) {
        const [x0, y0] = cur[cur.length - 1], p1 = apply(m, n[i], n[i + 1]), p2 = apply(m, n[i + 2], n[i + 3]), p3 = apply(m, n[i + 4], n[i + 5]);
        for (let s = 1; s <= CURVE_STEPS; s++) {
          const t = s / CURVE_STEPS, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
          cur.push([k[0] * x0 + k[1] * p1[0] + k[2] * p2[0] + k[3] * p3[0], k[0] * y0 + k[1] * p1[1] + k[2] * p2[1] + k[3] * p3[1]]);
        }
      }
    } else if (cmd === 'Z' || cmd === 'z') cur.push(cur[0]);
    else throw new Error(`unsupported path command ${cmd} (export with absolute M, L, C)`);
  }
  const sx = Math.hypot(m[0], m[1]), sy = Math.hypot(m[2], m[3]);
  if (Math.abs(sx - sy) / sx > 0.01) throw new Error(`stroke is stretched (${sx.toFixed(3)} × ${sy.toFixed(3)}): can't expand it evenly`);
  if (st.stroke && st.stroke !== 'none') pieces.push({ color: st.stroke, stroke: { lines, width: parseFloat(st['stroke-width']) * sx } });
  else pieces.push({ color: st.fill, fill: lines });
}

// ---------- strokes -> filled outlines ----------
const toInt = (poly) => poly.map(([x, y]) => ({ X: Math.round(x * SC), Y: Math.round(y * SC) }));
function offset(polys, delta, end) {
  const co = new ClipperLib.ClipperOffset(2, ARC_TOL);
  polys.forEach((p) => co.AddPath(p, ClipperLib.JoinType.jtRound, end));
  const out = new ClipperLib.Paths();
  co.Execute(out, delta);
  return out;
}
function clip(type, subject, clipPolys = []) {
  const c = new ClipperLib.Clipper();
  c.AddPaths(subject, ClipperLib.PolyType.ptSubject, true);
  if (clipPolys.length) c.AddPaths(clipPolys, ClipperLib.PolyType.ptClip, true);
  const out = new ClipperLib.Paths();
  c.Execute(type, out, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero);
  return out;
}
let accentIndex = pieces.findIndex((p) => !/^(white|black|#fff(fff)?|#000(000)?)$/i.test(p.color));
const strokeWidth = Math.max(...pieces.filter((p) => p.stroke).map((p) => p.stroke.width));
let filled = pieces.map((p) => (p.stroke
  ? offset(p.stroke.lines.map(toInt), (p.stroke.width / 2) * SC, ClipperLib.EndType.etOpenRound)
  : clip(ClipperLib.ClipType.ctUnion, p.fill.map(toInt))));

// Overlapping same-colour lines become one shape (the K's stem and its arm), so each letter is one piece:
// the hero's liquid gives every piece its own particles, and overlapping pieces would push on each other forever.
const merged = []; // [{ color, polys }]
filled.forEach((polys, i) => {
  const color = pieces[i].color;
  const hit = i !== accentIndex && merged.find((m) => m.color === color && m.i !== accentIndex && clip(ClipperLib.ClipType.ctIntersection, m.polys, polys).length);
  if (hit) hit.polys = clip(ClipperLib.ClipType.ctUnion, hit.polys, polys);
  else merged.push({ color, polys, i });
});
accentIndex = merged.findIndex((m) => m.i === accentIndex);
filled = merged.map((m) => m.polys);
pieces.splice(0, pieces.length, ...merged.map((m) => pieces[m.i]));

// The source draws the accent under the lines, so only the part outside them shows: keep just that part, so its
// edges are the K's own edges whatever the drawing order (the outline version would otherwise show the whole block).
const lines = clip(ClipperLib.ClipType.ctUnion, filled.filter((_, i) => i !== accentIndex).flat());
const area = (poly) => Math.abs(ClipperLib.Clipper.Area(poly));
filled[accentIndex] = clip(ClipperLib.ClipType.ctDifference, filled[accentIndex], lines).filter((p) => area(p) > (0.05 * strokeWidth * SC) ** 2);
if (!filled[accentIndex].length) throw new Error('the accent is completely hidden under the lines');

// Outline version: all line pieces merged (so the K's arm and stem don't show crossing lines), drawn as a thin
// line along the edge; the accent stays solid and meets the line's outer edge.
const ring = (polys) => clip(ClipperLib.ClipType.ctDifference, polys, offset(polys, -OUTLINE * strokeWidth * SC, ClipperLib.EndType.etClosedPolygon));
const outline = [ring(lines), filled[accentIndex]];

// ---------- normalise to H units tall, top-left at 0,0 ----------
let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
filled.flat(2).forEach(({ X, Y }) => { x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y); });
const s = H / (y1 - y0);
const f = (v) => +v.toFixed(2);
const toD = (polys) => polys.map((poly) => `M${poly.map(({ X, Y }) => `${f((X - x0) * s)} ${f((Y - y0) * s)}`).join('L')}Z`).join('');
const W = +((x1 - x0) * s).toFixed(3);

const names = pieces.map((p, i) => (i === accentIndex ? 'orange accent' : `letter ${i}`));
const block = `// GENERATED by tools/import-logo.js from source/mk-logo-source.svg. Do not edit by hand.
  // Shapes, in order: ${names.join(', ')}. Lines are expanded into filled outlines (round ends and corners).
  const W = ${W};
  const FILLED = ${JSON.stringify(filled.map(toD), null, 4).replace(/\n/g, '\n  ')};
  const OUTLINE = ${JSON.stringify(outline.map(toD), null, 4).replace(/\n/g, '\n  ')};
  const ACCENT_PART = ${accentIndex}; // the shape in the accent colour (FILLED)
  const OUTLINE_ACCENT = 1; // the same in OUTLINE: all lines merged first, then the accent
  // END GENERATED`;
const js = fs.readFileSync(DEST, 'utf8');
const re = /\/\/ GENERATED by tools\/import-logo\.js[\s\S]*?\/\/ END GENERATED/;
if (!re.test(js)) throw new Error('GENERATED block not found in mk-logo.js');
fs.writeFileSync(DEST, js.replace(re, () => block));
console.log(`logo ${W} x ${H}; ${pieces.length} pieces (accent ${accentIndex}); stroke ${f(strokeWidth * SC * s)} units;`,
  `points: filled ${filled.flat(2).length}, outline ${outline.flat(2).length}; ${Math.round(block.length / 1024)} KB`);
