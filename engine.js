'use strict';
// Game rules. Pure logic: no networking, so it can be tested on its own.

// [name, code, colour, [state, price]...] from cheapest to dearest
const COUNTRIES = [
  ['Nigeria','NG','#1f9d55',[['Kano',60],['Rivers',60],['Lagos',80]]],
  ['Argentina','AR','#5bb8e8',[['Mendoza',90],['Córdoba',100],['Buenos Aires',110]]],
  ['India','IN','#ff8c1a',[['Kerala',120],['Tamil Nadu',120],['Karnataka',130],['Maharashtra',140]]],
  ['Brazil','BR','#e3c000',[['Bahia',160],['Paraná',160],['Rio de Janeiro',170],['São Paulo',180]]],
  ['Mexico','MX','#b0413e',[['Oaxaca',190],['Yucatán',190],['Jalisco',200],['Nuevo León',210]]],
  ['South Africa','ZA','#8a5a2b',[['KwaZulu-Natal',220],['Western Cape',230],['Gauteng',240]]],
  ['China','CN','#e0322f',[['Sichuan',250],['Zhejiang',250],['Jiangsu',260],['Guangdong',270]]],
  ['Italy','IT','#0f8b8d',[['Sicily',280],['Veneto',280],['Tuscany',290],['Lombardy',300]]],
  ['Germany','DE','#6b7280',[['Saxony',310],['Hesse',310],['Berlin',320],['Bavaria',330]]],
  ['Japan','JP','#e8639b',[['Hokkaido',340],['Osaka',350],['Tokyo',370]]],
  ['Australia','AU','#7c4dcc',[['Queensland',380],['Western Australia',380],['Victoria',390],['New South Wales',400]]],
  ['USA','US','#2456c8',[['Florida',420],['Texas',430],['New York',460],['California',500]]],
];

// Board runs clockwise from the top-left corner: 4 corners + 15 tiles per side.
// Numbers are country indexes (that country's next state).
const SIDES = [
  [0,0,'S',0,'T',1,1,'A',1,'S',2,2,'U',2,2],
  [3,3,'S',3,3,4,4,'A',4,4,'S',5,5,'S',5],
  [6,6,'S',6,6,7,7,'A',7,7,'S',8,8,8,8],
  [9,9,'S',9,'U',10,10,'A',10,10,'T',11,11,11,11],
];

function buildBoard() {
  const tiles = [];
  const used = COUNTRIES.map(() => 0);
  const corners = [{type:'start',name:'Start'},{type:'prison',name:'Prison'},
    {type:'vacation',name:'Vacation'},{type:'arrest',name:'Go to Prison'}];
  const airports = ['Delhi Airport','São Paulo Airport','Frankfurt Airport','New York Airport'];
  const utils = ['Power Grid','Water Works'];
  let a = 0, u = 0;
  SIDES.forEach((side, s) => {
    tiles.push(corners[s]);
    side.forEach(x => {
      if (x === 'S') tiles.push({type:'surprise',name:'Surprise'});
      else if (x === 'T') tiles.push({type:'tax',name:'Tax',amount:150});
      else if (x === 'A') tiles.push({type:'airport',name:airports[a++],price:200});
      else if (x === 'U') tiles.push({type:'utility',name:utils[u++],price:150});
      else {
        const [country, code, color, states] = COUNTRIES[x];
        const [name, price] = states[used[x]++];
        const base = Math.round(price * 0.08);
        tiles.push({type:'state',name,price,country,code,color,group:x,
          house: 50 * (Math.floor(x / 3) + 1),
          rents:[base, base*5, base*14, base*30, base*40, base*50]});
      }
    });
  });
  return tiles;
}
const BOARD = buildBoard();

const START_CASH = 2000, SALARY = 500, LAND_START = 600, FINE = 100, MAX_PLAYERS = 6;
const TOKENS = ['#ef4444','#3b82f6','#22c55e','#eab308','#a855f7','#f97316','#06b6d4','#ec4899'];
// the host can change these in the lobby
const DEFAULTS = {maxPlayers:6, startCash:2000, doubleRent:true, vacationCash:true,
  noPrisonRent:false, mortgage:true, evenBuild:true, randomOrder:true};
const CHOICES = {maxPlayers:[2,3,4,5,6], startCash:[1000,1500,2000,2500,3000]};

