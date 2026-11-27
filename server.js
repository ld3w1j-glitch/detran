// Servidor do simulado: uma única página, sem dependências.
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const pagina = fs.readFileSync(path.join(__dirname, 'index.html'));
const compactada = zlib.gzipSync(pagina, { level: 9 });
const porta = process.env.PORT || 3000;

http.createServer((req, res) => {
  const rota = req.url.split('?')[0];
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }
  if (rota === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('ok');
  }
  if (rota !== '/' && rota !== '/index.html') {
    res.writeHead(302, { Location: '/' });
    return res.end();
  }
  const gzip = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  const corpo = gzip ? compactada : pagina;
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': corpo.length,
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    Vary: 'Accept-Encoding',
    ...(gzip && { 'Content-Encoding': 'gzip' }),
  });
  res.end(req.method === 'HEAD' ? undefined : corpo);
}).listen(porta, '0.0.0.0', () => console.log('Simulado no ar na porta ' + porta));
