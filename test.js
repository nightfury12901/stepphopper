'use strict';
// Plays many random games to shake out rule bugs. Run: node test.js
const assert = require('assert');
const {Game, GameError, BOARD} = require('./engine');
let seed = 1;
const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rand() * a.length)];

assert.strictEqual(BOARD.length, 64);
assert.strictEqual(BOARD.filter(t => t.type === 'state').length, 44);
let finished = 0, actions = 0;
for (let g = 0; g < 500; g++) {
  const game = new Game(rand), n = 2 + g % 5;
  for (let i = 0; i < n; i++) game.addPlayer('p' + i, 'P' + i);
  for (const key of ['doubleRent','vacationCash','noPrisonRent','mortgage','evenBuild','randomOrder'])
    game.act('p0', {type:'settings', key, value: rand() < 0.5});
  game.act('p0', {type:'start'});
  for (let step = 0; step < 6000 && game.status === 'playing'; step++) {
    let id = game.turn, p = game.p(id), msg;
    const owned = Object.keys(game.props).map(Number);
    const r = rand();
    if (r < 0.2 && owned.length) {
      const tile = pick(owned); id = game.props[tile].owner;
      msg = {type:pick(['build','build','build','sell','mortgage','unmortgage']), tile};
    } else if (r < 0.25 && owned.length) {
      const tile = pick(owned), from = game.props[tile].owner;
      const to = pick(game.alive().filter(x => x.id !== from));
      id = from; msg = {type:'offer', to:to.id, give:{props:[tile]}, want:{cash:Math.floor(rand()*200)}};
    } else if (r < 0.3 && game.trades.length) {
      const t = pick(game.trades); id = t.to; msg = {type:pick(['accept','decline']), id:t.id};
    } else if (p.cash < 0) msg = {type: rand() < 0.1 ? 'bankrupt' : 'end'};
    else if (game.phase === 'roll') msg = {type: p.jail && rand() < 0.3 ? 'payfine' : 'roll'};
    else if (game.phase === 'buy') msg = {type: p.cash >= BOARD[p.pos].price ? 'buy' : 'skipbuy'};
    else msg = {type:'end'};
    try { game.act(id, msg); actions++; } catch (e) { if (!(e instanceof GameError)) throw e; }
    for (const q of game.players) assert(Number.isInteger(q.cash) && q.pos >= 0 && q.pos < 64, 'bad player state');
    for (const o of Object.values(game.props)) {
      assert(!game.p(o.owner).bankrupt, 'bankrupt player still owns property');
      assert(o.houses >= 0 && o.houses <= 5 && !(o.mortgaged && o.houses), 'bad property state');
    }
    if (game.status === 'playing') assert(!game.p(game.turn).bankrupt, 'turn stuck on bankrupt player');
  }
  if (game.status === 'over') finished++;
}
console.log(`OK: 500 games, ${finished} played to a winner, ${actions} actions.`);