const CARDS = [
  {text:'Your startup found an investor. Collect $400.', money:400},
  {text:'A forgotten savings account turns up. Collect $300.', money:300},
  {text:'You win a street food contest. Collect $200.', money:200},
  {text:'Phone slipped into a fountain. Pay $60.', money:-60},
  {text:'Excess baggage charges. Pay $100.', money:-100},
  {text:'Surprise audit. Pay $150.', money:-150},
  {text:'It is your birthday. Every player gives you $40.', each:40},
  {text:'You host a party. Pay every player $30.', each:-30},
  {text:'Direct flight to Start. Collect your salary.', go:0},
  {text:'Catch the next airport.', nearest:'airport'},
  {text:'Road trip: move forward 5 tiles.', move:5},
  {text:'Wrong turn: move back 3 tiles.', move:-3},
  {text:'Caught with a fake passport. Go to prison.', jail:true},
  {text:'Lawyer on call: keep this card to leave prison free.', pass:true},
  {text:'Maintenance bill: pay $30 per house and $100 per hotel.', repairs:true},
  {text:'Time off! Fly to Vacation.', go:32},
];

class GameError extends Error {}
const need = (cond, msg) => { if (!cond) throw new GameError(msg); };

class Game {
  constructor(rand) {
    this.rand = rand || Math.random;
    this.players = []; this.host = null; this.status = 'lobby';
    this.props = {}; this.turn = null; this.phase = 'roll'; this.dice = [1,1];
    this.doubles = 0; this.again = false; this.pot = 0; this.trades = [];
    this.log = []; this.chat = []; this.winner = null; this.nextTrade = 1;
    this.card = null; this.rolls = 0; this.settings = {...DEFAULTS};
  }
  say(m) { this.log.push(m); if (this.log.length > 60) this.log.shift(); }
  p(id) { return this.players.find(x => x.id === id); }
  alive() { return this.players.filter(x => !x.bankrupt); }

  addPlayer(id, name) {
    need(this.status === 'lobby', 'This game has already started.');
    need(this.players.length < this.settings.maxPlayers, 'This room is full.');
    name = String(name || '').trim().slice(0, 14) || 'Player';
    let n = name, i = 2;
    while (this.players.some(x => x.name === n)) n = `${name} ${i++}`;
    const color = TOKENS.find(c => !this.players.some(x => x.color === c));
    this.players.push({id, name:n, color, cash:START_CASH, pos:0, jail:0, skip:0,
      passes:0, bankrupt:false, creditor:null});
    if (!this.host) this.host = id;
    this.say(`${n} joined.`);
  }

  // ---- money and movement ----
  // Cash may go negative: the player must raise money or go bankrupt.
  charge(p, amount, to) {
    p.cash -= amount;
    if (to) to.cash += amount; else if (this.settings.vacationCash) this.pot += amount;
    if (p.cash < 0) p.creditor = to ? to.id : null;
  }
  advance(p, steps) {
    const from = p.pos;
    p.pos = (from + steps + BOARD.length) % BOARD.length;
    if (steps > 0 && from + steps >= BOARD.length) {
      if (p.pos === 0) {
        p.cash += LAND_START; this.say(`${p.name} landed on Start: +$${LAND_START}.`);
      } else {
        p.cash += SALARY; this.say(`${p.name} passed Start: +$${SALARY}.`);
      }
    }
  }
  arrest(p) {
    p.pos = 16; p.jail = 1; this.again = false; this.doubles = 0;
    this.say(`${p.name} was sent to prison.`);
  }
  owns(id, group) {
    return BOARD.every((t, i) => t.group !== group || (this.props[i] && this.props[i].owner === id));
  }
  groupHasHouses(group) {
    return BOARD.some((t, i) => t.group === group && this.props[i] && this.props[i].houses > 0);
  }
  rent(i) {
    const t = BOARD[i], o = this.props[i];
    if (!o || o.mortgaged) return 0;
    const count = type => BOARD.filter((b, j) => b.type === type && this.props[j]
      && this.props[j].owner === o.owner).length;
    if (t.type === 'airport') return 25 * 2 ** (count('airport') - 1);
    if (t.type === 'utility') return (this.dice[0] + this.dice[1]) * (count('utility') > 1 ? 10 : 4);
    if (o.houses) return t.rents[o.houses];
    return this.settings.doubleRent && this.owns(o.owner, t.group) ? t.rents[0] * 2 : t.rents[0];
  }

