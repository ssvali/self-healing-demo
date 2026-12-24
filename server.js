// Tiny static server for the demo page (no dependencies).
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT || 4173);
const file = path.join(__dirname, 'public', 'index.html');

http
  .createServer((req, res) => {
    if (req.url.split('?')[0] !== '/') {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(file).pipe(res);
  })
  .listen(PORT, () => console.log(`Demo app: http://localhost:${PORT}/?v=1`));
