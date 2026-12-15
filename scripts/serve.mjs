// 로컬 미리보기: node scripts/serve.mjs [port]  (Worker 의 깔끔한 주소 규칙을 흉내)
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const PORT = Number(process.argv[2] || 8787);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' };

async function tryFile(f) { try { const s = await fs.stat(f); return s.isFile() ? f : null; } catch { return null; } }

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  let p = decodeURIComponent(u.pathname);
  if (p.length > 1 && p.endsWith('/')) { res.writeHead(301, { Location: p.replace(/\/+$/, '') }); return res.end(); }
  if (p === '/api/partner' && req.method === 'POST') {
    let body = ''; req.on('data', (c) => (body += c)); req.on('end', () => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: true, id: 'local-test', echo: body.length })); });
    return;
  }
  const base = path.join(ROOT, p);
  const f = (await tryFile(base)) || (await tryFile(base + '.html')) || (await tryFile(path.join(base, 'index.html')));
  if (!f) { res.writeHead(404, { 'Content-Type': TYPES['.html'] }); return res.end(await fs.readFile(path.join(ROOT, '404.html'))); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(await fs.readFile(f));
}).listen(PORT, '127.0.0.1', () => console.log('serving http://127.0.0.1:' + PORT));