  land(p, depth) {
    const t = BOARD[p.pos];
    if (t.price) {
      const o = this.props[p.pos];
      if (!o) { this.phase = 'buy'; return; }
      if (o.owner !== p.id && !o.mortgaged) {
        const owner = this.p(o.owner), r = this.rent(p.pos);
        if (this.settings.noPrisonRent && owner.jail) {
          this.say(`${owner.name} is in prison, so no rent for ${t.name}.`); return;
        }
        this.charge(p, r, owner);
        this.say(`${p.name} paid $${r} rent to ${owner.name} for ${t.name}.`);
      }
    } else if (t.type === 'tax') {
      this.charge(p, t.amount); this.say(`${p.name} paid $${t.amount} tax.`);
    } else if (t.type === 'arrest') {
      this.arrest(p);
    } else if (t.type === 'vacation') {
      p.cash += this.pot; p.skip = 1; this.again = false;
      this.say(`${p.name} is on vacation${this.pot ? `, collects $${this.pot}` : ''} and misses a turn.`);
      this.pot = 0;
    } else if (t.type === 'surprise' && depth < 2) {
      this.draw(p, depth);
    }
  }
  draw(p, depth) {
    const c = CARDS[Math.floor(this.rand() * CARDS.length)];
    this.card = {name:p.name, text:c.text};
    this.say(`${p.name} drew: ${c.text}`);
    const others = this.alive().filter(x => x !== p);
    if (c.money > 0) p.cash += c.money;
    if (c.money < 0) this.charge(p, -c.money);
    if (c.each > 0) others.forEach(o => this.charge(o, c.each, p));
    if (c.each < 0) others.forEach(o => this.charge(p, -c.each, o));
    if (c.pass) p.passes++;
    if (c.jail) return this.arrest(p);
    if (c.repairs) {
      const bill = Object.values(this.props).filter(o => o.owner === p.id)
        .reduce((s, o) => s + (o.houses === 5 ? 100 : o.houses * 30), 0);
      if (bill) this.charge(p, bill);
    }
    let steps = c.move;
    if (c.go !== undefined) steps = (c.go - p.pos + BOARD.length) % BOARD.length;
    if (c.nearest) {
      steps = 1;
      while (BOARD[(p.pos + steps) % BOARD.length].type !== c.nearest) steps++;
    }
    if (steps) { this.advance(p, steps); this.land(p, depth + 1); }
  }

  endTurn() {
    const order = this.players;
    let i = order.findIndex(x => x.id === this.turn);
    for (let k = 0; k < order.length * 3; k++) {
      i = (i + 1) % order.length;
      const n = order[i];
      if (n.bankrupt) continue;
      if (n.skip) { n.skip = 0; this.say(`${n.name} is still on vacation.`); continue; }
      this.turn = n.id; break;
    }
    this.phase = 'roll'; this.doubles = 0; this.again = false; this.card = null;
  }
  finishMove() {
    if (this.phase !== 'buy') this.phase = this.again ? 'roll' : 'end';
  }

  roll(p) {
    need(this.phase === 'roll', 'You cannot roll now.');
    need(p.cash >= 0, 'Clear your debt first.');
    const d = [1 + Math.floor(this.rand()*6), 1 + Math.floor(this.rand()*6)];
    this.dice = d; this.card = null; this.rolls++;
    const dbl = d[0] === d[1];
    this.again = false;
    this.say(`${p.name} rolled ${d[0]} + ${d[1]}.`);
    if (p.jail) {
      if (dbl) { p.jail = 0; this.say(`${p.name} rolled a double and walked free.`); }
      else if (p.jail < 3) { p.jail++; this.phase = 'end'; return; }
      else { p.jail = 0; this.charge(p, FINE); this.say(`${p.name} paid the $${FINE} fine.`); }
    } else if (dbl) {
      if (++this.doubles === 3) { this.arrest(p); this.phase = 'end'; return; }
      this.again = true;
    }
    this.phase = 'end';
    this.advance(p, d[0] + d[1]);
    this.land(p, 0);
    this.finishMove();
  }

