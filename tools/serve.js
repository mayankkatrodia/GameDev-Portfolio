#!/usr/bin/env node
/*
  Local server for working on the site: serves the repo as static files, and lets the card editor
  (tools/card-editor.html) save its files straight into assets/brand/ as you work.

    node tools/serve.js          → http://localhost:5500
    node tools/serve.js 8080     → another port

  It listens on this computer only (127.0.0.1) and can write just the four card files below, nothing else.
  GitHub Pages has no such endpoint, so on the live site the editor falls back to its folder picker.
*/
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BRAND = path.join(ROOT, 'assets', 'brand');
const PORT = +process.argv[2] || 5500;
const WRITABLE = new Set(['business-card.json', 'business-card-front.svg', 'business-card-back.svg', 'business-card-print.pdf']);
const MAX_UPLOAD = 10 * 1024 * 1024;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm', '.pdf': 'application/pdf',
  '.ttf': 'font/ttf', '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8', '.vcf': 'text/vcard', '.eps': 'application/postscript',
};

function send(res, code, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

// The editor asks whether it can save here.
function ping(req, res) {
  send(res, 200, JSON.stringify({ ok: true, files: [...WRITABLE] }), 'application/json');
}

// PUT /__card/file/<name>: replace one card file in assets/brand with the request body.
function saveFile(req, res, name) {
  if (!WRITABLE.has(name)) return send(res, 403, 'Not a card file');
  // only pages served from this server may write (blocks other sites poking at localhost)
  const origin = req.headers.origin;
  if (origin && origin !== `http://localhost:${PORT}` && origin !== `http://127.0.0.1:${PORT}`) return send(res, 403, 'Wrong origin');
  const chunks = [];
  let size = 0;
  req.on('data', (c) => {
    size += c.length;
    if (size > MAX_UPLOAD) { send(res, 413, 'Too large'); req.destroy(); return; }
    chunks.push(c);
  });
  req.on('end', () => {
    if (res.writableEnded) return;
    const body = Buffer.concat(chunks);
    if (name.endsWith('.json')) {
      try { JSON.parse(body.toString('utf8')); } catch { return send(res, 400, 'Not valid JSON'); }
    }
    // write to a temp file first so a failed save never leaves half a file
    const target = path.join(BRAND, name), tmp = `${target}.tmp`;
    fs.writeFile(tmp, body, (err) => {
      if (err) return send(res, 500, err.message);
      fs.rename(tmp, target, (err2) => (err2 ? send(res, 500, err2.message) : send(res, 200, 'saved')));
    });
  });
}

function serveStatic(req, res, urlPath) {
  let file = path.normalize(path.join(ROOT, decodeURIComponent(urlPath)));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return send(res, 403, 'Forbidden');
  fs.stat(file, (err, st) => {
    if (!err && st.isDirectory()) file = path.join(file, 'index.html');
    fs.readFile(file, (err2, data) => {
      if (err2) return send(res, 404, 'Not found');
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      res.end(data);
    });
  });
}

http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname === '/__card/ping' && req.method === 'GET') return ping(req, res);
  const m = /^\/__card\/file\/([\w.-]+)$/.exec(url.pathname);
  if (m && req.method === 'PUT') return saveFile(req, res, m[1]);
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
  serveStatic(req, res, url.pathname);
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Portfolio on http://localhost:${PORT}  (card editor: http://localhost:${PORT}/tools/card-editor.html)`);
});
