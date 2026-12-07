/*
  MK logo — the single source of truth for the mark.
  M: Mayank's traced wireframe M (mirrored for symmetry). K: 22-row pixel K, one accent pixel at its top tip.
  Used by the site (window.MKLogo), the PNG business card (drawLogo) and tools/export-logo.js (Node).
*/
(function (root) {
  // Traced from the design drawing (957 x 1045 px), mirrored about x = 480.
  const SRC_OUTLINE = [[10, 1037], [10, 10], [230, 10], [480, 380], [730, 10], [950, 10], [950, 1037], [746, 1037], [746, 312], [480, 705], [214, 312], [214, 1037]];
  const SRC_LINES = [
    [10, 10, 214, 312], [10, 10, 214, 1037], [214, 312, 10, 1037], [230, 10, 214, 312],
    [950, 10, 746, 312], [950, 10, 746, 1037], [746, 312, 950, 1037], [730, 10, 746, 312],
    [214, 312, 569, 574], [746, 312, 391, 574], [230, 10, 480, 705], [730, 10, 480, 705], [480, 380, 391, 574], [480, 380, 569, 574],
  ];

  const H = 616; // mark height in logo units
  const ROWS = 22; // K pixel rows; each pixel is exactly H / ROWS tall, so the K matches the M's height
  const CELL = H / ROWS;
  const S = H / (1037 - 10);
  const X = (x) => (x - 10) * S;
  const Y = (y) => (y - 10) * S;
  const M_RIGHT = X(950); // K pixels start at the M's right edge
  const K_COLS = 14;
  const W = M_RIGHT + K_COLS * CELL;
  const PAD = 8; // room for outline strokes
  const VIEWBOX = `${-PAD} ${-PAD} ${(W + 2 * PAD).toFixed(1)} ${H + 2 * PAD}`;

  const M_POINTS = SRC_OUTLINE.map(([x, y]) => [X(x), Y(y)]);
  const M_PATH = 'M' + M_POINTS.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L') + 'Z';
  const M_LINES = SRC_LINES.map(([a, b, c, d]) => [X(a), Y(b), X(c), Y(d)]);

  // Clean 45-degree pixel staircase: each arm 4 pixels thick, 1 column per row.
  const K_CELLS = [];
  for (let r = 0; r < ROWS; r++) {
    const a = r < ROWS / 2 ? ROWS / 2 - 1 - r : r - ROWS / 2;
    for (let c = a; c < a + 4; c++) K_CELLS.push([r, c]);
  }
  const ACCENT_CELL = K_CELLS.filter(([r]) => r === 0).reduce((m, c) => (c[1] > m[1] ? c : m));
  const PX = CELL * 0.86; // pixel size; the rest is the gap between pixels
  const PX_OFF = (CELL - PX) / 2;
  const isAccent = ([r, c]) => r === ACCENT_CELL[0] && c === ACCENT_CELL[1];
  const cellRect = ([r, c]) => [M_RIGHT + c * CELL + PX_OFF, r * CELL + PX_OFF, PX];

  const CUT = 5; // width of the mesh cut-lines (filled) and of strokes (outline)

  /**
   * SVG markup for the logo.
   * opts.style: 'filled' (solid M with mesh lines cut out, solid pixels) or 'outline' (all strokes)
   * opts.fg / opts.accent: any CSS colour, including 'currentColor' or 'var(--accent)'
   * opts.mesh: false drops the mesh lines (for small sizes like favicons)
   * opts.id: unique id prefix when several logos share one page (filled mask)
   */
  function buildLogo(opts = {}) {
    const style = opts.style || 'filled';
    const fg = opts.fg || '#FAFAFA';
    const accent = opts.accent || '#FF4D00';
    const mesh = opts.mesh !== false;
    const id = opts.id || 'mk';
    const cls = opts.className ? ` class="${opts.className}"` : '';
    const title = opts.title === false ? '' : '<title>MK — Mayank Katrodia</title>';
    const lines = (attrs) =>
      M_LINES.map(([a, b, c, d]) => `<line x1="${a.toFixed(2)}" y1="${b.toFixed(2)}" x2="${c.toFixed(2)}" y2="${d.toFixed(2)}" ${attrs}/>`).join('');
    const px = (paint) =>
      K_CELLS.map((cell) => {
        const [x, y, s] = cellRect(cell);
        return `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${s.toFixed(2)}" height="${s.toFixed(2)}" ${paint(isAccent(cell) ? accent : fg)}/>`;
      }).join('');

    let body;
    if (style === 'outline') {
      body =
        `<g style="fill:none;stroke:${fg}" stroke-width="${CUT}" stroke-linejoin="miter">` +
        `<path d="${M_PATH}"/>${mesh ? lines('') : ''}</g>` +
        `<g fill="none" stroke-width="${CUT * 0.8}">${px((c) => `style="stroke:${c}"`)}</g>`;
    } else {
      const mask = mesh
        ? `<defs><mask id="${id}-cut" maskUnits="userSpaceOnUse" x="${-PAD}" y="${-PAD}" width="${W + 2 * PAD}" height="${H + 2 * PAD}">` +
          `<rect x="${-PAD}" y="${-PAD}" width="${W + 2 * PAD}" height="${H + 2 * PAD}" fill="#fff"/>${lines(`stroke="#000" stroke-width="${CUT}"`)}</mask></defs>`
        : '';
      body = `${mask}<path d="${M_PATH}" style="fill:${fg}"${mesh ? ` mask="url(#${id}-cut)"` : ''}/>${px((c) => `style="fill:${c}"`)}`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}"${cls} role="img" aria-label="MK logo">${title}${body}</svg>`;
  }

  /** Draw the filled logo on a 2D canvas: top-left at (x, y), height h. Mesh lines are real cut-outs. */
  function drawLogo(ctx, x, y, h, opts = {}) {
    const scale = h / H;
    const off = document.createElement('canvas');
    off.width = Math.ceil(W * scale) + 2;
    off.height = Math.ceil(H * scale) + 2;
    const o = off.getContext('2d');
    o.scale(scale, scale);
    o.fillStyle = opts.fg || '#FAFAFA';
    o.fill(new Path2D(M_PATH));
    if (opts.mesh !== false) {
      o.globalCompositeOperation = 'destination-out';
      o.lineWidth = CUT;
      for (const [a, b, c, d] of M_LINES) {
        o.beginPath();
        o.moveTo(a, b);
        o.lineTo(c, d);
        o.stroke();
      }
      o.globalCompositeOperation = 'source-over';
    }
    for (const cell of K_CELLS) {
      const [px, py, s] = cellRect(cell);
      o.fillStyle = isAccent(cell) ? opts.accent || '#FF4D00' : opts.fg || '#FAFAFA';
      o.fillRect(px, py, s, s);
    }
    ctx.drawImage(off, x, y);
    return { width: W * scale, height: h };
  }

  const api = { buildLogo, drawLogo, ASPECT: W / H, VIEWBOX, GEOM: { W, H, PAD, CUT, M_POINTS, M_LINES, K_CELLS, cellRect, isAccent } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MKLogo = api;
})(typeof window !== 'undefined' ? window : globalThis);