  // ---- property management ----
  mine(p, i) {
    const o = this.props[i];
    need(o && o.owner === p.id, 'That is not yours.');
    return o;
  }
  build(p, i) {
    const t = BOARD[i], o = this.mine(p, i);
    need(t.type === 'state', 'You can only build on states.');
    need(this.owns(p.id, t.group), `Own all of ${t.country} first.`);
    const group = BOARD.map((b, j) => b.group === t.group ? this.props[j] : null).filter(Boolean);
    need(!group.some(g => g.mortgaged), 'Lift the mortgages in this country first.');
    need(o.houses < 5, 'Already has a hotel.');
    need(!this.settings.evenBuild || o.houses === Math.min(...group.map(g => g.houses)), 'Build evenly across the country.');
    need(p.cash >= t.house, 'Not enough cash.');
    p.cash -= t.house; o.houses++;
    this.say(`${p.name} built ${o.houses === 5 ? 'a hotel' : 'a house'} in ${t.name}.`);
  }
  sell(p, i) {
    const t = BOARD[i], o = this.mine(p, i);
    need(o.houses > 0, 'Nothing to sell.');
    const most = Math.max(...BOARD.map((b, j) => b.group === t.group && this.props[j] ? this.props[j].houses : 0));
    need(!this.settings.evenBuild || o.houses === most, 'Sell evenly across the country.');
    o.houses--; p.cash += t.house / 2;
    this.say(`${p.name} sold a building in ${t.name}.`);
  }
  mortgage(p, i) {
    const t = BOARD[i], o = this.mine(p, i);
    need(this.settings.mortgage, 'Mortgages are switched off in this room.');
    need(!o.mortgaged, 'Already mortgaged.');
    need(t.type !== 'state' || !this.groupHasHouses(t.group), 'Sell the buildings in this country first.');
    o.mortgaged = true; p.cash += t.price / 2;
    this.say(`${p.name} mortgaged ${t.name}.`);
  }
  unmortgage(p, i) {
    const t = BOARD[i], o = this.mine(p, i);
    need(o.mortgaged, 'Not mortgaged.');
    const cost = Math.ceil(t.price * 0.55);
    need(p.cash >= cost, 'Not enough cash.');
    p.cash -= cost; o.mortgaged = false;
    this.say(`${p.name} lifted the mortgage on ${t.name}.`);
  }

  // ---- trading ----
  checkSide(p, side) {
    need(Number.isInteger(side.cash) && side.cash >= 0, 'Cash must be a whole number.');
    need(side.cash === 0 || p.cash >= side.cash, `${p.name} does not have that much cash.`);
    for (const i of side.props) {
      const o = this.props[i];
      need(o && o.owner === p.id, `${p.name} no longer owns one of those.`);
      const t = BOARD[i];
      need(t.type !== 'state' || !this.groupHasHouses(t.group), `Sell buildings in ${t.country} before trading it.`);
    }
    need(side.passes <= p.passes, `${p.name} does not have that prison card.`);
  }
  offer(p, msg) {
    const other = this.p(msg.to);
    need(other && other !== p && !other.bankrupt, 'Choose another player.');
    const clean = s => ({
      cash: Math.floor(Number(s && s.cash) || 0),
      props: [...new Set((s && Array.isArray(s.props) ? s.props : []).map(Number))],
      passes: s && Number(s.passes) > 0 ? 1 : 0,
    });
    const give = clean(msg.give), want = clean(msg.want);
    need(give.cash || want.cash || give.props.length || want.props.length || give.passes || want.passes, 'The trade is empty.');
    this.checkSide(p, give); this.checkSide(other, want);
    need(this.trades.filter(t => t.from === p.id).length < 3, 'You already have 3 open offers.');
    this.trades.push({id:this.nextTrade++, from:p.id, to:other.id, give, want});
    this.say(`${p.name} offered ${other.name} a trade.`);
  }
  answer(p, id, accept) {
    const t = this.trades.find(x => x.id === id);
    need(t && (t.to === p.id || (!accept && t.from === p.id)), 'That offer is gone.');
    const from = this.p(t.from), to = this.p(t.to);
    if (accept) {
      this.checkSide(from, t.give); this.checkSide(to, t.want);
      const move = (a, b, side) => {
        a.cash -= side.cash; b.cash += side.cash;
        a.passes -= side.passes; b.passes += side.passes;
        side.props.forEach(i => { this.props[i].owner = b.id; });
      };
      move(from, to, t.give); move(to, from, t.want);
      this.say(`${to.name} accepted ${from.name}'s trade.`);
    } else this.say(`${p.name} ${t.to === p.id ? 'declined' : 'withdrew'} a trade.`);
    this.trades = this.trades.filter(x => x !== t);
  }

  bankrupt(p) {
    let heir = p.cash < 0 && p.creditor ? this.p(p.creditor) : null;
    if (heir && heir.bankrupt) heir = null;
    const mine = Object.keys(this.props).filter(i => this.props[i].owner === p.id);
    for (const i of mine) {
      p.cash += this.props[i].houses * (BOARD[i].house || 0) / 2;
      this.props[i].houses = 0;
    }
    if (heir) {
      // the creditor was credited in full earlier, so take back what was never paid
      if (p.cash < 0) heir.cash = Math.max(0, heir.cash + p.cash);
      else heir.cash += p.cash;
      heir.passes += p.passes;
      mine.forEach(i => { this.props[i].owner = heir.id; });
    } else mine.forEach(i => { delete this.props[i]; });
    p.cash = 0; p.passes = 0; p.bankrupt = true;
    this.trades = this.trades.filter(t => t.from !== p.id && t.to !== p.id);
    this.say(`${p.name} is bankrupt.`);
    const left = this.alive();
    if (left.length === 1) {
      this.status = 'over'; this.winner = left[0].id;
      this.say(`${left[0].name} wins the game!`);
    } else if (this.turn === p.id) this.endTurn();
  }

