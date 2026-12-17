/*
  Turns an SVG file into business-card items for the card editor:
  - every shape (path, rect, circle, ellipse, line, polyline, polygon) becomes plain M/L/C/Z paths in one 'svg' item,
    with its fill, stroke and transforms baked in, so the CMYK PDF can print it as vectors
  - every line of text becomes an editable 'text' item, keeping its font (when the card has it), size, weight,
    letter-spacing, alignment and colour; differently coloured words become colour tags ([#RRGGBB]…[/])
  Nothing from the file is kept as markup: scripts, links, images and styles are read, never stored.
  window.MKSvgImport.read(svgText, fileName, { W, H, SAFE_BOX, FONTS }) → { items, notes }
*/
(function (root) {
  const r3 = (v) => +(+v).toFixed(3);

  // ---------- paths ----------
  // Any SVG path as absolute M/L/C/Z with the matrix m applied; arcs and quadratics become cubics.
  function flattenPath(d, m) {
    const P = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
    const out = [];
    const put = (c, ...pts) => out.push(c + pts.flatMap(([x, y]) => P(x, y)).map(r3).join(' '));
    const NUM = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y;
    let i = 0, cmd = '', cx = 0, cy = 0, sx = 0, sy = 0, lc = null, lq = null;
    const ws = () => { while (i < d.length && /[\s,]/.test(d[i])) i++; };
    const num = () => { ws(); NUM.lastIndex = i; const r = NUM.exec(d); if (!r) throw new Error('unreadable path'); i = NUM.lastIndex; return +r[0]; };
    const flag = () => { ws(); const c = d[i++]; if (c !== '0' && c !== '1') throw new Error('unreadable arc'); return c === '1'; }; // flags may be packed: "011"
    for (;;) {
      ws();
      if (i >= d.length) break;
      if (/[a-zA-Z]/.test(d[i])) cmd = d[i++];
      else if (!cmd) throw new Error('unreadable path');
      const rel = cmd >= 'a', C = cmd.toUpperCase(), ox = rel ? cx : 0, oy = rel ? cy : 0;
      let nlc = null, nlq = null;
      if (C === 'Z') { out.push('Z'); cx = sx; cy = sy; cmd = ''; }
      else if (C === 'M') { cx = ox + num(); cy = oy + num(); sx = cx; sy = cy; put('M', [cx, cy]); cmd = rel ? 'l' : 'L'; }
      else if (C === 'L') { cx = ox + num(); cy = oy + num(); put('L', [cx, cy]); }
      else if (C === 'H') { cx = ox + num(); put('L', [cx, cy]); }
      else if (C === 'V') { cy = oy + num(); put('L', [cx, cy]); }
      else if (C === 'C' || C === 'S') {
        const c1 = C === 'C' ? [ox + num(), oy + num()] : lc ? [2 * cx - lc[0], 2 * cy - lc[1]] : [cx, cy];
        const c2 = [ox + num(), oy + num()], p = [ox + num(), oy + num()];
        put('C', c1, c2, p);
        nlc = c2; [cx, cy] = p;
      } else if (C === 'Q' || C === 'T') {
        const q = C === 'Q' ? [ox + num(), oy + num()] : lq ? [2 * cx - lq[0], 2 * cy - lq[1]] : [cx, cy];
        const p = [ox + num(), oy + num()];
        put('C', [cx + (2 / 3) * (q[0] - cx), cy + (2 / 3) * (q[1] - cy)], [p[0] + (2 / 3) * (q[0] - p[0]), p[1] + (2 / 3) * (q[1] - p[1])], p);
        nlq = q; [cx, cy] = p;
      } else if (C === 'A') {
        const rx = num(), ry = num(), rot = num(), large = flag(), sweep = flag(), x = ox + num(), y = oy + num();
        arcToCubics(cx, cy, rx, ry, rot, large, sweep, x, y).forEach((c) => put('C', [c[0], c[1]], [c[2], c[3]], [c[4], c[5]]));
        cx = x; cy = y;
      } else throw new Error(`unknown path command ${cmd}`);
      lc = nlc; lq = nlq;
    }
    return out.join('');
  }

  // An SVG elliptical arc (endpoint form) as cubic curves, at most a quarter turn each.
  function arcToCubics(x1, y1, rx, ry, rotDeg, large, sweep, x2, y2) {
    if (x1 === x2 && y1 === y2) return [];
    rx = Math.abs(rx); ry = Math.abs(ry);
    if (!rx || !ry) return [[x1, y1, x2, y2, x2, y2]];
    const phi = (rotDeg * Math.PI) / 180, cos = Math.cos(phi), sin = Math.sin(phi);
    const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
    const xp = cos * dx + sin * dy, yp = -sin * dx + cos * dy;
    const lam = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry);
    if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
    let co = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp) / (rx * rx * yp * yp + ry * ry * xp * xp)));
    if (large === sweep) co = -co;
    const cxp = (co * rx * yp) / ry, cyp = (-co * ry * xp) / rx;
    const cx = cos * cxp - sin * cyp + (x1 + x2) / 2, cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
    const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const t1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry);
    let dt = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
    if (!sweep && dt > 0) dt -= 2 * Math.PI;
    else if (sweep && dt < 0) dt += 2 * Math.PI;
    const segs = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9)), step = dt / segs, k = (4 / 3) * Math.tan(step / 4);
    const pt = (t) => [cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos];
    const dv = (t) => [-rx * Math.sin(t) * cos - ry * Math.cos(t) * sin, -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos];
    const res = [];
    for (let s = 0; s < segs; s++) {
      const a = t1 + s * step, b = a + step, p0 = pt(a), p3 = pt(b), d0 = dv(a), d3 = dv(b);
      res.push([p0[0] + k * d0[0], p0[1] + k * d0[1], p3[0] - k * d3[0], p3[1] - k * d3[1], p3[0], p3[1]]);
    }
    return res;
  }

  // A basic shape as path data in its own coordinates.
  function shapeD(el) {
    const v = (a) => { const x = el[a]?.baseVal; return x ? (x.value ?? 0) : 0; };
    switch (el.localName) {
      case 'path': return el.getAttribute('d') || '';
      case 'rect': {
        const x = v('x'), y = v('y'), w = v('width'), h = v('height');
        if (!(w > 0 && h > 0)) return '';
        let rx = el.hasAttribute('rx') ? v('rx') : null, ry = el.hasAttribute('ry') ? v('ry') : null;
        rx = Math.min(rx ?? ry ?? 0, w / 2); ry = Math.min(ry ?? rx, h / 2);
        if (!rx || !ry) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
        return `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}`
          + `H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`;
      }
      case 'circle': case 'ellipse': {
        const cx = v('cx'), cy = v('cy'), rx = el.localName === 'circle' ? v('r') : v('rx'), ry = el.localName === 'circle' ? v('r') : v('ry');
        if (!(rx > 0 && ry > 0)) return '';
        return `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
      }
      case 'line': return `M${v('x1')} ${v('y1')}L${v('x2')} ${v('y2')}`;
      case 'polyline': case 'polygon': {
        const p = (el.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number);
        if (p.length < 4) return '';
        let d = `M${p[0]} ${p[1]}`;
        for (let i = 2; i + 1 < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`;
        return el.localName === 'polygon' ? `${d}Z` : d;
      }
      default: return '';
    }
  }

  // ---------- colours ----------
  const hex2 = (n) => Math.round(n).toString(16).padStart(2, '0');
  // A computed colour ("rgb(…)", "none", "url(#gradient)") as #RRGGBB, or null for no paint.
  function paint(value, svg, notes) {
    if (!value || value === 'none') return null;
    const url = /url\(["']?#([^"')]+)["']?\)/.exec(value);
    if (url) {
      if (svg.querySelector(`pattern[id="${CSS.escape(url[1])}"]`)) {
        notes.add('Shapes filled with an SVG pattern were left out. Use + Pattern in the editor for a background pattern.');
        return null;
      }
      const stop = svg.querySelector(`[id="${CSS.escape(url[1])}"] stop`);
      notes.add('Gradients became a solid colour (their first colour): the print PDF has flat inks only.');
      return stop ? paint(getComputedStyle(stop).stopColor, svg, notes) : null;
    }
    const m = /rgba?\(([^)]+)\)/.exec(value);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
    if (a === 0) return null;
    if (a < 1) notes.add('See-through colours were made solid: print inks have no transparency here.');
    return `#${hex2(r)}${hex2(g)}${hex2(b)}`.toUpperCase();
  }

  // ---------- fonts ----------
  const squash = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
  const WEIGHT_WORDS = [['extralight', 200], ['ultralight', 200], ['semibold', 600], ['demibold', 600], ['extrabold', 800], ['ultrabold', 800],
    ['thin', 100], ['light', 300], ['regular', 400], ['medium', 500], ['bold', 700], ['black', 900], ['heavy', 900]];
  function matchFont(family, FONTS, notes) {
    const names = family.split(',').map((f) => f.trim().replace(/^["']|["']$/g, ''));
    for (const name of names) {
      const s = squash(name);
      const hit = Object.keys(FONTS).sort((a, b) => b.length - a.length).find((k) => s.startsWith(squash(k)));
      if (hit) return { font: hit, weightWord: WEIGHT_WORDS.find(([w]) => s.slice(squash(hit).length).includes(w))?.[1] };
    }
    notes.add(`The card doesn't have the font "${names[0]}", so that text uses Geist. Pick another font in the inspector if you like.`);
    return { font: 'Geist' };
  }

  // ---------- read ----------
  function read(text, fileName, { W, H, SAFE_BOX, FONTS }) {
    const notes = new Set();
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    if (doc.querySelector('parsererror') || doc.documentElement.localName !== 'svg') throw new Error('This file is not a readable SVG.');
    const src = doc.documentElement;
    // nothing active or external is ever rendered, even in the hidden measuring copy
    src.querySelectorAll('script, foreignObject, iframe, audio, video').forEach((n) => n.remove());
    src.querySelectorAll('image').forEach((n) => { n.remove(); notes.add('Pictures inside the SVG were left out: only shapes and text are imported.'); });
    [src, ...src.querySelectorAll('*')].forEach((n) => [...n.attributes].forEach((a) => {
      if (/^on/i.test(a.name) || (/href$/i.test(a.name) && !a.value.trim().startsWith('#'))) n.removeAttribute(a.name);
    }));
    // <use> copies are expanded so their shapes can be measured
    src.querySelectorAll('use').forEach((u) => {
      const id = (u.getAttribute('href') || u.getAttribute('xlink:href') || '').slice(1);
      const target = id && src.querySelector(`[id="${CSS.escape(id)}"]`);
      const g = doc.createElementNS('http://www.w3.org/2000/svg', 'g');
      const t = `${u.getAttribute('transform') || ''} translate(${+u.getAttribute('x') || 0} ${+u.getAttribute('y') || 0})`;
      g.setAttribute('transform', t);
      ['fill', 'stroke', 'style', 'class'].forEach((a) => u.hasAttribute(a) && g.setAttribute(a, u.getAttribute(a)));
      if (target) {
        const c = target.cloneNode(true);
        c.removeAttribute('id');
        if (c.localName === 'symbol') { const inner = doc.createElementNS('http://www.w3.org/2000/svg', 'g'); inner.append(...c.childNodes); g.append(inner); } else g.append(c);
      }
      u.replaceWith(g);
    });

    // measure in a hidden copy on the page, so CSS classes, inherited styles and transforms all resolve
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-20000px;top:0;width:2000px;height:2000px;opacity:0;pointer-events:none;contain:strict';
    document.body.append(host);
    const svg = document.importNode(src, true);
    host.append(svg);
    try {
      const toRoot = svg.getScreenCTM().inverse();
      const ctm = (el) => toRoot.multiply(el.getScreenCTM());
      const skip = (el) => el.closest('defs, clipPath, mask, symbol, marker, pattern') ;
      const shown = (el) => { const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity !== 0; };
      if (svg.querySelector('[clip-path], [mask]')) notes.add('Clipping masks were ignored: clipped shapes print whole. Check the result.');

      // shapes
      const paths = [];
      const box = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity };
      const grow = (b, m, pad = 0) => [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].forEach(([x, y]) => {
        const px = m.a * x + m.c * y + m.e, py = m.b * x + m.d * y + m.f;
        box.x1 = Math.min(box.x1, px - pad); box.y1 = Math.min(box.y1, py - pad); box.x2 = Math.max(box.x2, px + pad); box.y2 = Math.max(box.y2, py + pad);
      });
      const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      svg.append(probe);
      svg.querySelectorAll('path, rect, circle, ellipse, line, polyline, polygon').forEach((el) => {
        if (el === probe || skip(el) || !shown(el)) return;
        const cs = getComputedStyle(el), m = ctm(el);
        const raw = shapeD(el);
        if (!raw) return;
        let d;
        try { d = flattenPath(raw, m); } catch { notes.add('A shape with an unreadable outline was left out.'); return; }
        const fill = ['line', 'polyline'].includes(el.localName) && cs.fill === 'rgb(0, 0, 0)' && !el.getAttribute('fill') ? null : paint(cs.fill, svg, notes);
        const stroke = paint(cs.stroke, svg, notes);
        const sw = stroke ? parseFloat(cs.strokeWidth) * Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) : 0;
        if (!fill && !(stroke && sw)) return;
        if (+cs.opacity < 1 || +cs.fillOpacity < 1) notes.add('See-through colours were made solid: print inks have no transparency here.');
        probe.setAttribute('d', d); // d is already in root units, so its own box needs no transform
        grow(probe.getBBox(), { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }, sw / 2);
        paths.push({ d, fill: fill || 'none', rule: cs.fillRule === 'evenodd' ? 'evenodd' : undefined, stroke: stroke && sw ? stroke : undefined, sw: stroke && sw ? r3(sw) : undefined,
          join: stroke && sw && cs.strokeLinejoin !== 'miter' ? cs.strokeLinejoin : undefined, cap: stroke && sw && cs.strokeLinecap !== 'butt' ? cs.strokeLinecap : undefined });
      });
      probe.remove();
      const shapeBox = { ...box }; // text is added to box below; the drawing item covers shapes only

      // text: one item per line (a <text>, or each <tspan> with its own x/y)
      const lines = [];
      svg.querySelectorAll('text').forEach((t) => {
        if (skip(t) || !shown(t)) return;
        const positioned = [...t.children].filter((c) => c.localName === 'tspan' && (c.hasAttribute('x') || c.hasAttribute('y')));
        (positioned.length ? positioned : [t]).forEach((line) => {
          if (!line.getNumberOfChars()) return;
          const cs = getComputedStyle(line), m = ctm(line);
          const base = paint(cs.fill, svg, notes) || '#FAFAFA';
          const tagged = (node) => [...node.childNodes].map((c) => {
            if (c.nodeType === 3) return c.textContent;
            if (c.localName !== 'tspan' || (c !== line && positioned.includes(c))) return '';
            const col = paint(getComputedStyle(c).fill, svg, notes);
            const inner = tagged(c);
            return col && col !== base ? `[${col}]${inner}[/]` : inner;
          }).join('');
          const str = tagged(line).replace(/\s+/g, ' ').trim();
          if (!C_plain(str)) return;
          const p = line.getStartPositionOfChar(0), len = line.getComputedTextLength(), anchor = cs.textAnchor;
          const ax = p.x + (anchor === 'middle' ? len / 2 : anchor === 'end' ? len : 0);
          const scale = Math.hypot(m.a, m.b);
          if (Math.abs(m.b) > 1e-3 * scale || Math.abs(m.c) > 1e-3 * scale) notes.add('Rotated or slanted text was placed straight.');
          const px = parseFloat(cs.fontSize) || 16;
          const f = matchFont(cs.fontFamily, FONTS, notes);
          let weight = parseInt(cs.fontWeight, 10) || 400;
          if (weight === 400 && f.weightWord) weight = f.weightWord;
          const ls = parseFloat(cs.letterSpacing);
          lines.push({ text: str, x: m.a * ax + m.c * p.y + m.e, y: m.b * ax + m.d * p.y + m.f, size: px * scale, font: f.font, weight,
            italic: cs.fontStyle === 'italic' || cs.fontStyle.startsWith('oblique'), color: base, align: { middle: 'middle', end: 'end' }[anchor] || 'start',
            tracking: Number.isFinite(ls) ? r3(ls / px) : 0 });
          grow(line.getBBox(), m);
        });
      });
      if (!paths.length && !lines.length) throw new Error('No shapes or text found in this SVG.');

      // size: the file's real size when it has one and fits the card; otherwise fitted inside the safe area
      const bw = box.x2 - box.x1, bh = box.y2 - box.y1;
      let mmPerUnit = 25.4 / 96; // plain SVG units are CSS pixels
      const vb = svg.viewBox.baseVal;
      if (vb && vb.width && svg.hasAttribute('width')) {
        try { const L = svg.width.baseVal; if (L.unitType !== SVGLength.SVG_LENGTHTYPE_PERCENTAGE) { L.convertToSpecifiedUnits(SVGLength.SVG_LENGTHTYPE_MM); mmPerUnit = L.valueInSpecifiedUnits / vb.width; } } catch {}
      }
      const sw = SAFE_BOX.x2 - SAFE_BOX.x1, sh = SAFE_BOX.y2 - SAFE_BOX.y1;
      let s = mmPerUnit, x0, y0;
      if (bw * s <= sw && bh * s <= sh) { x0 = SAFE_BOX.x1; y0 = SAFE_BOX.y1; }
      else if (bw * s <= W + 0.01 && bh * s <= H + 0.01) { x0 = (W - bw * s) / 2; y0 = (H - bh * s) / 2; }
      else { s = Math.min(sw / bw, sh / bh); x0 = SAFE_BOX.x1; y0 = SAFE_BOX.y1; notes.add('It was bigger than the card, so it was scaled down to fit the safe area.'); }
      const X = (u) => r3(x0 + (u - box.x1) * s), Y = (u) => r3(y0 + (u - box.y1) * s);

      const stamp = Date.now().toString(36);
      const items = [];
      const name = (fileName || 'drawing.svg').replace(/\.svg$/i, '');
      if (paths.length) {
        const sbw = shapeBox.x2 - shapeBox.x1, sbh = shapeBox.y2 - shapeBox.y1;
        items.push({ id: `svg-${stamp}`, type: 'svg', name, x: X(shapeBox.x1), y: Y(shapeBox.y1), w: r3(Math.max(sbw, 1e-3) * s), h: r3(Math.max(sbh, 1e-3) * s),
          vb: [r3(shapeBox.x1), r3(shapeBox.y1), r3(Math.max(sbw, 1e-3)), r3(Math.max(sbh, 1e-3))], paths: JSON.parse(JSON.stringify(paths)) }); // drops undefined keys
      }
      lines.forEach((l, i) => items.push({ id: `text-${stamp}${i}`, type: 'text', x: X(l.x), y: Y(l.y), text: l.text, font: l.font, weight: l.weight, italic: l.italic,
        size: r3(l.size * s), color: l.color, align: l.align, tracking: l.tracking }));
      return { items, notes: [...notes] };
    } finally {
      host.remove();
    }
  }
  const C_plain = (s) => (root.MKCard ? root.MKCard.plainText(s) : s).trim();

  root.MKSvgImport = { read, flattenPath, arcToCubics };
})(window);
