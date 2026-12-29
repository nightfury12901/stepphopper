'use strict';
// Runs the game on your own computer: node local.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const app = require('./lib/app');

const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
  const route = new URL(req.url, 'http://x').pathname;
  if (route === '/') {
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
    return res.end(fs.readFileSync(path.join(__dirname, 'public', 'index.html')));
  }
  const name = route.replace('/api/', '');
  if (route.startsWith('/api/') && Object.hasOwn(app, name)) return app[name](req, res);
  res.writeHead(404); res.end('Not found');
}).listen(PORT, () => console.log(`Statehopper running at http://localhost:${PORT}`));
