'use strict';
// Zero-dependency server: static page + JSON API + long polling.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const {Game, GameError, BOARD} = require('./engine');

const PORT = process.env.PORT || 3000;
const rooms = new Map();           // code -> {game, v, waiting:Set, seen}
const page = () => fs.readFileSync(path.join(__dirname, 'public', 'index.html'));

const id = n => crypto.randomBytes(n).toString('hex');
const send = (res, status, body) => {
  res.writeHead(status, {'Content-Type':'application/json', 'Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
};
// Tokens stay secret: players are shown to each other by a separate public id.
const snapshot = (room, token) => ({v:room.v, you:room.ids.get(token) || null, game:room.game.view()});

function bump(room) {
  room.v++; room.seen = Date.now();
  for (const w of room.waiting) w.flush();
  room.waiting.clear();
}

function handle(msg) {
  if (msg.type === 'create' || msg.type === 'join') {
    let code, room;
    if (msg.type === 'create') {
      if (rooms.size >= 500) throw new GameError('Server is busy. Try later.');
      do code = id(3).toUpperCase(); while (rooms.has(code));
      room = {game:new Game(), v:0, waiting:new Set(), ids:new Map(), seen:Date.now()};
    } else {
      code = String(msg.room || '').trim().toUpperCase();
      room = rooms.get(code);
      if (!room) throw new GameError('No room with that code.');
    }
    const token = id(16), pid = id(4);
    room.game.addPlayer(pid, msg.name);
    room.ids.set(token, pid); rooms.set(code, room); bump(room);
    return {room:code, token, ...snapshot(room, token)};
  }
  const room = rooms.get(String(msg.room));
  if (!room || !room.ids.has(msg.token)) throw new GameError('Room not found.');
  room.game.act(room.ids.get(msg.token), msg);
  bump(room);
  return snapshot(room, msg.token);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
    return res.end(page());
  }
  if (req.method === 'GET' && url.pathname === '/board') return send(res, 200, BOARD);
  if (req.method === 'GET' && url.pathname === '/state') {
    const room = rooms.get(url.searchParams.get('room'));
    const token = url.searchParams.get('token');
    if (!room || !room.ids.has(token)) return send(res, 404, {error:'Room not found.'});
    room.seen = Date.now();
    if (Number(url.searchParams.get('v')) !== room.v) return send(res, 200, snapshot(room, token));
    const w = {flush() { clearTimeout(w.timer); send(res, 200, snapshot(room, token)); }};
    w.timer = setTimeout(() => { room.waiting.delete(w); w.flush(); }, 25000);
    room.waiting.add(w);
    res.on('close', () => { clearTimeout(w.timer); room.waiting.delete(w); });
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 10000) req.destroy(); });
    req.on('end', () => {
      try {
        const msg = JSON.parse(body);
        if (!msg || typeof msg !== 'object') throw new GameError('Bad request.');
        send(res, 200, handle(msg));
      } catch (e) {
        if (!(e instanceof GameError)) console.error(e);
        send(res, 400, {error: e instanceof GameError ? e.message : 'Bad request.'});
      }
    });
    return;
  }
  send(res, 404, {error:'Not found'});
});

// forget rooms nobody has touched for 6 hours
setInterval(() => {
  for (const [code, r] of rooms) if (Date.now() - r.seen > 6 * 3600e3) rooms.delete(code);
}, 600e3).unref();

server.listen(PORT, () => console.log(`Statehopper running at http://localhost:${PORT}`));
