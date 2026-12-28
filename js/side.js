// The rules of the levels that are played beside the board (lv.side in levels.js). Nothing of them lies on the board: what a move clears does something
// on the stage above it. Each rule has
//   start(q, dice)       what stands there at first. q: lv.side, dice(n): a number from 0 to n - 1
//   line(s, q, c)        what one clearing does. c: { n: how many of each kind, all, own: the player's own line and not what fell into place, made: the
//                        specials it made, big: how many of them were five in a row or a corner, pair: two specials swapped, gone, W }. Changes s and returns what happened, for the picture, one entry each
//   after(s, q)          what works against the player after a move that did not end the level, or nothing
//   have(s), need(q)     how far it is, and how far it has to be
//   mend(s, q)           a saved game that was damaged: the parts of it that can be trusted
//   worth(s, q)          for the bot: how good this stands, in the same measure as have
(function (root) {
const whole = (v, a, b, or) => Number.isInteger(v) && v >= a && v <= b ? v : or;
// how much a line is worth: three 1, four 2, five and more 3
const size = n => n > 4 ? 3 : n > 3 ? 2 : n > 2 ? 1 : 0;
const Side = {
  // Pier Lights: the lamps are lit one after the other, each by three or more of the piece in it
  lamps: {
    start(q, dice) { const seq = []; while (seq.length < q.n) { const l = q.kinds.filter(k => k !== seq.at(-1)); seq.push(l[dice(l.length)]); } return { at: 0, seq }; },
    line(s, q, c) { const n = { ...c.n }, out = []; if (q.own && !c.own) return out; while (s.at < q.n && n[s.seq[s.at]] >= 3) { out.push({ lamp: s.at, k: s.seq[s.at] }); n[s.seq[s.at++]] = 0; } return out; },
    have: s => s.at, need: q => q.n,
    mend: (s, q) => ({ at: whole(s?.at, 0, q.n - 1, 0), seq: Array.isArray(s?.seq) && s.seq.length === q.n && s.seq.every(k => q.kinds.includes(k)) ? s.seq : null }),
  },
  // Seahorse Cage: every four or more together break one bar, two specials swapped break two
  bars: {
    start: () => ({ at: 0 }),
    line(s, q, c) { const k = Math.min(q.n - s.at, c.pair ? 2 : c.made); s.at += k; return Array.from({ length: k }, () => ({ bar: 1 })); },
    have: s => s.at, need: q => q.n, mend: (s, q) => ({ at: whole(s?.at, 0, q.n - 1, 0) }),
  },
  // Load the Raft: what is cleared left of the middle becomes crates on the left, right of it on the right. A line in the middle, or as much on one side as on the other, goes to the side that has less. A side that is two crates heavier lets the next slide off
  raft: {
    start: () => ({ l: 0, r: 0 }),
    line(s, q, c) {
      const m = (c.W - 1) / 2, side = d => c.gone.filter(g => g.k >= 0 && Math.sign(g.i % c.W - m) === d).length, L = side(-1), R = side(1), a = L > R ? 'l' : R > L ? 'r' : Side.raft.low(s), b = a === 'l' ? 'r' : 'l', out = [];
      for (let i = size(c.all); i > 0 && s[a] < q.n; i--) { const ok = s[a] - s[b] < q.tip; out.push({ side: a, ok, at: s[a] }); if (!ok) break; s[a]++; }
      return out;
    },
    low: s => s.l <= s.r ? 'l' : 'r',   // where the middle goes
    have: s => s.l + s.r, need: q => q.n * 2, worth: s => s.l + s.r - Math.abs(s.l - s.r) * .3, shown: ['l', 'r'], some: () => ({ l: 4, r: 3 }), near: q => ({ l: q.n, r: q.n - 1 }),
    mend(s, q) { const l = whole(s?.l, 0, q.n, -1), r = whole(s?.r, 0, q.n, -1); return l < 0 || r < 0 || l + r >= q.n * 2 || Math.abs(l - r) > q.tip ? { l: 0, r: 0 } : { l, r }; },
  },
  // Stone Steps: a line across lays a plank forward, a line down builds a step up. Only the next one can be built; four or more build two if both fit
  steps: {
    start: (q, dice) => ({ at: 0, seq: (() => { const bag = { h: Math.ceil(q.n / 2), v: q.n >> 1 }, o = []; while (bag.h + bag.v) { const last = o.length > 1 && o.at(-1) === o.at(-2) && bag[o.at(-1) === 'h' ? 'v' : 'h'] ? o.at(-1) : '', d = !bag.v || last === 'v' ? 'h' : !bag.h || last === 'h' ? 'v' : dice(bag.h + bag.v) < bag.h ? 'h' : 'v'; bag[d]--; o.push(d); } return o; })() }),
    line(s, q, c) {
      if (!c.own) return []; const at = new Map(c.gone.filter(g => g.k >= 0).map(g => [g.i, g.k])), same = (i, d) => at.get(i + d) === at.get(i) && at.get(i + 2 * d) === at.get(i), l = [...at.keys()], fits = { h: l.some(i => i % c.W < c.W - 2 && same(i, 1)), v: l.some(i => same(i, c.W)) }, out = [];
      for (let n = c.all > 3 ? 2 : 1; n > 0 && s.at < q.n && fits[s.seq[s.at]]; n--) out.push({ at: s.at, d: s.seq[s.at++] });
      return out;
    },
    have: s => s.at, need: q => q.n, mend: (s, q) => ({ at: whole(s?.at, 0, q.n - 1, 0), seq: Array.isArray(s?.seq) && s.seq.length === q.n && s.seq.every(d => d === 'h' || d === 'v') ? s.seq : null }),
  },
  // Pearl Clam: three of a kind lay one of it on the clam's lip. One of each kind makes a pearl
  clam: {
    start: () => ({ at: 0, has: [] }),
    line(s, q, c) { const out = []; if (!c.own) return out; for (const k of q.kinds) if (s.at < q.n && c.n[k] >= 3 && !s.has.includes(k)) { s.has.push(k); const pearl = s.has.length === q.kinds.length; out.push({ k, slot: s.has.length - 1, pearl }); if (pearl) { s.at++; s.has = []; } } return out; },
    have: (s, q) => s.at * 5 + s.has.length, need: q => q.n * 5, shown: ['at', 'has'], some: () => ({ at: 1, has: [0, 3] }), near: q => ({ at: q.n - 1, has: [0, 1, 2, 3] }),
    mend(s, q) { const at = whole(s?.at, 0, q.n - 1, 0), has = Array.isArray(s?.has) ? [...new Set(s.has)].filter(k => q.kinds.includes(k)) : []; return { at, has: has.length < q.kinds.length ? has : [] }; },
  },
  // Sun Sail: every piece of your own line fills the sail and pushes the boat on, the piece on the sail three times as hard. Every few moves the sun pulls
  // the boat back, and then another piece is on the sail
  sail: {
    start(q, dice) { const seq = []; while (seq.length < 12) { const l = q.kinds.filter(k => k !== seq.at(-1) && (seq.length < 11 || k !== seq[0])); seq.push(l[dice(l.length)]); } return { at: 0, wait: q.every, turn: 0, seq }; },
    line(s, q, c) { if (!c.own) return []; const hot = c.n[s.seq[s.turn]] || 0, by = Math.min(q.n - s.at, c.all + hot * 2); if (by <= 0) return []; s.at += by; return [{ by, at: s.at, hot }]; },
    after(s, q) { if (--s.wait > 0) return; s.wait = q.every; const by = Math.min(s.at, q.back); s.at -= by; s.turn = (s.turn + 1) % s.seq.length; return { by, at: s.at, turn: s.turn }; },
    have: s => s.at, need: q => q.n, shown: ['at', 'turn', 'seq'], some: q => ({ at: q.n >> 1, wait: 1 }), near: q => ({ at: q.n - 1, wait: q.every }),
    mend: (s, q) => ({ at: whole(s?.at, 0, q.n - 1, 0), wait: whole(s?.wait, 1, q.every, q.every), turn: whole(s?.turn, 0, 11, 0), seq: Array.isArray(s?.seq) && s.seq.length === 12 && s.seq.every(k => q.kinds.includes(k)) ? s.seq : null }),
  },
  // Last Beacon: the shape of a line says what it builds: three a floor of the block tower, four one of the rooms, five or a corner a part of the light. What is
  // finished passes it on to the next smaller one. After every third move the black hole draws in the lowest floor of the unfinished tower nearest to it
  beacon: {
    start: q => ({ has: [0, 0, 0], wait: q.every }),
    line(s, q, c) {
      if (!c.own) return []; const out = [], give = k => { while (k >= 0 && s.has[k] >= q.of[k]) k--; if (k >= 0) out.push({ k, i: s.has[k]++ }); };
      if (c.pair) give(2), give(1); else { for (let i = 0; i < c.big; i++) give(2); for (let i = c.big; i < c.made; i++) give(1); if (!c.made && c.all > 2) give(0); }
      return out;
    },
    prey: (s, q) => s.has.findIndex((n, k) => n > 0 && n < q.of[k]),   // the block tower stands nearest to it, the light is the farthest away
    after(s, q) { if (--s.wait > 0) return; s.wait = q.every; const k = Side.beacon.prey(s, q); if (k >= 0) s.has[k]--; return { k }; },
    have: s => s.has[0] + s.has[1] + s.has[2], need: q => q.of[0] + q.of[1] + q.of[2], shown: ['has', 'wait'], worth: (s, q) => { const k = Side.beacon.prey(s, q); return s.has[0] + s.has[1] * 1.6 + s.has[2] * 2.4 - (k < 0 ? 0 : [1, 1.6, 2.4][k] * (1 - s.wait / q.every)); }, some: q => ({ has: [q.of[0], 2, 0], wait: 1 }), near: q => ({ has: [q.of[0] - 1, q.of[1], q.of[2]], wait: q.every }),
    mend(s, q) { const h = s?.has, ok = Array.isArray(h) && h.length === 3 && h.every((n, k) => Number.isInteger(n) && n >= 0 && n <= q.of[k]) && h.some((n, k) => n < q.of[k]); return { has: ok ? [...h] : [0, 0, 0], wait: whole(s?.wait, 1, q.every, q.every) }; },
  },
  // Runway Lights: two lights wait at the same time, each for another piece. Which one comes first is up to the player
  runway: {
    start(q, dice) { const seq = []; while (seq.length < q.n * 2) { const l = q.kinds.filter(k => k !== seq.at(-1) && (seq.length < q.n * 2 - 1 || k !== seq[0])); seq.push(l[dice(l.length)]); } const s = { at: 0, lit: Array(q.n).fill(0), want: [], next: 0, seq }; Side.runway.fill(s, q); return s; },
    fill(s, q) { while (s.want.length < 2) { const i = s.lit.findIndex((on, i) => !on && !s.want.some(w => w[0] === i)); if (i < 0) break; if (s.want.some(w => w[1] === s.seq[s.next])) s.next = (s.next + 1) % s.seq.length; s.want.push([i, s.seq[s.next]]); s.next = (s.next + 1) % s.seq.length; } s.want.sort((a, b) => a[0] - b[0]); },
    line(s, q, c) { if (!c.own) return []; const hit = s.want.filter(w => c.n[w[1]] >= 3); hit.forEach(([i]) => { s.lit[i] = 1; s.at++; }); s.want = s.want.filter(w => !hit.includes(w)); Side.runway.fill(s, q); return hit.map(([lamp, k]) => ({ lamp, k, want: structuredClone(s.want) })); },
    have: s => s.at, need: q => q.n, shown: ['at', 'lit', 'want'], some: q => ({ at: 3, lit: Array.from({ length: q.n }, (_, i) => +(i < 4 && i !== 2)), want: [[2, 1], [4, 3]] }), near: q => ({ at: q.n - 1, lit: Array.from({ length: q.n }, (_, i) => +(i < q.n - 1)), want: [[q.n - 1, 1]] }),
    mend(s, q) {
      const seq = Array.isArray(s?.seq) && s.seq.length === q.n * 2 && s.seq.every(k => q.kinds.includes(k)) ? s.seq : null, lit = Array.isArray(s?.lit) && s.lit.length === q.n && s.lit.every(v => v === 0 || v === 1) && s.lit.includes(0) ? [...s.lit] : null; if (!seq || !lit) return { seq };
      const w = Array.isArray(s.want) ? s.want.filter(w => Array.isArray(w) && lit[w[0]] === 0 && q.kinds.includes(w[1])).map(w => [w[0], w[1]]).slice(0, 2) : [], o = { at: lit.reduce((a, b) => a + b, 0), lit, want: w.length > 1 && (w[0][0] === w[1][0] || w[0][1] === w[1][1]) ? [w[0]] : w, next: whole(s.next, 0, seq.length - 1, 0), seq }; Side.runway.fill(o, q); return o;
    },
  },
  // Turtle Trail: every piece cleared lets the turtle swim on, but the pieces that hold its net pull it back
  turtle: {
    start: () => ({ at: 0 }),
    line(s, q, c) { if (!c.own) return []; const bad = c.gone.filter(g => g.k === q.bad).length, good = c.all - bad, was = s.at; s.at = Math.max(0, Math.min(q.n, s.at + good - bad * q.hurt)); return s.at === was && !bad ? [] : [{ by: s.at - was, at: s.at, bad }]; },
    have: s => s.at, need: q => q.n, some: q => ({ at: q.n >> 1 }), near: q => ({ at: q.n - 2 }), mend: (s, q) => ({ at: whole(s?.at, 0, q.n - 1, 0) }),
  },
};
root.Side = Side;
})(typeof module !== 'undefined' && module.exports ? module.exports : globalThis);
