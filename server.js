// Server local simplu: node server.js  ->  http://localhost:8190
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = +process.env.PORT || 8190, rad = __dirname;
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(rad, path.normalize(p));
  if (!f.startsWith(rad)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => {
    if (err) {
      if (p.endsWith('harta/harta.html')) { res.writeHead(200, { 'Content-Type': TIP['.html'] }); return res.end('<body style="font:16px system-ui;padding:24px;background:#4f9fc4;color:#fff">Harta lipsește. Pune codul hărții în <b>src/harta/harta.html</b>.</body>'); }
      res.writeHead(404); return res.end('nu există');
    }
    res.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`Jocul rulează la http://localhost:${PORT}`));