  act(id, msg) {
    const p = this.p(id);
    need(p, 'You are not in this game.');
    const type = msg.type;
    if (type === 'chat') {
      const text = String(msg.text || '').trim().slice(0, 200);
      if (text) { this.chat.push({name:p.name, color:p.color, text}); if (this.chat.length > 50) this.chat.shift(); }
      return;
    }
    if (type === 'settings' || type === 'color') {
      need(this.status === 'lobby', 'The game has already started.');
      if (type === 'color') {
        need(TOKENS.includes(msg.color) && !this.players.some(x => x !== p && x.color === msg.color), 'That colour is taken.');
        p.color = msg.color; return;
      }
      need(id === this.host, 'Only the host can change the rules.');
      const {key, value} = msg;
      need(Object.hasOwn(DEFAULTS, key), 'Unknown setting.');
      need(CHOICES[key] ? CHOICES[key].includes(value) : typeof value === 'boolean', 'Invalid value.');
      need(key !== 'maxPlayers' || value >= this.players.length, 'More players than that are already here.');
      this.settings[key] = value; return;
    }
    if (type === 'start') {
      need(this.status === 'lobby', 'Already started.');
      need(id === this.host, 'Only the host can start.');
      need(this.players.length >= 2, 'You need at least 2 players.');
      if (this.settings.randomOrder) {
        for (let i = this.players.length - 1; i > 0; i--) {
          const j = Math.floor(this.rand() * (i + 1));
          [this.players[i], this.players[j]] = [this.players[j], this.players[i]];
        }
      }
      this.players.forEach(x => { x.cash = this.settings.startCash; });
      this.status = 'playing'; this.turn = this.players[0].id;
      this.say('The game begins.'); return;
    }
    need(this.status === 'playing', 'The game is not running.');
    need(!p.bankrupt, 'You are out of the game.');
    if (type === 'kick') {
      const t = this.p(msg.target);
      need(id === this.host && t && t !== p && !t.bankrupt, 'Only the host can remove a player.');
      t.cash = Math.max(0, t.cash); t.creditor = null;
      return this.bankrupt(t);
    }
    if (type === 'offer') return this.offer(p, msg);
    if (type === 'accept' || type === 'decline') return this.answer(p, Number(msg.id), type === 'accept');
    if (type === 'build' || type === 'sell' || type === 'mortgage' || type === 'unmortgage') {
      // selling and mortgaging are always allowed, so anyone in debt can raise cash
      if (type === 'build' || type === 'unmortgage') need(this.turn === id, 'Wait for your turn.');
      return this[type](p, Number(msg.tile));
    }
    if (type === 'bankrupt') return this.bankrupt(p);
    need(this.turn === id, 'It is not your turn.');
    if (type === 'roll') return this.roll(p);
    if (type === 'payfine' || type === 'usepass') {
      need(p.jail && this.phase === 'roll', 'You cannot do that now.');
      if (type === 'usepass') { need(p.passes > 0, 'You have no card.'); p.passes--; }
      else { need(p.cash >= FINE, 'Not enough cash.'); this.charge(p, FINE); }
      p.jail = 0; this.say(`${p.name} left prison.`); return;
    }
    if (type === 'buy' || type === 'skipbuy') {
      need(this.phase === 'buy', 'Nothing to buy.');
      if (type === 'buy') {
        const t = BOARD[p.pos];
        need(p.cash >= t.price, 'Not enough cash. Mortgage something or skip.');
        p.cash -= t.price;
        this.props[p.pos] = {owner:p.id, houses:0, mortgaged:false};
        this.say(`${p.name} bought ${t.name} for $${t.price}.`);
      }
      this.phase = 'end'; this.finishMove(); return;
    }
    if (type === 'end') {
      need(this.phase === 'end', 'Finish your move first.');
      need(p.cash >= 0, 'Raise cash or declare bankruptcy first.');
      return this.endTurn();
    }
    throw new GameError('Unknown action.');
  }

  view() {
    const {host, status, players, props, turn, phase, dice, pot, trades, log, chat, winner, card, rolls, settings} = this;
    return {host, status, players, props, turn, phase, dice, pot, trades, log, chat, winner, card, rolls, settings};
  }
}

module.exports = {Game, GameError, BOARD, TOKENS, FINE, MAX_PLAYERS};
