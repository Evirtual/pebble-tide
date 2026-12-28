// The rules of Pebble Tide, with no DOM. A game is plain data (it is saved as JSON), and every move returns the
// list of steps that happened, which the page plays back one by one.
//
// cell:  { h: hole, sand: 0-2, rock: 0-2, net: 0|1, p: piece or null }
// piece: { i: id, k: kind 0-5, s: special }   s: 0, 'h' / 'v' tide, 'o' bubble, 'k' skipping stone, 'p' black pearl (k -1)
//        'O' / 'Q' a bubble (or double bubble) that has burst once and will burst again (k -3); b: 1 is a bottle (k -2)
(function (root) {
const { Side } = typeof module !== 'undefined' && module.exports ? require('./side.js') : root;
const PTS = { piece: 20, tide: 40, bubble: 60, stone: 50, pearl: 100, sand: 60, rock: 60, net: 40, bottle: 500, move: 200, lift: 300 };

const rnd = st => {   // mulberry32, its state kept in the game so a saved game carries on the same way
  let t = st.r = (st.r + 0x6D2B79F5) | 0;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const pick = (st, a) => a[Math.floor(rnd(st) * a.length)];
const ix = (st, x, y) => x < 0 || y < 0 || x >= st.W || y >= st.H ? -1 : y * st.W + x;
const xy = (st, i) => [i % st.W, Math.floor(i / st.W)];
const near = (st, i) => { const [x, y] = xy(st, i); return [ix(st, x, y - 1), ix(st, x - 1, y), ix(st, x + 1, y), ix(st, x, y + 1)].filter(n => n >= 0); };
const near8 = (st, p, i) => { const [x, y] = xy(st, p), [a, b] = xy(st, i); return Math.max(Math.abs(a - x), Math.abs(b - y)) === 1; };
const movable = c => !!c && !!c.p && !c.net;
const plain = c => movable(c) && c.p.k >= 0 && !c.p.s;
const piece = (st, k, s = 0) => ({ i: ++st.id, k, s });
const bottle = st => ({ i: ++st.id, k: -2, s: 0, b: 1 });

// ---------- levels ----------
// # hole   . piece   s sand   S deep sand   L bottle   r / R barnacle (one or two knocks)   n kelp   N kelp over sand   x barnacle over sand
// o black hole: no piece lies there, pieces fall through it, and after every move it turns the pieces around it
// P launch pad: a hole too, with a shuttle on it. Every piece cleared around it fills its tank (st.fuel, one number for each pad)
// D D two doors that count as neighbours, E E a second pair. Pieces lie in them as anywhere else (st.doors, one [a, b] for each pair)
// lv.fall: a star falls every so many moves. st.star = { at: where, wait: how many moves until then }. The piece that lies there turns into a nova
// lv.side: something else that is played beside the board, see js/side.js
// lv.tug: a chest on a rope beside the board, lv.build: towers there, lv.parts: a building of parts. Nothing of either lies on the board (see beside the board)
const TANK = 8, LIFT_HIT = 25;   // so many pieces fill a tank; a launch takes this much more from the one at the end
const SAND = { s: 1, S: 2, N: 1, x: 1 }, ROCK = { r: 1, R: 2, x: 1 }, NET = { n: 1, N: 1 };
function start(lv, seed) {
  const st = { lv: lv.id, r: seed | 0, id: 0, W: lv.map[0].length, H: lv.map.length, kinds: lv.kinds, moves: lv.moves, used: 0, score: 0,
    got: { k: [0, 0, 0, 0, 0, 0], sand: 0, rock: 0, bottle: 0, boss: 0, lift: 0, door: 0, nova: 0 }, charge: { swim: 0, gold: 0 }, toCome: 0, onBoard: lv.atOnce || 1, goal: lv.goal, over: '' };
  const chars = lv.map.join('');
  const cells = () => [...chars].map(c => ({ h: '#oP'.includes(c) ? 1 : 0, sand: SAND[c] || 0, rock: ROCK[c] || 0, net: NET[c] || 0, p: null }));
  if (chars.includes('D')) st.doors = doors(lv);
  for (let n = 0; n < 500; n++) {
    st.c = cells(); st.id = 0;
    st.c.forEach((c, i) => {
      if (c.h || c.rock) return;
      if (chars[i] === 'L') { c.p = bottle(st); return; }
      const [x, y] = xy(st, i), kindAt = (a, b) => st.c[ix(st, a, b)]?.p?.k;
      const free = st.kinds.filter(k => !(x > 1 && kindAt(x - 1, y) === k && kindAt(x - 2, y) === k) && !(y > 1 && kindAt(x, y - 1) === k && kindAt(x, y - 2) === k)
        && !(x && y && kindAt(x - 1, y) === k && kindAt(x, y - 1) === k && kindAt(x - 1, y - 1) === k));
      c.p = piece(st, pick(st, free));
    });
    if (lv.show ? st.doors.some(d => worth(st, ...d)) : moves(st).length) break;   // where the doors are new, the first board has a move through them
  }
  if (lv.boss) st.boss = { weak: pick(st, st.kinds), wait: lv.boss.every };
  if (lv.tug) st.tug = { at: 0, wait: lv.tug.every, far: lv.tug.steps };
  if (lv.build) st.build = { up: lv.build.kinds.map(() => 0), wait: lv.build.every, kinds: [...lv.build.kinds], high: lv.build.storeys };
  if (lv.parts) st.parts = { has: lv.parts.map(() => 0), of: [...lv.parts] };
  if (lv.side) { st.ask = lv.side; st.side = Side[lv.side.rule].start(lv.side, n => Math.floor(rnd(st) * n)); }
  if (chars.includes('P')) { st.pads = pads(lv); st.fuel = st.pads.map(() => 0); }
  if (lv.fall) st.star = { at: aim(st, -1), wait: lv.fall };
  st.toCome = Math.max(0, (lv.goal.bottle || 0) - [...chars].filter(c => c === 'L').length);
  return st;
}
const sum = l => l.reduce((a, n) => a + n, 0);
const goals = lv => {   // what a level asks for, in the order it is shown
  const g = lv.goal, out = [];
  if (g.boss) out.push({ t: 'boss', n: g.boss });
  if (lv.tug) out.push({ t: 'tug', n: lv.tug.steps });
  if (lv.build) out.push({ t: 'build', n: lv.build.kinds.length * lv.build.storeys, parts: lv.build.kinds.map(() => lv.build.storeys) });
  if (lv.parts) out.push({ t: 'parts', n: sum(lv.parts), parts: [...lv.parts] });
  if (lv.side) out.push({ t: 'side', n: Side[lv.side.rule].need(lv.side) });
  if (g.nova) out.push({ t: 'nova', n: g.nova });
  if (g.door) out.push({ t: 'door', n: g.door });
  if (g.lift) out.push({ t: 'lift', n: g.lift });
  if (g.score) out.push({ t: 'score', n: g.score });
  if (g.sand) out.push({ t: 'sand', n: lv.map.join('').split('').reduce((a, c) => a + (SAND[c] || 0), 0) });
  if (g.rock) out.push({ t: 'rock', n: lv.map.join('').split('').filter(c => ROCK[c]).length });
  if (g.bottle) out.push({ t: 'bottle', n: g.bottle });
  for (const [k, n] of Object.entries(g.k || {})) out.push({ t: 'k', k: +k, n });
  return out;
};
const have = (st, g) => g.t === 'tug' ? st.tug.at : g.t === 'build' ? sum(st.build.up) : g.t === 'parts' ? sum(st.parts.has) : g.t === 'score' ? st.score : g.t === 'k' ? st.got.k[g.k] : st.got[g.t];
const left = (st, lv) => goals(lv).map(g => ({ ...g, left: Math.max(0, g.n - (g.t === 'side' ? Side[lv.side.rule].have(st.side) : have(st, g))), ...g.t === 'build' && { parts: st.build.up.map(n => st.build.high - n) }, ...g.t === 'parts' && { parts: st.parts.of.map((n, i) => n - st.parts.has[i]) } }));
const met = (st, lv) => left(st, lv).every(g => !g.left);
const stars = (lv, score) => 1 + (score >= lv.stars[0]) + (score >= lv.stars[1]);

// ---------- beside the board ----------
// Tug of war: every line pulls the chest, a longer one harder. What falls into place by itself pulls one step. Every few moves the crab pulls it back.
// Castle: each tower is built from one kind of piece. Three of that kind lay one storey, four or more two, and only what the player's own line
// clears counts. After every few moves a wave comes in from the sea and washes the lowest storey away from the first unfinished tower
// it reaches that has any. A finished tower holds. A move that ends the level brings no wave.
// Parts: the shape of what the player's own move clears says which part is built. Three in a row: a piece of wall. Four in a row or a box: a tower.
// Five in a row, two lines that cross or two specials swapped: the gate. A special that goes off: a flag, for a tower without one. One move can earn
// more than one part. Where there is no room for a part the next smaller one is built, so a good line is never wasted. What falls into place by itself
// brings points but builds nothing. Nothing is ever taken away: the moves are the challenge. How many steps, parts and moves is in js/levels.js
const PULL = [0, 0, 0, 1, 2, 3], pulls = n => PULL[Math.min(n, PULL.length - 1)];
const wants = (st, k) => !!st.build && st.build.kinds.some((q, i) => q === k && st.build.up[i] < st.build.high);
const prey = b => b.up.findLastIndex(n => n > 0 && n < b.high);   // the tower the wave takes from: the sea is behind the last one. -1: none
const count = l => l.reduce((n, k) => { if (k >= 0) n[k] = (n[k] || 0) + 1; return n; }, {});
const WALL = 0, TOWER = 1, GATE = 2, FLAG = 3;
const room = (b, k) => k === FLAG && !(b.has[FLAG] < Math.min(b.of[FLAG], b.has[TOWER])) ? room(b, WALL) : b.has[k] < b.of[k] ? k : k ? room(b, k - 1) : -1;   // which part really comes about, -1: none
const earns = (s, pair) => {   // the parts one clearing is worth
  if (pair) return [GATE];
  const out = s.made.filter(m => m.from).map(m => m.s === 'p' || m.s === 'o' ? GATE : TOWER);
  if (s.gone.some(g => g.s && g.s !== 'O') || s.fx.some(f => f.f && f.f !== 'rip') || s.made.some(m => m.s === 'O')) out.push(FLAG);
  return out.length || !s.gone.length ? out : [WALL];
};
// step.lay: what the first clearing of a move or a power builds: the towers that grow, or the parts and which one of its kind each is
function lay(st, lv, steps, pair) {
  if (st.side) { steps.filter(q => q.t === 'clear' && q.gone.length + q.made.length).forEach((q, i) => { const did = Side[lv.side.rule].line(st.side, lv.side, told(st, q.gone, q.made.filter(m => m.from).length, !i, !i && pair, q.made.filter(m => m.from && (m.s === 'p' || m.s === 'o')).length)); q.side = did; q.first = !i; q.stands = structuredClone(st.side); }); return; }   // what it did, and how it stands then
  const b = st.parts, s = (b || st.build) && steps.find(q => q.t === 'clear' && q.gone.length + q.made.length); if (!s) return;
  if (st.build) { const n = count(s.gone.map(g => g.k)); s.lay = st.build.kinds.flatMap((k, i) => Array(Math.min(n[k] > 3 ? 2 : n[k] > 2 ? 1 : 0, st.build.high - st.build.up[i])).fill(i)); s.lay.forEach(i => { st.build.up[i]++; }); return; }
  s.lay = earns(s, pair).flatMap(k => { const p = room(b, k); return p < 0 ? [] : [{ p, n: b.has[p]++, by: k }]; });
}
// one clearing as the rules beside the board see it
const told = (st, gone, made, own, pair, big = 0) => ({ big, n: count(gone.map(g => g.k)), all: gone.filter(g => g.k >= 0).length, made, own, pair: !!pair, gone, W: st.W });
function setback(st, lv, steps) {   // after a move that did not end the level
  if (st.tug && --st.tug.wait <= 0) {
    const by = Math.min(st.tug.at, lv.tug.back); st.tug.at -= by; st.tug.wait = lv.tug.every; steps.push({ t: 'back', by, at: st.tug.at });
  }
  if (st.side) { const did = Side[lv.side.rule].after?.(st.side, lv.side); if (did) steps.push({ t: 'side', did, side: structuredClone(st.side) }); return; }
  const b = st.build;
  if (b && --b.wait <= 0) {
    const i = prey(b), by = i < 0 ? 0 : Math.min(b.up[i], lv.build.back); if (by) b.up[i] -= by; b.wait = lv.build.every;
    steps.push({ t: 'wave', i, by, up: [...b.up] });
  }
}
// what a swap does beside the board, for the hints
function help(st, a, b) {
  const p = st.c[a].p, q = st.c[b].p, castle = st.parts, gain = k => [5, 9, 13, 9][k] ?? 0;
  if (castle && special(p) && special(q)) return gain(room(castle, GATE));
  if (st.side) {   // the same rule, tried on a copy
    const ask = st.ask, R = Side[ask.rule], s = structuredClone(st.side), had = R.have(s), two = special(p) && special(q); let gone = [], made = 0, big = 0;
    if (!two) { flip(st, a, b); const l = groups(st); gone = [...new Set(l.flatMap(g => [...g.cells]))].map(i => ({ i, k: st.c[i].p.k, s: st.c[i].p.s })); const m = l.map(makes).filter(Boolean); made = m.length; big = m.filter(x => x.s === 'p' || x.s === 'o').length; flip(st, a, b); }
    const did = R.line(s, ask, told(st, gone, made, true, two, big)); return (R.have(s) - had) / R.need(ask) * 120 + did.length;
  }
  if (!st.tug && !castle && !st.build || combo(p, q)) return 0;
  flip(st, a, b); const l = groups(st), all = [...new Set(l.flatMap(g => [...g.cells]))].map(i => st.c[i].p), kind = l.map(g => makes(g)); flip(st, a, b);
  if (st.tug) return pulls(all.length) * 1.5;
  if (st.build) { const n = count(all.map(x => x.k)); return st.build.kinds.reduce((v, k, i) => v + (n[k] >= 3 && wants(st, k) ? (n[k] > 3 ? 11 : 7) + (i === prey(st.build)) : 0), 0); }
  const has = kind.filter(Boolean).map(s => s === 'p' || s === 'o' ? GATE : TOWER); if (all.some(special)) has.push(FLAG);
  return (has.length ? has : [WALL]).reduce((v, k) => v + gain(room(castle, k)), 0);
}

// ---------- lines ----------
const kindOf = c => c && c.p && c.p.k >= 0 ? c.p.k : -9;
const box = (st, x, y) => {   // the four places of a 2 x 2 box of one kind, or null
  const a = [ix(st, x, y), ix(st, x + 1, y), ix(st, x, y + 1), ix(st, x + 1, y + 1)], k = a[3] < 0 || a[0] < 0 || a[1] < 0 || a[2] < 0 ? -9 : kindOf(st.c[a[0]]);
  return k >= 0 && a.every(i => kindOf(st.c[i]) === k) ? a : null;
};
function groups(st) {   // every line of three or more and every 2 x 2 box; those of one kind that touch count as one group
  const runs = [];
  const scan = (len, at, dir) => {
    let a = 0;
    for (let b = 1; b <= len; b++) {
      const k = kindOf(st.c[at(a)]);
      if (b < len && k >= 0 && kindOf(st.c[at(b)]) === k) continue;
      if (k >= 0 && b - a >= 3) runs.push({ k, dir, cells: Array.from({ length: b - a }, (_, n) => at(a + n)) });
      a = b;
    }
  };
  for (let y = 0; y < st.H; y++) scan(st.W, x => ix(st, x, y), 'h');
  for (let x = 0; x < st.W; x++) scan(st.H, y => ix(st, x, y), 'v');
  for (let y = 0; y < st.H - 1; y++) for (let x = 0; x < st.W - 1; x++) { const b = box(st, x, y); if (b) runs.push({ k: kindOf(st.c[b[0]]), dir: 'box', cells: b }); }
  const out = [];
  for (const r of runs) {
    const hit = out.filter(g => r.cells.some(c => g.cells.has(c)));
    const g = { k: r.k, runs: [r], cells: new Set(r.cells) };
    for (const o of hit) { g.runs.push(...o.runs); o.cells.forEach(c => g.cells.add(c)); out.splice(out.indexOf(o), 1); }
    out.push(g);
  }
  return out;
}
// what a group makes: five in a row a black pearl, crossing lines a bubble, four in a row a tide that runs along the line,
// four in a box a skipping stone
function makes(g) {
  const lines = g.runs.filter(r => r.dir !== 'box'), long = lines.reduce((a, b) => b.cells.length > a.cells.length ? b : a, { cells: [] });
  if (long.cells.length >= 5) return { s: 'p', from: long.cells };
  const cross = [...g.cells].filter(c => ['h', 'v'].every(d => lines.some(r => r.dir === d && r.cells.includes(c))));
  if (cross.length) return { s: 'o', from: cross };
  if (long.cells.length === 4) return { s: long.dir, from: long.cells };
  const sq = g.runs.find(r => r.dir === 'box');
  return sq ? { s: 'k', from: sq.cells } : null;
}

// ---------- clearing ----------
function clearing(st, chain) {
  const step = { t: 'clear', chain, gone: [], made: [], fx: [], sand: [], rocks: [], nets: [], pts: 0, dmg: 0 };
  const done = new Set();
  const pts = n => { step.pts += n; };
  const knock = i => { const c = st.c[i]; c.rock--; if (!c.rock) st.got.rock++; pts(PTS.rock); step.rocks.push({ i, n: c.rock }); };
  const remove = i => {
    const c = st.c[i], p = c.p;
    c.p = null; done.add(i); step.gone.push({ i, id: p.i, k: p.k, s: p.s });
    if (p.k >= 0) st.got.k[p.k]++;
    if (p.s === 'o') { st.got.nova++; step.nova = (step.nova || 0) + 1; }
    if (st.boss && p.k >= 0 && !c.sand) step.dmg += p.k === st.boss.weak ? 3 : 1;   // sand shields the boss
    pts(PTS.piece * Math.max(1, chain));
    if (c.sand) { c.sand--; st.got.sand++; pts(PTS.sand); step.sand.push({ i, n: c.sand }); }
    return p;
  };
  const hit = i => {
    if (i < 0 || done.has(i)) return;
    const c = st.c[i];
    if (c.h) return;
    done.add(i);
    if (c.rock) return knock(i);
    if (!c.p || c.p.b || c.p.k === -3) return;
    if (c.net) { c.net = 0; pts(PTS.net); step.nets.push(i); return; }   // the kelp takes the hit, the piece stays
    fire(i, remove(i));
  };
  const row = (y, x0) => { step.fx.push({ f: 'h', i: ix(st, x0, y) }); for (let x = 0; x < st.W; x++) hit(ix(st, x, y)); };
  const col = (x, y0) => { step.fx.push({ f: 'v', i: ix(st, x, y0) }); for (let y = 0; y < st.H; y++) hit(ix(st, x, y)); };
  const burst = (i, r) => { const [x, y] = xy(st, i); step.fx.push({ f: 'o', i, r }); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) hit(ix(st, x + a, y + b)); };
  const arm = (i, p, s) => { st.c[i].p = { ...p, k: -3, s }; done.add(i); step.gone = step.gone.filter(g => g.id !== p.i); step.made.push({ i, id: p.i, k: -3, s }); };
  const ofKind = k => st.c.flatMap((c, i) => c.p && c.p.k === k ? [i] : []);
  const pearl = (i, k) => { const to = ofKind(k); step.fx.push({ f: 'p', i, to }); to.forEach(hit); };
  const common = () => { const n = {}; st.c.forEach(c => { if (c.p && c.p.k >= 0) n[c.p.k] = (n[c.p.k] || 0) + 1; }); return +(Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] ?? -9); };
  // where a skipping stone lands: what the goals still need first, anything else after that
  const worthHit = i => {
    const c = st.c[i], g = st.goal || {};
    if (c.h || done.has(i) || !(c.rock || c.p) || c.p?.b || c.p?.k < 0) return -1;
    let v = rnd(st) * 3;
    if (c.rock) v += g.rock ? 10 : 4;
    if (c.sand && g.sand && !c.net) v += 9 + c.sand;
    if (c.net) v += 5;
    if (g.lift && st.pads?.some((p, n) => st.fuel[n] < TANK && near8(st, p, i))) v += 6;
    if (st.boss && c.p && !c.net) v += c.sand ? 6 : c.p.k === st.boss.weak ? 8 : 0;
    if (c.p && !c.net && g.k?.[c.p.k] > st.got.k[c.p.k]) v += 8;
    if (c.p && wants(st, c.p.k)) v += 6 + st.build.high - st.build.up[st.build.kinds.indexOf(c.p.k)];   // all on the same kind: three of it are a storey
    if (g.bottle) { const [x, y] = xy(st, i); for (let b = y - 1; b >= 0; b--) if (st.c[ix(st, x, b)].p?.b) { v += 9; break; } }
    return v;
  };
  const targets = n => st.c.map((_, i) => [worthHit(i), i]).filter(t => t[0] >= 0).sort((a, b) => b[0] - a[0]).slice(0, n).map(t => t[1]);
  const skip = (i, n) => { const to = targets(n); step.fx.push({ f: 'k', i, to }); to.forEach(hit); };
  function fire(i, p) {
    const [x, y] = xy(st, i);
    if (p.s === 'h') row(y, x);
    if (p.s === 'v') col(x, y);
    if (p.s === 'o') { arm(i, p, 'O'); burst(i, 1); }
    if (p.s === 'k') skip(i, 3);
    if (p.s === 'p') pearl(i, common());
  }
  const finish = steps => { refuel(st, step); if (st.tug && !st.over) { const n = pulls(step.gone.filter(g => g.k >= 0).length), own = !steps.some(q => q.t === 'clear'); step.pull = Math.min(st.tug.far - st.tug.at, own ? n : Math.min(n, 1)); st.tug.at += step.pull; } st.got.boss += step.dmg; st.score += step.pts; steps.push(step); return step; };
  return { step, hit, remove, row, col, burst, arm, pearl, ofKind, targets, skip, knock, done, pts, finish };
}

// What is cleared on the eight places around a launch pad goes into the tank of its shuttle. Not after the level is won, as with the helpers
function refuel(st, step) {
  if (!st.fuel || st.over) return;
  st.pads.forEach((p, n) => {
    const [x, y] = xy(st, p);
    for (const g of step.gone) { const [a, b] = xy(st, g.i); if (g.k >= 0 && Math.max(Math.abs(a - x), Math.abs(b - y)) === 1) st.fuel[n] = Math.min(TANK, st.fuel[n] + 1); }
  });
  step.fuel = [...st.fuel];
}
// Every shuttle with a full tank lifts off and clears all that lies above it, those that are full together at the same time. A new,
// empty one takes its place. It waits until the board is still, so it never goes off in the middle of a cascade
function launch(st, steps, done = () => false) {
  let chain = 0;
  for (let n = 0; n < 12 && !done(); n++) {
    const go = (st.pads || []).filter((_, i) => st.fuel[i] >= TANK); if (!go.length) break;
    const C = clearing(st, 1);
    for (const p of go) {
      const [x, y] = xy(st, p); st.fuel[st.pads.indexOf(p)] = 0; st.got.lift++; C.pts(PTS.lift);
      C.step.fx.push({ f: 'lift', i: p }); if (st.boss) C.step.dmg += LIFT_HIT;
      for (let b = y - 1; b >= 0; b--) C.hit(ix(st, x, b));
    }
    C.step.lift = go.length; C.finish(steps); chain = Math.max(chain, settle(st, steps, 1));
  }
  return chain;
}

function clearGroups(st, steps, chain, prefer) {
  const gs = groups(st), armed = st.c.flatMap((c, i) => c.p && c.p.k === -3 ? [i] : []);
  if (!gs.length && !armed.length) return false;
  const C = clearing(st, chain);
  const born = gs.map(g => { const m = makes(g); return m && { ...m, k: g.k, cells: [...g.cells] }; });
  for (const i of armed) { const big = st.c[i].p.s === 'Q'; C.remove(i); C.burst(i, big ? 2 : 1); }
  for (const g of gs) g.cells.forEach(C.hit);
  // barnacles next to a line get a knock
  const beside = new Set(gs.flatMap(g => [...g.cells]).flatMap(i => near(st, i)));
  for (const i of beside) if (st.c[i].rock && !C.done.has(i)) { C.done.add(i); C.knock(i); }
  for (const m of born) {
    if (!m) continue;
    const mid = m.from[Math.floor((m.from.length - 1) / 2)];
    const at = [...prefer.filter(i => m.cells.includes(i)), mid, ...m.cells].find(i => !st.c[i].p && !st.c[i].rock);
    if (at === undefined) continue;
    const p = st.c[at].p = piece(st, m.s === 'p' ? -1 : m.k, m.s);
    C.pts(m.s === 'p' ? PTS.pearl : m.s === 'o' ? PTS.bubble : m.s === 'k' ? PTS.stone : PTS.tide);
    C.step.made.push({ i: at, id: p.i, k: p.k, s: p.s, from: m.cells });
  }
  C.finish(steps);
  return true;
}

// ---------- falling ----------
// One cell per tick, bottom row first. Holes are passed through; barnacles and kelp hold everything above them, and the
// room below them fills from the sides.
function fall(st, steps) {
  const tops = Array.from({ length: st.W }, (_, x) => { for (let y = 0; y < st.H; y++) if (!st.c[ix(st, x, y)].h) return y; return -1; });
  const path = new Map();
  const note = (p, t, x0, y0, x, y, isNew) => {
    if (!path.has(p.i)) path.set(p.i, { id: p.i, k: p.k, s: p.s, b: p.b || 0, isNew: !!isNew, p: [[t - 1, x0, y0]] });
    const w = path.get(p.i).p;
    if (w[w.length - 1][0] < t - 1) w.push([t - 1, x0, y0]);
    w.push([t, x, y]);
  };
  let t = 0;
  for (; t < 200;) {
    t++;
    const moved = new Set(); let any = false;
    for (let y = st.H - 1; y >= 0; y--) for (let x = 0; x < st.W; x++) {
      const c = st.c[ix(st, x, y)];
      if (c.h || c.rock || c.p) continue;
      let up = y - 1; while (up >= 0 && st.c[ix(st, x, up)].h) up--;
      if (up < 0) {   // the top of a column: the sea brings something new
        const held = st.c.filter(q => q.p && q.p.b).length;
        const p = st.toCome > 0 && held < st.onBoard && rnd(st) < .35 ? (st.toCome--, bottle(st)) : piece(st, pick(st, st.kinds));
        c.p = p; moved.add(p.i); note(p, t, x, tops[x] - 1, x, y, true); any = true; continue;
      }
      const u = st.c[ix(st, x, up)];
      if (movable(u)) { if (!moved.has(u.p.i)) { c.p = u.p; u.p = null; moved.add(c.p.i); note(c.p, t, x, up, x, y); any = true; } continue; }
      // is anything coming from above? if a barnacle or kelp is in the way, let a side piece slide in
      let v = up, open = true;
      for (; v >= 0; v--) { const q = st.c[ix(st, x, v)]; if (q.h) continue; if (q.rock || q.net) { open = false; break; } if (q.p) break; }
      if (open) continue;
      const side = [[x - 1, y - 1], [x + 1, y - 1]].map(([a, b]) => ix(st, a, b)).filter(i => i >= 0 && movable(st.c[i]) && !moved.has(st.c[i].p.i));
      if (side.length) { const s = side[(t + x) % side.length], q = st.c[s]; c.p = q.p; q.p = null; moved.add(c.p.i); const [a, b] = xy(st, s); note(c.p, t, a, b, x, y); any = true; }
    }
    if (!any) break;
  }
  if (path.size) steps.push({ t: 'fall', ticks: t - 1, paths: [...path.values()] });
}
const shore = (st, x) => { for (let y = st.H - 1; y >= 0; y--) if (!st.c[ix(st, x, y)].h) return ix(st, x, y); return -1; };
function deliver(st, steps) {   // a bottle on the lowest place of its column is ashore
  const got = [];
  for (let x = 0; x < st.W; x++) { const i = shore(st, x), c = st.c[i]; if (c && c.p && c.p.b && !c.net) { got.push({ i, id: c.p.i }); c.p = null; st.got.bottle++; st.score += PTS.bottle; } }
  if (got.length) steps.push({ t: 'deliver', got, pts: PTS.bottle * got.length });
  return got.length > 0;
}
function settle(st, steps, chain = 0, prefer = []) {
  for (let n = 0; n < 200; n++) {
    fall(st, steps);
    if (deliver(st, steps)) continue;
    if (!clearGroups(st, steps, chain + 1, prefer)) break;
    chain++; prefer = [];
  }
  return chain;
}

// ---------- moves ----------
const special = p => p.s && p.k !== -3;
function lineAt(st, i) {   // how long the lines through this place are
  const [x, y] = xy(st, i), k = kindOf(st.c[i]);
  if (k < 0) return [0, 0];
  const go = (dx, dy) => { let n = 0; while (true) { const j = ix(st, x + dx * (n + 1), y + dy * (n + 1)); if (j < 0 || kindOf(st.c[j]) !== k) return n; n++; } };
  return [1 + go(-1, 0) + go(1, 0), 1 + go(0, -1) + go(0, 1)];
}
const inBox = (st, i) => { const [x, y] = xy(st, i); return !!(box(st, x, y) || box(st, x - 1, y) || box(st, x, y - 1) || box(st, x - 1, y - 1)); };
// In a battle two specials swapped with each other hit once more, on top of what they clear, and harder the harder the two are to make.
// Each piece brings four for every move it takes to make one, measured in 16,000 simulated battles: a tide every 3 moves, a stone every 4, a
// bubble every 6, a pearl every 20. A pearl with a plain piece brings nothing: that is how any pearl is used, so it would only make every battle easier
const HIT = { h: 12, v: 12, k: 16, o: 24, p: 80 };
const pairHit = (p, q) => special(p) && special(q) ? HIT[p.s] + HIT[q.s] : 0;
const combo = (p, q) => (p.s === 'p' && !q.b) || (q.s === 'p' && !p.b) || (special(p) && special(q));
// the place behind the door at i, or -1
const through = (st, i) => { const d = (st.doors || []).find(d => d.includes(i)); return d ? d[+(d[0] === i)] : -1; };
const flip = (st, a, b) => { const p = st.c[a].p; st.c[a].p = st.c[b].p; st.c[b].p = p; };
function worth(st, a, b) {   // 0: not a move. Higher: makes something better
  const p = st.c[a].p, q = st.c[b].p;
  if (st.boss && pairHit(p, q)) return 8 + pairHit(p, q) / 40;   // in a battle the pair that hits hardest comes first
  if (combo(p, q)) return p.s === 'p' && q.s === 'p' ? 12 : p.s === 'p' || q.s === 'p' ? (special(p) && special(q) ? 11 : 8) : 9;
  flip(st, a, b);
  let v = 0;
  for (const i of [a, b]) {
    const [h, w] = lineAt(st, i), m = Math.max(h, w);
    if (m >= 5) v += 7; else if (h >= 3 && w >= 3) v += 6; else if (m === 4) v += 4; else if (inBox(st, i)) v += 3; else if (m === 3) v += 2;
  }
  flip(st, a, b);
  return v;
}
function moves(st) {
  const out = [];
  for (let y = 0; y < st.H; y++) for (let x = 0; x < st.W; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const a = ix(st, x, y), b = ix(st, x + dx, y + dy);
    if (b < 0 || !movable(st.c[a]) || !movable(st.c[b])) continue;
    const v = worth(st, a, b);
    if (v) out.push({ a, b, v: v + help(st, a, b) });
  }
  for (const [a, b] of st.doors || []) if (movable(st.c[a]) && movable(st.c[b]) && !near(st, a).includes(b)) { const v = worth(st, a, b); if (v) out.push({ a, b, v, door: 1 }); }
  return out;
}
function shuffle(st, steps) {   // no move left: the pieces are stirred, specials and bottles stay
  const at = st.c.flatMap((c, i) => plain(c) ? [i] : []);
  for (let n = 0; n < 400; n++) {
    for (let j = at.length - 1; j > 0; j--) flip(st, at[j], at[Math.floor(rnd(st) * (j + 1))]);
    if (n > 200) for (const i of at) st.c[i].p.k = pick(st, st.kinds);   // hardly ever: this mix has no move in it
    if (!groups(st).length && moves(st).length) break;
  }
  steps.push({ t: 'shuffle', at: at.map(i => ({ i, id: st.c[i].p.i, k: st.c[i].p.k })) });
}

function runCombo(st, a, b, steps) {   // a was carried onto b
  const p = st.c[b].p, q = st.c[a].p, C = clearing(st, 1), [x, y] = xy(st, b), hit = st.boss ? pairHit(p, q) : 0;
  if (p.s === 'p' && q.s === 'p') {
    C.remove(a); C.remove(b); C.step.fx.push({ f: 'all', i: b });
    st.c.forEach((_, i) => C.hit(i));
  } else if (p.s === 'p' || q.s === 'p') {
    const at = p.s === 'p' ? b : a, o = p.s === 'p' ? q : p;
    if (o.s) {   // every piece of that kind turns into the same special, then they all go
      const to = C.ofKind(o.k).filter(i => plain(st.c[i]));
      const turned = to.map(i => { st.c[i].p.s = o.s === 'o' || o.s === 'k' ? o.s : rnd(st) < .5 ? 'h' : 'v'; return { i, id: st.c[i].p.i, k: o.k, s: st.c[i].p.s }; });
      steps.push({ t: 'turn', from: at, at: turned });
    }
    C.remove(at); C.pearl(at, o.k);
  } else if (p.s === 'k' || q.s === 'k') {
    const o = p.s === 'k' ? q.s : p.s; C.remove(a); C.remove(b);
    if (o === 'k') C.skip(b, 8);
    else {   // the stone carries the other special to three places
      const to = C.targets(3); C.step.fx.push({ f: 'k', i: b, to });
      for (const i of to) { const [X, Y] = xy(st, i); if (o === 'o') C.burst(i, 1); else if (rnd(st) < .5) C.row(Y, X); else C.col(X, Y); }
    }
  } else if (p.s === 'o' && q.s === 'o') {
    C.remove(a); const o = C.remove(b); C.arm(b, o, 'Q'); C.burst(b, 2);
  } else {
    C.remove(a); C.remove(b);
    const r = p.s === 'o' || q.s === 'o' ? 1 : 0;
    for (let d = -r; d <= r; d++) { if (y + d >= 0 && y + d < st.H) C.row(y + d, x); if (x + d >= 0 && x + d < st.W) C.col(x + d, y); }
  }
  C.step.combo = true;
  if (hit) { C.step.hit = hit; C.step.dmg += hit; }
  C.finish(steps);
}

// Where the next star will fall: any place with a plain piece, not the one before it, not in a door, and not on the edge of the board if there is a choice
function aim(st, last) {
  const all = st.c.flatMap((c, i) => i !== last && plain(c) && !st.doors?.flat().includes(i) ? [i] : []), inner = all.filter(i => near(st, i).filter(n => !st.c[n].h).length === 4);
  return pick(st, inner.length ? inner : all.length ? all : st.c.flatMap((c, i) => c.h ? [] : [i]));
}
// A star comes down in the ring. A plain piece there turns into a nova; an asteroid takes a knock, frost melts, and a special stays what it is
function starfall(st, lv, steps) {
  const i = st.star.at, c = st.c[i], C = clearing(st, 1), s = C.step; s.t = 'star'; s.i = i;
  if (c.rock) C.knock(i); else if (c.net) { c.net = 0; s.nets.push(i); C.pts(PTS.net); }
  else if (plain(c)) { c.p.s = 'o'; s.made.push({ i, id: c.p.i, k: c.p.k, s: 'o' }); }
  st.score += s.pts; st.star = { at: aim(st, i), wait: lv.fall }; s.star = { ...st.star }; steps.push(s);
  return s.rocks.some(r => !r.n);   // a gap to fill
}

// A boss strikes every few moves: kelp, sand or barnacles land on the board, and its weak spot moves
function strike(st, lv, steps) {
  const step = { t: 'strike', nets: [], sand: [], rocks: [], weak: 0 };
  const free = () => st.c.flatMap((c, i) => plain(c) && !c.sand ? [i] : []);
  const room = () => st.c.filter(c => c.rock || c.net).length < 12;
  const plan = lv.boss.strike.any ? { [pick(st, ['net', 'sand', 'rock'])]: lv.boss.strike.any } : lv.boss.strike;   // any: one of the tricks of the others
  for (const [what, n] of Object.entries(plan)) if (what !== 'door') for (let q = 0; q < n; q++) {
    const f = free(); if (!f.length || what !== 'sand' && !room()) continue;
    const i = pick(st, f), c = st.c[i];
    if (what === 'net') { c.net = 1; step.nets.push(i); }
    if (what === 'sand') { c.sand = 1; step.sand.push({ i, n: 1 }); }
    if (what === 'rock') { step.rocks.push({ i, id: c.p.i }); c.p = null; c.rock = 1; }
  }
  if (lv.boss.strike.door) {   // one of the doors goes somewhere else, never right beside its own other half
    const d = pick(st, st.doors), e = pick(st, [0, 1]), taken = st.doors.flat(), to = st.c.flatMap((c, i) => !c.h && !c.rock && !taken.includes(i) && !near(st, d[1 - e]).includes(i) ? [i] : []);
    if (to.length) { d[e] = pick(st, to); step.doors = st.doors.map(q => [...q]); }
  }
  st.boss.weak = step.weak = pick(st, st.kinds.filter(k => k !== st.boss.weak)); st.boss.wait = lv.boss.every;
  steps.push(step);
}
// Every black hole turns the pieces around it one place clockwise. What cannot move (barnacles, kelp, gaps) is passed over
const RING = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
const spots = (lv, q) => [...lv.map.join('')].flatMap((c, i) => c === q ? [i] : []), holes = lv => spots(lv, 'o'), pads = lv => spots(lv, 'P'), doors = lv => ['D', 'E'].map(q => spots(lv, q)).filter(d => d.length === 2);
function spin(st, lv, steps) {
  const all = holes(lv), step = { t: 'spin', holes: [], at: [] }, moved = new Set();
  for (const h of all) {
    const [x, y] = xy(st, h), at = RING.map(([a, b]) => ix(st, x + a, y + b)).filter(i => i >= 0 && movable(st.c[i]));
    if (at.length < 3) continue;
    const ps = at.map(i => st.c[i].p); at.forEach((i, n) => { st.c[i].p = ps[(n + at.length - 1) % at.length]; });
    step.holes.push(h); ps.forEach(p => moved.add(p.i));
  }
  st.c.forEach((c, i) => { if (c.p && moved.has(c.p.i)) step.at.push({ i, id: c.p.i }); });
  if (step.at.length) steps.push(step);
  return step.at.length > 0;
}
// Helpers fill up as pieces are cleared. Tapping a full one changes the board at once and spends no move.
// swim is Bubble drift: three pieces, apart from each other, turn into bubbles for the player to set off.
// gold is Rip current: a wave washes away the row the goals need most, and what it takes counts as cleared.
// (The keys are the old ones, so a saved game keeps how full each one is.)
const POWER = { swim: { need: 70, n: 3 }, gold: { need: 50 } };
function ripRow(st) {   // the row worth most to the goals; on a tie, the lower one
  const g = st.goal || {};
  const worth = c => {
    if (c.h) return 0;
    if (c.rock) return g.rock ? 4 : 1;
    if (!c.p || c.p.b || c.p.k === -3) return 0;
    let v = 1;
    if (c.net) return v + 1;
    if (c.p.k >= 0 && g.k?.[c.p.k] > st.got.k[c.p.k]) v += 3;
    if (c.sand && g.sand) v += 3 + c.sand;
    if (st.boss && !c.sand && c.p.k === st.boss.weak) v += 2;
    if (c.p.s) v += 2;
    return v;
  };
  let best = -1, at = 0;
  for (let y = 0; y < st.H; y++) {
    let v = rnd(st) * .5 + y * .01;
    for (let x = 0; x < st.W; x++) v += worth(st.c[ix(st, x, y)]);
    if (st.build) for (const [k, n] of Object.entries(count([...Array(st.W).keys()].map(x => st.c[ix(st, x, y)]).filter(movable).map(c => c.p.k)))) if (n >= 3 && wants(st, +k)) v += 12;   // a row that lays a storey
    if (v > best) { best = v; at = y; }
  }
  return at;
}
function firePower(st, p, steps) {
  if (p === 'swim') {
    const spots = st.c.flatMap((c, i) => plain(c) ? [i] : []), at = [];
    const apart = i => at.every(j => { const [a, b] = xy(st, i), [c, d] = xy(st, j); return Math.abs(a - c) + Math.abs(b - d) > 2; });
    for (const strict of [true, false]) {
      const pool = spots.filter(i => !at.includes(i));
      while (at.length < POWER.swim.n && pool.length) { const i = pool.splice(Math.floor(rnd(st) * pool.length), 1)[0]; if (!strict || apart(i)) at.push(i); }
    }
    if (!at.length) return false;
    at.forEach(i => { st.c[i].p.s = 'o'; });
    steps.push({ t: 'drift', at: at.map(i => ({ i, id: st.c[i].p.i, k: st.c[i].p.k, s: 'o' })) });
  } else {
    const y = ripRow(st), C = clearing(st, 1);
    C.step.fx.push({ f: 'rip', i: ix(st, 0, y), y });
    for (let x = 0; x < st.W; x++) C.hit(ix(st, x, y));
    C.finish(steps); settle(st, steps, 1);
  }
  st.charge[p] = 0;
  return true;
}
function usePower(st, lv, p) {
  const steps = [];
  if (st.over || !POWER[p] || st.charge[p] < POWER[p].need || !firePower(st, p, steps)) return { ok: false, steps };
  launch(st, steps, () => met(st, lv)); lay(st, lv, steps);
  if (met(st, lv)) st.over = 'won';
  else if (!moves(st).length) shuffle(st, steps);
  return { ok: true, steps };
}
// One move. ok is false (and nothing changes) when the two pieces make nothing.
function swap(st, lv, a, b) {
  const steps = [];
  if (st.over || !(near(st, a).includes(b) || through(st, a) === b) || !movable(st.c[a]) || !movable(st.c[b]) || !worth(st, a, b)) return { ok: false, steps };
  const both = combo(st.c[a].p, st.c[b].p), pair = special(st.c[a].p) && special(st.c[b].p);
  flip(st, a, b); st.moves--; st.used++; if (through(st, a) === b) st.got.door++;
  let chain = 0;
  if (both) { runCombo(st, a, b, steps); chain = 1; }
  chain = settle(st, steps, chain, [b, a]);
  const up = () => { chain = Math.max(chain, launch(st, steps, () => met(st, lv))); };
  up();
  if (!met(st, lv) && spin(st, lv, steps)) { chain = Math.max(chain, settle(st, steps)); up(); }
  if (st.star && !met(st, lv) && --st.star.wait <= 0 && starfall(st, lv, steps)) { chain = Math.max(chain, settle(st, steps)); up(); }
  lay(st, lv, steps, pair);
  if (met(st, lv)) st.over = 'won';
  else if (st.moves <= 0) st.over = 'lost';
  else {
    if (st.boss && --st.boss.wait <= 0) strike(st, lv, steps);
    setback(st, lv, steps);
    if (!moves(st).length) shuffle(st, steps);
  }
  const n = steps.reduce((s, q) => s + (q.gone ? q.gone.filter(g => g.k >= 0).length : 0), 0);
  if (st.charge) for (const p in POWER) st.charge[p] = Math.min(POWER[p].need, st.charge[p] + n);
  return { ok: true, steps, chain };
}
// Spring tide: a helper that is full goes off by itself, every move left over turns a piece into a tide, then every special on
// the board goes. The bubbles come first: the wave sets off those in its row, the others burst together with the tides. The other
// way round they are worth 15 to 25% less.
// Nothing cleared here fills a helper again.
function finale(st) {
  const steps = [];
  launch(st, steps);   // a shuttle that was full when the last goal was reached still goes
  for (const p of ['swim', 'gold']) {
    if (!(st.charge?.[p] >= POWER[p].need)) continue;
    const now = []; if (firePower(st, p, now)) steps.push({ t: 'power', p }, ...now);
  }
  const spots = st.c.flatMap((c, i) => plain(c) ? [i] : []), turned = [];
  while (st.moves > 0) {
    st.moves--; st.score += PTS.move;
    if (!spots.length) continue;
    const i = spots.splice(Math.floor(rnd(st) * spots.length), 1)[0], p = st.c[i].p;
    p.s = rnd(st) < .5 ? 'h' : 'v'; turned.push({ i, id: p.i, k: p.k, s: p.s });
  }
  if (turned.length) steps.push({ t: 'turn', at: turned, bonus: true, pts: turned.length * PTS.move });
  for (let n = 0; n < 12; n++) {
    const sp = st.c.flatMap((c, i) => movable(c) && special(c.p) ? [i] : []);
    if (!sp.length) break;
    const C = clearing(st, 1); sp.forEach(C.hit); C.finish(steps);
    settle(st, steps, 1);
  }
  if (['power', 'turn'].includes(steps[0]?.t)) steps[0].open = true;
  return steps;
}

root.Engine = { PTS, pulls, wants, prey, Side, doors, through, TANK, LIFT_HIT, HIT, pairHit, pads, POWER, usePower, holes, start, goals, left, met, stars, have, groups, makes, moves, swap, finale, near, ix, xy, movable, special, shore, settle, shuffle, rnd };
})(typeof module !== 'undefined' && module.exports ? module.exports : globalThis);
