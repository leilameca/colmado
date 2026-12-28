// Servidor solo para probar en este equipo: node servidor-local.js
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, 'juego');
const tipos = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
http.createServer((q, r) => {
  let u; try { u = decodeURIComponent(q.url.split('?')[0]); } catch { r.writeHead(400).end(); return; }
  const f = path.join(raiz, u.endsWith('/') ? u + 'index.html' : u);
  if (!f.startsWith(raiz + path.sep)) { r.writeHead(403).end(); return; }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404).end('No existe'); return; } r.writeHead(200, { 'Content-Type': (tipos[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' }); r.end(d); });
}).listen(5180, '127.0.0.1', () => console.log('http://127.0.0.1:5180'));
