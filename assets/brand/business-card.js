/*
  Business card renderer, shared by the site (card modal, PNG, print) and tools/card-editor.html.
  A card is a layout (assets/brand/business-card.json, edited in the card editor) drawn as SVG in mm:
  3.5 × 2 in trim (88.9 × 50.8 mm) plus a 3 mm bleed on every side, so coordinates run 0..94.9 × 0..56.8.
  Needs window.MKLogo (mk-logo.js) for the logo and window.qrcode (qrcode-generator) for QR codes.
*/
(function (root) {
  const TRIM = { w: 88.9, h: 50.8 }; // 3.5 × 2 in
  const BLEED = 3; // mm past the trim on every side
  const SAFE = 3; // mm inside the trim that a print shop's cut may wander into: keep text out of it
  const W = TRIM.w + 2 * BLEED, H = TRIM.h + 2 * BLEED;

  // Google Fonts the card may use: family name → css2 query part (only families a layout uses are loaded)
  const FONTS = {
    'Bricolage Grotesque': { q: 'Bricolage+Grotesque:opsz,wght@12..96,400..800', fallback: 'system-ui, sans-serif' },
    Geist: { q: 'Geist:wght@400..700', fallback: 'system-ui, sans-serif' },
    'Geist Mono': { q: 'Geist+Mono:wght@400..600', fallback: 'monospace' },
    'Space Grotesk': { q: 'Space+Grotesk:wght@400..700', fallback: 'system-ui, sans-serif' },
    'Instrument Serif': { q: 'Instrument+Serif:ital@0;1', fallback: 'Georgia, serif' },
    'JetBrains Mono': { q: 'JetBrains+Mono:wght@400..700', fallback: 'monospace' },
  };

  const PORTFOLIO = 'https://mayankkatrodia.github.io/GameDev-Portfolio/';
  const ORANGE = '#FF4D00', WHITE = '#FAFAFA', DIM = '#B8B8C0';
  const mono = (id, x, y, size, color, text, extra) =>
    Object.assign({ id, type: 'text', x, y, text, font: 'Geist Mono', weight: 400, italic: false, size, color, align: 'start', tracking: 0.06 }, extra);

  // Used until assets/brand/business-card.json exists, and by the editor's "Start over".
  const DEFAULT = {
    version: 1,
    bg: '#0B0B0E',
    // Print inks (C, M, Y, K %) for each screen colour; the editor converts any other colour automatically.
    // The background is a rich black (deeper than K alone); the light text is unprinted paper.
    cmyk: {
      '#0b0b0e': [60, 40, 40, 100],
      '#ff4d00': [0, 75, 100, 0],
      '#fafafa': [0, 0, 0, 0],
      '#b8b8c0': [3, 2, 0, 30],
      '#000000': [0, 0, 0, 100],
      '#ffffff': [0, 0, 0, 0],
    },
    front: [
      { id: 'stripe', type: 'rect', x: 0, y: 0, w: 5, h: H, color: ORANGE },
      { id: 'logo', type: 'logo', x: 9, y: 6.5, h: 9, fg: WHITE, accent: ORANGE },
      mono('location', 88.4, 11.7, 2.117, ORANGE, 'RAJKOT, INDIA', { align: 'end' }),
      // same type as the website: Bricolage Grotesque headings, Geist text, Geist Mono labels
      // the name matches the website's hero: ExtraBold, tight, headline cut (opsz 96), orange full stop
      { id: 'name', type: 'text', x: 9, y: 30, text: 'Mayank Katrodia[orange].[/]', font: 'Bricolage Grotesque', weight: 800, italic: false, size: 4.94, color: WHITE, align: 'start', tracking: -0.05, opsz: 96 },
      { id: 'role', type: 'text', x: 9, y: 35.4, text: 'Game Developer', font: 'Geist', weight: 500, italic: false, size: 3.528, color: WHITE, align: 'start', tracking: 0 },
      mono('skills', 9, 39.8, 2.117, DIM, 'Unreal Engine 5 · Unity · 7+ yrs · 40+ shipped titles'),
      mono('footer', 9, 49.9, 2.117, DIM, 'Building original games: The Seed · Tidy Up'),
    ],
    back: [
      { id: 'stripe-b', type: 'rect', x: 0, y: 0, w: 5, h: H, color: ORANGE },
      ...[
        ['phone', 'PHONE / WHATSAPP', '+91 99094 00874'],
        ['email', 'EMAIL', 'mayankkatrodia@gmail.com'],
        ['web', 'PORTFOLIO', 'mayankkatrodia.github.io/GameDev-Portfolio'],
        ['github', 'GITHUB', 'github.com/mayankkatrodia'],
        ['linkedin', 'LINKEDIN', 'in/mayank-katrodia-193161a7'],
      ].flatMap(([id, label, value], i) => [
        mono(`${id}-label`, 9, +(12.1 + i * 7.4).toFixed(2), 1.764, ORANGE, label),
        mono(id, 9, +(14.8 + i * 7.4).toFixed(2), 2.117, WHITE, value),
      ]),
      { id: 'qr', type: 'qr', x: 72.4, y: 17, size: 16, pad: 1.3, data: PORTFOLIO, color: '#000000', bg: '#FFFFFF' },
      mono('qr-label', 88.4, 36.2, 2.117, ORANGE, 'SCAN · PORTFOLIO', { align: 'end' }),
    ],
  };

  // Colour tags inside text: "Mayank Katrodia[orange].[/]" colours just the full stop.
  // A tag is a brand name below or any [#RRGGBB]; [/] goes back to the colour before it. Tags can nest.
  const NAMED = { orange: ORANGE, white: WHITE, grey: DIM, gray: DIM, black: '#0B0B0E' };
  const TAG = /\[(#[0-9a-f]{6}|[a-z]+)\]|\[\/\]/gi;
  // shortcut: there is no escape for a literal "[orange]"; add one if a card ever needs to print a tag as text
  function runs(text, color) {
    const out = [], stack = [color];
    let last = 0, m;
    const push = (s) => { if (!s) return; const c = stack[stack.length - 1]; const prev = out[out.length - 1]; prev && prev.color === c ? (prev.text += s) : out.push({ text: s, color: c }); };
    TAG.lastIndex = 0;
    while ((m = TAG.exec(text))) {
      const name = m[1] && m[1].toLowerCase();
      if (name && !name.startsWith('#') && !NAMED[name]) continue; // not a colour: leave it as text
      push(text.slice(last, m.index));
      last = TAG.lastIndex;
      if (!m[1]) { if (stack.length > 1) stack.pop(); }
      else stack.push(name.startsWith('#') ? name.toUpperCase() : NAMED[name]);
    }
    push(text.slice(last));
    return out;
  }
  const plainText = (text) => runs(text, '').map((r) => r.text).join('');

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const n = (v) => +(+v).toFixed(3);

  const qrCache = new Map();
  function qrPath(data) {
    if (!root.qrcode) return null;
    if (!qrCache.has(data)) {
      const qr = root.qrcode(0, 'M');
      qr.addData(data);
      qr.make();
      const count = qr.getModuleCount();
      let d = '';
      for (let r = 0; r < count; r++) for (let c = 0; c < count; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
      qrCache.set(data, { d, count });
    }
    return qrCache.get(data);
  }

  /**
   * A repeating background pattern as one filled path in card mm, covering its area (x, y, w, h).
   * The SVG and the print PDF clip it to that area. kind: dots | grid | lines | diagonal | plus;
   * gap = distance between repeats (mm), size = dot size or line thickness (mm). Only filled shapes, so it prints as one ink.
   */
  const PATTERNS = { dots: 'Dots', grid: 'Grid', lines: 'Lines', diagonal: 'Diagonal lines', plus: 'Plus signs' };
  function patternPath(it) {
    const gap = Math.max(1.5, +it.gap || 2.5), s = Math.max(0.05, Math.min(+it.size || 0.3, gap)); // min gap keeps the file small
    const x0 = +it.x, y0 = +it.y, x1 = x0 + +it.w, y1 = y0 + +it.h, f = (v) => +v.toFixed(2);
    const rect = (x, y, w, h) => `M${f(x)} ${f(y)}H${f(x + w)}V${f(y + h)}H${f(x)}Z`;
    const xs = [], ys = [];
    for (let x = x0 + gap / 2; x < x1 + gap / 2; x += gap) xs.push(x);
    for (let y = y0 + gap / 2; y < y1 + gap / 2; y += gap) ys.push(y);
    let d = '';
    if (it.kind === 'lines' || it.kind === 'grid') ys.forEach((y) => { d += rect(x0, y - s / 2, x1 - x0, s); });
    if (it.kind === 'grid') xs.forEach((x) => { d += rect(x - s / 2, y0, s, y1 - y0); });
    if (it.kind === 'diagonal') { // 45° stripes: horizontal step and width are the gap and thickness times √2
      const h = y1 - y0, t = s * Math.SQRT2;
      for (let c = x0 - h - t; c < x1; c += gap * Math.SQRT2) d += `M${f(c)} ${f(y0)}L${f(c + t)} ${f(y0)}L${f(c + t + h)} ${f(y1)}L${f(c + h)} ${f(y1)}Z`;
    }
    if (it.kind === 'plus') {
      const arm = Math.min(gap / 2.5, s * 3);
      xs.forEach((x) => ys.forEach((y) => { d += rect(x - arm, y - s / 2, 2 * arm, s) + rect(x - s / 2, y - arm, s, 2 * arm); }));
    }
    if (!it.kind || it.kind === 'dots') {
      const r = s / 2, k = 0.5523 * r; // a circle as four cubic curves
      xs.forEach((x) => ys.forEach((y) => {
        d += `M${f(x + r)} ${f(y)}C${f(x + r)} ${f(y + k)} ${f(x + k)} ${f(y + r)} ${f(x)} ${f(y + r)}C${f(x - k)} ${f(y + r)} ${f(x - r)} ${f(y + k)} ${f(x - r)} ${f(y)}`
          + `C${f(x - r)} ${f(y - k)} ${f(x - k)} ${f(y - r)} ${f(x)} ${f(y - r)}C${f(x + k)} ${f(y - r)} ${f(x + r)} ${f(y - k)} ${f(x + r)} ${f(y)}Z`;
      }));
    }
    return d;
  }

  // it.opacity (0–1) applies to each shape of the item, the same way the print PDF does it
  function item(it) {
    if (it.hidden) return '';
    const body = itemBody(it), op = opacityOf(it);
    return op < 1 && body ? `<g fill-opacity="${op}" stroke-opacity="${op}">${body}</g>` : body;
  }
  const opacityOf = (it) => (it.opacity == null ? 1 : Math.max(0, Math.min(1, +(+it.opacity).toFixed(2))));

  function itemBody(it) {
    if (it.type === 'pattern') {
      // a nested <svg> clips the pattern to its area
      return `<svg x="${n(it.x)}" y="${n(it.y)}" width="${n(it.w)}" height="${n(it.h)}" viewBox="${n(it.x)} ${n(it.y)} ${n(it.w)} ${n(it.h)}">`
        + `<path d="${patternPath(it)}" fill="${esc(it.color)}"/></svg>`;
    }
    if (it.type === 'rect') return `<rect x="${n(it.x)}" y="${n(it.y)}" width="${n(it.w)}" height="${n(it.h)}" fill="${esc(it.color)}"/>`;
    if (it.type === 'logo') {
      if (!root.MKLogo) return '';
      const w = it.h * root.MKLogo.ASPECT;
      return root.MKLogo.buildLogo({ fg: it.fg, accent: it.accent, style: it.style === 'outline' ? 'outline' : 'filled', title: false })
        .replace('<svg ', `<svg x="${n(it.x)}" y="${n(it.y)}" width="${n(w)}" height="${n(it.h)}" `);
    }
    if (it.type === 'svg') {
      // an imported drawing, stored as plain paths (d in the drawing's own units, vb = its viewBox) scaled to w × h
      const paths = (it.paths || []).map((p) => `<path d="${esc(p.d)}" fill="${esc(p.fill || 'none')}"${p.rule === 'evenodd' ? ' fill-rule="evenodd"' : ''}${
        p.stroke && p.sw ? ` stroke="${esc(p.stroke)}" stroke-width="${n(p.sw)}" stroke-linejoin="${esc(p.join || 'miter')}" stroke-linecap="${esc(p.cap || 'butt')}"` : ''}/>`).join('');
      return `<svg x="${n(it.x)}" y="${n(it.y)}" width="${n(it.w)}" height="${n(it.h)}" viewBox="${(it.vb || [0, 0, 1, 1]).map(n).join(' ')}" preserveAspectRatio="none" overflow="visible">${paths}</svg>`;
    }
    if (it.type === 'qr') {
      const q = qrPath(it.data);
      let s = `<rect x="${n(it.x)}" y="${n(it.y)}" width="${n(it.size)}" height="${n(it.size)}" fill="${esc(it.bg)}"/>`;
      if (q) {
        const cell = (it.size - 2 * it.pad) / q.count;
        s += `<path transform="translate(${n(it.x + it.pad)} ${n(it.y + it.pad)}) scale(${cell.toFixed(5)})" d="${q.d}" fill="${esc(it.color)}"/>`;
      }
      return s;
    }
    if (it.type === 'text') {
      const f = FONTS[it.font] || FONTS.Geist;
      const anchor = it.align === 'end' ? 'end' : it.align === 'middle' ? 'middle' : 'start';
      return `<text x="${n(it.x)}" y="${n(it.y)}" font-family="'${esc(it.font)}', ${f.fallback}" font-weight="${it.weight || 400}"` +
        `${it.italic ? ' font-style="italic"' : ''}${it.opsz ? ` style="font-variation-settings:'opsz' ${+it.opsz}"` : ''}` +
        ` font-size="${n(it.size)}" letter-spacing="${n((it.tracking || 0) * it.size)}"` +
        ` text-anchor="${anchor}" fill="${esc(it.color)}">` +
        runs(it.text, it.color).map((r) => (r.color === it.color ? esc(r.text) : `<tspan fill="${esc(r.color)}">${esc(r.text)}</tspan>`)).join('') +
        '</text>';
    }
    return '';
  }

  /**
   * SVG markup for one side ('front' | 'back') of a layout.
   * opts.trim: crop the bleed (on-screen card). opts.px: [w, h] pixel size instead of mm / 100%.
   * opts.fontCss: @font-face rules to embed (needed when the SVG becomes an image). opts.editor: wrap items in <g data-id>.
   * Without trim/px it is the print file: mm-sized with bleed, fonts linked from Google Fonts.
   */
  function render(layout, side, opts = {}) {
    const items = (layout[side] || []).map((it) => (opts.editor ? `<g data-id="${esc(it.id)}" data-type="${esc(it.type)}">${item(it)}</g>` : item(it))).join('');
    const bg = `<rect width="${W}" height="${H}" fill="${esc(layout.bg)}"/>`;
    const fonts = opts.fontCss != null ? `<style>${opts.fontCss}</style>` : `<style>@import url('${esc(fontCssUrl(layout))}');</style>`;
    const vb = opts.trim ? `${BLEED} ${BLEED} ${TRIM.w} ${TRIM.h}` : `0 0 ${W} ${H}`;
    const size = opts.px ? `width="${opts.px[0]}" height="${opts.px[1]}"` : opts.trim || opts.editor ? 'width="100%" height="100%"' : `width="${W}mm" height="${H}mm"`;
    const title = `Mayank Katrodia business card (${side}) - 3.5 x 2 in trim + 3 mm bleed`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" ${size} viewBox="${vb}" role="img" aria-label="Business card ${side}">` +
      `<title>${title}</title>${fonts}${bg}${items}</svg>`;
    return opts.trim || opts.px || opts.editor ? svg : `<?xml version="1.0" encoding="UTF-8"?>\n${svg}\n`;
  }

  function fontsUsed(layout) {
    const used = new Set();
    ['front', 'back'].forEach((s) => (layout[s] || []).forEach((it) => it.type === 'text' && !it.hidden && FONTS[it.font] && used.add(it.font)));
    return [...used];
  }

  function fontCssUrl(layout, families = fontsUsed(layout)) {
    const q = (families.length ? families : ['Geist']).map((f) => `family=${FONTS[f].q}`).join('&');
    return `https://fonts.googleapis.com/css2?${q}&display=swap`;
  }

  // An SVG drawn as an image can't fetch fonts, so PNG exports embed them (latin subset) as data URLs.
  async function embeddedFontCss(layout) {
    try {
      const css = await (await fetch(fontCssUrl(layout))).text();
      const latin = css.split('/*').filter((b) => b.startsWith(' latin */')).map((b) => b.slice(' latin */'.length)).join('');
      const urls = [...new Set(latin.match(/https:[^)'"]+/g) || [])];
      const data = await Promise.all(urls.map(async (u) => {
        const blob = await (await fetch(u)).blob();
        return new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
      }));
      return urls.reduce((s, u, i) => s.split(u).join(data[i]), latin);
    } catch {
      return ''; // offline: system fonts
    }
  }

  // Loads the layout's fonts into this page (so on-screen and printed text use them, not fallbacks).
  function loadFonts(layout) {
    const href = fontCssUrl(layout);
    if (![...document.querySelectorAll('link[rel=stylesheet]')].some((l) => l.href === href)) {
      document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'stylesheet', href }));
    }
    const faces = [];
    ['front', 'back'].forEach((s) => (layout[s] || []).forEach((it) => {
      if (it.type === 'text' && !it.hidden) faces.push(`${it.italic ? 'italic ' : ''}${it.weight || 400} 12px '${it.font}'`);
    }));
    return Promise.all([...new Set(faces)].map((f) => document.fonts.load(f).catch(() => {})));
  }

  // Renders one side to a PNG blob at the given dpi. withBleed: include the 3 mm bleed (print file) or not (screen).
  async function toPng(layout, side, { dpi = 300, withBleed = true, fontCss } = {}) {
    const mmW = withBleed ? W : TRIM.w, mmH = withBleed ? H : TRIM.h;
    const px = [Math.round((mmW / 25.4) * dpi), Math.round((mmH / 25.4) * dpi)];
    const css = fontCss ?? (await embeddedFontCss(layout));
    const svg = render(layout, side, { px, fontCss: css, trim: !withBleed });
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: px[0], height: px[1] });
      c.getContext('2d').drawImage(img, 0, 0, px[0], px[1]);
      return await new Promise((res) => c.toBlob(res, 'image/png'));
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  root.MKCard = { TRIM, BLEED, SAFE, W, H, FONTS, DEFAULT, NAMED, PATTERNS, patternPath, opacityOf, runs, plainText, render, fontsUsed, fontCssUrl, embeddedFontCss, loadFonts, toPng, clone: (l) => JSON.parse(JSON.stringify(l)) };
})(window);
