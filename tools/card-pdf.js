/*
  Print PDF for the business card, in CMYK. Browsers can only print RGB, so this writes the PDF itself:
  - every colour is a CMYK ink mix (layout.cmyk, set in the card editor; other colours are converted automatically)
  - text is converted to vector outlines (fonts from Fontsource, parsed by opentype.js), so the printer needs no fonts
  - each page is one side: bleed included, TrimBox/BleedBox set, optional crop marks in registration colour
  Needs window.MKCard, window.MKLogo and window.qrcode; loads opentype.js on first use.
*/
(function (root) {
  const PT = 72 / 25.4; // PDF points per mm
  const FONT_IDS = {
    'Bricolage Grotesque': 'bricolage-grotesque', Geist: 'geist', 'Geist Mono': 'geist-mono',
    'Space Grotesk': 'space-grotesk', 'Instrument Serif': 'instrument-serif', 'JetBrains Mono': 'jetbrains-mono',
  };
  const num = (v) => String(Number((+v).toFixed(4)));

  // ---------- colour ----------
  function hexToCmyk(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return [0, 0, 0, 100];
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255);
    const k = 1 - Math.max(r, g, b);
    if (k >= 1) return [0, 0, 0, 100];
    return [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k].map((v) => Math.round(v * 100));
  }
  // The ink mix for a colour: the layout's own value (from a brand guide) or a plain conversion.
  const cmykOf = (layout, color) => (layout.cmyk && layout.cmyk[String(color).toLowerCase()]) || hexToCmyk(color);
  const fillOp = (c) => `${c.map((v) => num(v / 100)).join(' ')} k\n`;
  const strokeOp = (c) => `${c.map((v) => num(v / 100)).join(' ')} K\n`;
  const JOIN = { miter: 0, round: 1, bevel: 2 }, CAP = { butt: 0, round: 1, square: 2 };

  // ---------- paths ----------
  // An SVG path (absolute or relative M L H V C Q Z) as PDF path operators, each point passed through tx.
  function svgPath(d, tx) {
    const tok = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) || [];
    let i = 0, cmd = '', cx = 0, cy = 0, sx = 0, sy = 0, out = '';
    const n = () => +tok[i++];
    const pt = (x, y) => { const [a, b] = tx(x, y); return `${num(a)} ${num(b)}`; };
    while (i < tok.length) {
      if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
      const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
      const ox = rel ? cx : 0, oy = rel ? cy : 0;
      if (C === 'Z') { out += 'h\n'; cx = sx; cy = sy; continue; }
      if (C === 'M') { cx = ox + n(); cy = oy + n(); sx = cx; sy = cy; out += `${pt(cx, cy)} m\n`; cmd = rel ? 'l' : 'L'; }
      else if (C === 'L') { cx = ox + n(); cy = oy + n(); out += `${pt(cx, cy)} l\n`; }
      else if (C === 'H') { cx = ox + n(); out += `${pt(cx, cy)} l\n`; }
      else if (C === 'V') { cy = oy + n(); out += `${pt(cx, cy)} l\n`; }
      else if (C === 'C') {
        const p = [ox + n(), oy + n(), ox + n(), oy + n(), ox + n(), oy + n()];
        out += `${pt(p[0], p[1])} ${pt(p[2], p[3])} ${pt(p[4], p[5])} c\n`;
        cx = p[4]; cy = p[5];
      } else if (C === 'Q') {
        const qx = ox + n(), qy = oy + n(), x = ox + n(), y = oy + n();
        out += quadToCubic(cx, cy, qx, qy, x, y, pt);
        cx = x; cy = y;
      } else throw new Error(`Unsupported path command ${cmd}`);
    }
    return out;
  }
  // PDF has no quadratic curves: the same curve as a cubic
  const quadToCubic = (x0, y0, qx, qy, x, y, pt) =>
    `${pt(x0 + (2 / 3) * (qx - x0), y0 + (2 / 3) * (qy - y0))} ${pt(x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y))} ${pt(x, y)} c\n`;

  // ---------- fonts ----------
  let opentypeReady = null;
  function loadOpentype() {
    opentypeReady ||= new Promise((res, rej) => {
      if (root.opentype) return res();
      const s = Object.assign(document.createElement('script'), { src: 'https://cdn.jsdelivr.net/npm/opentype.js@1.3.4/dist/opentype.min.js' });
      s.onload = res;
      s.onerror = () => { opentypeReady = null; rej(new Error('Could not load opentype.js (offline?)')); };
      document.head.appendChild(s);
    });
    return opentypeReady;
  }
  const fontCache = new Map();
  const parse = (url) => fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null)).then((buf) => (buf ? root.opentype.parse(buf) : null)).catch(() => null);
  // Fixed optical-size cuts (e.g. Bricolage's headline cut) live in assets/brand/fonts as <id>-opsz<N>-<weight>.ttf
  const FONT_DIR = new URL('../assets/brand/fonts/', document.currentScript.src);
  // Fontsource serves each weight/style as its own static font; falls back to the nearest it has, and says so.
  async function loadFont(family, weight, italic, notes, opsz) {
    const id = FONT_IDS[family];
    if (!id) throw new Error(`No print font for ${family}`);
    if (opsz) {
      const key = `${id}/opsz${opsz}-${weight}`;
      if (!fontCache.has(key)) fontCache.set(key, parse(new URL(`${id}-opsz${opsz}-${weight}.ttf`, FONT_DIR)));
      const cut = await fontCache.get(key);
      if (cut) return cut;
      notes.push(`${family} ${weight} has no optical size ${opsz} print font in assets/brand/fonts; used the standard cut`);
    }
    const style = italic ? 'italic' : 'normal';
    const tries = [`${weight}-${style}`, `${weight}-normal`, `400-${style}`, '400-normal'];
    for (const t of tries) {
      const key = `${id}/${t}`;
      if (!fontCache.has(key)) fontCache.set(key, parse(`https://cdn.jsdelivr.net/fontsource/fonts/${id}@latest/latin-${t}.woff`));
      const font = await fontCache.get(key);
      if (font) {
        if (t !== tries[0]) notes.push(`${family} ${weight}${italic ? ' italic' : ''} isn't available as a print font; used ${t.replace('-', ' ')}`);
        return font;
      }
    }
    throw new Error(`Could not download the ${family} font`);
  }

  // Text as filled glyph outlines, laid out like the SVG: kerning on, letter-spacing between letters, anchored
  // start/middle/end. Colour tags ([orange]…[/]) become runs, each filled with its own ink.
  async function textOps(layout, it, notes) {
    const font = await loadFont(it.font, it.weight || 400, it.italic, notes, it.opsz);
    const glyphs = []; // [{ g, color }]
    root.MKCard.runs(it.text, it.color).forEach((r) => font.stringToGlyphs(r.text).forEach((g) => glyphs.push({ g, color: r.color })));
    const scale = it.size / font.unitsPerEm, track = (it.tracking || 0) * it.size;
    const xs = [];
    let x = 0;
    glyphs.forEach(({ g }, i) => {
      xs.push(x);
      x += g.advanceWidth * scale;
      if (i < glyphs.length - 1) x += font.getKerningValue(g, glyphs[i + 1].g) * scale + track;
    });
    const start = it.x - (it.align === 'end' ? x : it.align === 'middle' ? x / 2 : 0);
    let out = '', color = null;
    const pt = (px, py) => `${num(px)} ${num(py)}`;
    glyphs.forEach(({ g, color: gc }, i) => {
      if (gc !== color) { // a new run: fill what came before, switch ink
        if (color !== null) out += 'f\n';
        out += fillOp(cmykOf(layout, gc));
        color = gc;
      }
      let cx = 0, cy = 0;
      for (const c of g.getPath(start + xs[i], it.y, it.size).commands) {
        if (c.type === 'M') out += `${pt(c.x, c.y)} m\n`;
        else if (c.type === 'L') out += `${pt(c.x, c.y)} l\n`;
        else if (c.type === 'C') out += `${pt(c.x1, c.y1)} ${pt(c.x2, c.y2)} ${pt(c.x, c.y)} c\n`;
        else if (c.type === 'Q') out += quadToCubic(cx, cy, c.x1, c.y1, c.x, c.y, pt);
        else if (c.type === 'Z') { out += 'h\n'; continue; }
        cx = c.x; cy = c.y;
      }
    });
    return color !== null ? `${out}f\n` : '';
  }

  // ---------- one side ----------
  // alphas collects the opacities used (as % names like A40), which the page declares as ExtGState resources
  async function sideOps(layout, side, notes, alphas) {
    const { W, H } = root.MKCard;
    let s = `${fillOp(cmykOf(layout, layout.bg))}0 0 ${num(W)} ${num(H)} re f\n`;
    for (const it of layout[side] || []) {
      if (it.hidden) continue;
      const start = s.length, op = root.MKCard.opacityOf(it);
      if (it.type === 'rect') s += `${fillOp(cmykOf(layout, it.color))}${num(it.x)} ${num(it.y)} ${num(it.w)} ${num(it.h)} re f\n`;
      else if (it.type === 'logo') {
        const G = root.MKLogo.GEOM, k = it.h / (G.H + 2 * G.PAD);
        const tx = (x, y) => [it.x + (x + G.PAD) * k, it.y + (y + G.PAD) * k];
        // filled shapes with holes, so even-odd; the outline version has its own shape list and accent index
        const outline = it.style === 'outline', accent = outline ? G.OUTLINE_ACCENT : G.ACCENT_PART;
        (outline ? G.OUTLINE : G.FILLED).forEach((d, i) => { s += fillOp(cmykOf(layout, i === accent ? it.accent : it.fg)) + svgPath(d, tx) + 'f*\n'; });
      } else if (it.type === 'qr') {
        s += `${fillOp(cmykOf(layout, it.bg))}${num(it.x)} ${num(it.y)} ${num(it.size)} ${num(it.size)} re f\n`;
        const qr = root.qrcode(0, 'M');
        qr.addData(it.data);
        qr.make();
        const count = qr.getModuleCount(), cell = (it.size - 2 * it.pad) / count;
        let cells = '';
        for (let r = 0; r < count; r++) {
          for (let c = 0; c < count; c++) {
            if (!qr.isDark(r, c)) continue;
            let run = 1;
            while (c + run < count && qr.isDark(r, c + run)) run++; // one rectangle per run of dark modules
            cells += `${num(it.x + it.pad + c * cell)} ${num(it.y + it.pad + r * cell)} ${num(run * cell)} ${num(cell)} re\n`;
            c += run - 1;
          }
        }
        s += `${fillOp(cmykOf(layout, it.color))}${cells}f\n`;
      } else if (it.type === 'pattern') {
        // clipped to its area: q … re W n … Q
        const d = root.MKCard.patternPath(it);
        if (d) s += `q\n${num(it.x)} ${num(it.y)} ${num(it.w)} ${num(it.h)} re W n\n${fillOp(cmykOf(layout, it.color))}${svgPath(d, (x, y) => [x, y])}f\nQ\n`;
      } else if (it.type === 'svg') {
        // imported drawing: paths are already plain M/L/C/Z in the drawing's units (converted on import)
        const [vx, vy, vw, vh] = it.vb, kx = it.w / vw, ky = it.h / vh;
        const tx = (x, y) => [it.x + (x - vx) * kx, it.y + (y - vy) * ky];
        for (const p of it.paths || []) {
          const path = svgPath(p.d, tx);
          if (p.fill && p.fill !== 'none') s += fillOp(cmykOf(layout, p.fill)) + path + (p.rule === 'evenodd' ? 'f*\n' : 'f\n');
          if (p.stroke && p.sw) {
            s += `${strokeOp(cmykOf(layout, p.stroke))}${num(p.sw * (kx + ky) / 2)} w ${JOIN[p.join] || 0} j ${CAP[p.cap] || 0} J\n${path}S\n`;
          }
        }
      } else if (it.type === 'text' && it.text.trim()) {
        s += await textOps(layout, it, notes);
      }
      if (op < 1 && s.length > start) { // see-through: this item's fills and strokes use the opacity
        const name = `A${Math.round(op * 100)}`;
        alphas.add(name);
        s = `${s.slice(0, start)}q /${name} gs\n${s.slice(start)}Q\n`;
      }
    }
    return s;
  }

  // ---------- file ----------
  async function deflate(str) {
    const stream = new Blob([str]).stream().pipeThrough(new CompressionStream('deflate'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  /** Both sides as a 2-page CMYK PDF. Returns { blob, notes } (notes: font substitutions). */
  async function buildPdf(layout, { cropMarks = true } = {}) {
    await loadOpentype();
    const { W, H, BLEED } = root.MKCard;
    const M = cropMarks ? 10 : 0; // mm of slug around the bleed for crop marks
    const pw = (W + 2 * M) * PT, ph = (H + 2 * M) * PT;
    const box = (inset) => `[${num((M + inset) * PT)} ${num((M + inset) * PT)} ${num(pw - (M + inset) * PT)} ${num(ph - (M + inset) * PT)}]`;
    const notes = [];
    const streams = [], pageAlphas = [];
    for (const side of ['front', 'back']) {
      const alphas = new Set();
      // flip to mm with y down, origin at the bleed corner: every item draws in its layout coordinates
      let s = `q\n${num(PT)} 0 0 ${num(-PT)} ${num(M * PT)} ${num(ph - M * PT)} cm\n${await sideOps(layout, side, notes, alphas)}`;
      pageAlphas.push(alphas);
      if (cropMarks) {
        const gap = 1, lw = 0.25 / PT; // marks start 1 mm clear of the bleed, 0.25 pt thick, in registration colour
        s += `${num(lw)} w 1 1 1 1 K\n`;
        [BLEED, W - BLEED].forEach((x) => { s += `${num(x)} ${-M} m ${num(x)} ${-gap} l S\n${num(x)} ${num(H + gap)} m ${num(x)} ${num(H + M)} l S\n`; });
        [BLEED, H - BLEED].forEach((y) => { s += `${-M} ${num(y)} m ${-gap} ${num(y)} l S\n${num(W + gap)} ${num(y)} m ${num(W + M)} ${num(y)} l S\n`; });
      }
      streams.push(await deflate(`${s}Q\n`));
    }
    const enc = new TextEncoder();
    const parts = [new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x36, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a])]; // %PDF-1.6 + binary marker
    let size = parts[0].length;
    const offsets = [];
    const obj = (n, body, stream) => {
      offsets[n] = size;
      const head = enc.encode(`${n} 0 obj\n${body}\n${stream ? 'stream\n' : 'endobj\n'}`);
      parts.push(head);
      size += head.length;
      if (stream) {
        const tail = enc.encode('\nendstream\nendobj\n');
        parts.push(stream, tail);
        size += stream.length + tail.length;
      }
    };
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>');
    streams.forEach((st, i) => {
      const p = 3 + i * 2, alphas = [...pageAlphas[i]];
      // opacity: one ExtGState per value; the transparency group makes see-through items blend in CMYK, not RGB
      const res = alphas.length
        ? `/Resources << /ExtGState << ${alphas.map((a) => `/${a} << /Type /ExtGState /ca ${num(+a.slice(1) / 100)} /CA ${num(+a.slice(1) / 100)} >>`).join(' ')} >> >> /Group << /Type /Group /S /Transparency /CS /DeviceCMYK >>`
        : '/Resources << >>';
      obj(p, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(pw)} ${num(ph)}] /BleedBox ${box(0)} /TrimBox ${box(BLEED)} ${res} /Contents ${p + 1} 0 R >>`);
      obj(p + 1, `<< /Length ${st.length} /Filter /FlateDecode >>`, st);
    });
    const date = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
    obj(7, `<< /Title (Mayank Katrodia business card - CMYK print, 3.5 x 2 in + 3 mm bleed) /Creator (MK card editor) /CreationDate (D:${date}Z) >>`);
    const xref = size;
    let x = `xref\n0 8\n0000000000 65535 f \n`;
    for (let n = 1; n <= 7; n++) x += `${String(offsets[n]).padStart(10, '0')} 00000 n \n`;
    x += `trailer\n<< /Size 8 /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    parts.push(enc.encode(x));
    return { blob: new Blob(parts, { type: 'application/pdf' }), notes };
  }

  root.MKCardPdf = { buildPdf, cmykOf, hexToCmyk };
})(window);
