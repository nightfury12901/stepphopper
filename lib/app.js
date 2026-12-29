'use strict';
// The three API calls, shared by Vercel (api/*.js) and local.js.
const crypto = require('crypto');
const {Game, GameError, BOARD} = require('../engine');
const store = require('./store');

const id = n => crypto.randomBytes(n).toString('hex');
const send = (res, status, body) => {
  res.writeHead(status, {'Content-Type':'application/json', 'Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
};
const load = async code => /^[0-9A-F]{6}$/.test(code) ? store.get(code) : null;
const revive = data => Object.assign(new Game(), data);
const member = (room, token) => room && Object.hasOwn(room.ids, token);
// Tokens stay secret: players are shown to each other by a separate public id.
const snapshot = (room, token, game) => ({v:room.v, you:room.ids[token] || null, game:game.view()});

async function handle(msg) {
  const creating = msg.type === 'create', joining = msg.type === 'join';
  // retry if another player's move was saved in between
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = creating ? id(3).toUpperCase() : String(msg.room || '').trim().toUpperCase();
    const room = creating ? {v:0, ids:{}, game:{}} : await load(code);
    if (!room) throw new GameError(joining ? 'No room with that code.' : 'Room not found.');
    const game = revive(room.game);
    let token = String(msg.token);
    if (creating || joining) {
      token = id(16);
      const pid = id(4);
      game.addPlayer(pid, msg.name);
      room.ids[token] = pid;
    } else {
      if (!member(room, token)) throw new GameError('Room not found.');
      game.act(room.ids[token], msg);
    }
    const oldV = room.v;
    room.v++; room.game = game;
    if (await store.save(code, room, oldV)) {
      const snap = snapshot(room, token, game);
      return creating || joining ? {room:code, token, ...snap} : snap;
    }
  }
  throw new GameError('The room is busy. Try again.');
}

function readBody(req) {
  if (req.body !== undefined) return Promise.resolve(typeof req.body === 'string' ? req.body : JSON.stringify(req.body));
  return new Promise((done, fail) => {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 10000) req.destroy(); });
    req.on('end', () => done(body));
    req.on('error', fail);
  });
}

// every handler answers with a readable error instead of crashing
const safe = fn => async (req, res) => {
  try { await fn(req, res); }
  catch (e) {
    const known = e instanceof GameError || e instanceof SyntaxError;
    if (!known) console.error(e);
    send(res, known ? 400 : 500, {error: e instanceof GameError ? e.message : known ? 'Bad request.' : e.message});
  }
};

module.exports = {
  board: safe(async (req, res) => send(res, 200, BOARD)),
  state: safe(async (req, res) => {
    const q = new URL(req.url, 'http://x').searchParams;
    const room = await load(q.get('room') || ''), token = q.get('token') || '';
    if (!member(room, token)) return send(res, 404, {error:'Room not found.'});
    if (Number(q.get('v')) === room.v) return send(res, 200, {same:true});
    send(res, 200, snapshot(room, token, revive(room.game)));
  }),
  action: safe(async (req, res) => {
    if (req.method !== 'POST') return send(res, 405, {error:'Use POST.'});
    const msg = JSON.parse(await readBody(req));
    if (!msg || typeof msg !== 'object') throw new GameError('Bad request.');
    send(res, 200, await handle(msg));
  }),
};
