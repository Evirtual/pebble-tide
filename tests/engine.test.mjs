import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { Engine: E } = require('../js/engine.js'), { LEVELS, AREAS, byId } = require('../js/levels.js'), { Art } = require('../js/art.js');

// a small board from letters: a-f kinds 0-5, # hole; free level with a goal it never reaches
const board = (rows, opt = {}) => {
  const lv = { id: 1, kinds: [0, 1, 2, 3, 4, 5], moves: 10, goal: { score: 1e9 }, stars: [1, 2], map: rows.map(r => r.replace(/[^#]/g, '.')), ...opt };
  const st = E.start(lv, 1);
  rows.join('').split('').forEach((c, i) => { if (c !== '#') st.c[i].p = { i: 1000 + i, k: 'abcdef'.indexOf(c), s: 0 }; });
  return [st, lv];
};
const first = r => r.steps.find(s => s.t === 'clear');
const full = st => st.c.every(c => c.h || c.rock || c.p);

test('levels: thirty and six bosses, in six areas, even rows, mirror-shaped boards, reachable goals', () => {
  const small = LEVELS.filter(l => l.mini); assert.equal(LEVELS.length, 48 + small.length); AREAS.forEach((a, n) => assert.deepEqual(LEVELS.filter(l => l.area === n).map(l => l.id), [1, 2, 3, 4, 5].map(i => n * 5 + i).toSpliced(4, 0, ...small.some(l => l.area === n) ? [201 + n] : []).concat(101 + n), a.name));
  assert.equal(new Set(LEVELS.map(l => l.name)).size, LEVELS.length);
  assert.equal(new Set(LEVELS.map(l => l.map.join('/') + !!l.build + !!l.tug + l.side?.rule + !!l.boss + !!l.fall)).size, LEVELS.length, 'no two boards alike, but for the two that are played beside it');
  for (const l of LEVELS) {
    assert.ok(l.map.length <= 9 && l.map[0].length <= 8 && l.map.every(r => r.length === l.map[0].length), l.name);
    for (const r of l.map) assert.equal(r.replace(/[^#]/g, '.'), [...r].reverse().join('').replace(/[^#]/g, '.'), `${l.name}: the shape is symmetric`);
    assert.ok(E.goals(l).length >= 1 && E.goals(l).length <= 3 && E.goals(l).every(g => g.n > 0), l.name);
    for (const k of Object.keys(l.goal.k || {})) assert.ok(l.kinds.includes(+k), `${l.name}: asks for a piece it has`);
    assert.ok(l.stars[0] < l.stars[1] && l.stars[0] > (l.goal.score || 0), `${l.name}: stars go up`);
  }
});
test('every start: full, no line already made, at least one move, the same for the same seed', () => {
  for (const l of LEVELS) for (let s = 1; s <= 25; s++) {
    const st = E.start(l, s);
    assert.ok(full(st)); assert.equal(E.groups(st).length, 0, l.name); assert.ok(E.moves(st).length, l.name);
    assert.deepEqual(st, E.start(l, s));
  }
});
test('launch pads: what is cleared around a shuttle fills it, and never by more than was cleared there', () => {
  let filled = 0;
  for (const id of [26, 27, 28, 29, 106]) for (let seed = 1; seed <= 12; seed++) {
    const lv = byId(id), st = E.start(lv, seed), pads = E.pads(lv); assert.deepEqual(st.fuel, pads.map(() => 0)); let fuel = [...st.fuel], lifts = 0;
    while (!st.over) {
      const m = E.moves(st).sort((a, b) => b.v - a.v)[0], r = E.swap(st, lv, m.a, m.b);
      r.steps.forEach((q, n) => {
        if (q.t !== 'clear') return;
        const up = q.fx.filter(f => f.f === 'lift').map(f => f.i); assert.equal(up.length, q.lift || 0);
        if (up.length) { assert.ok(!r.steps[n - 1] || r.steps[n - 1].t !== 'clear', 'only from a board that stands still'); assert.equal(up.length, fuel.filter(f => f === E.TANK).length, 'all that are full go together'); lifts += up.length; }
        fuel = fuel.map((f, k) => Math.min(E.TANK, (up.includes(pads[k]) ? 0 : f) + q.gone.filter(g => { const [a, b] = E.xy(st, g.i), [x, y] = E.xy(st, pads[k]); return g.k >= 0 && Math.max(Math.abs(a - x), Math.abs(b - y)) === 1; }).length));
        assert.deepEqual(q.fuel, fuel, lv.name); filled += q.gone.length;
      });
      assert.equal(st.got.lift, lifts, 'every launch counts once'); assert.ok(st.over || st.fuel.every(f => f < E.TANK), 'no full shuttle waits for the next move'); assert.ok(full(st) || st.over, 'the board fills up around the pads');
    }
  }
  assert.ok(filled > 500);
});
test('a launch clears everything above the pad and nothing else, and knocks or melts what is held there', () => {
  const lv = { id: 1, kinds: [0, 1, 2, 3, 4], moves: 10, goal: { score: 1e9 }, stars: [1, 2], map: ['.....', '.....', '.....', '.....', '..P..', '.....'] }, st = E.start(lv, 3);
  st.c[7] = { ...st.c[7], p: null, rock: 2 }; st.c[12].net = 1; st.c[17].sand = 1; st.fuel = [E.TANK]; const m = E.moves(st).find(m => [m.a, m.b].every(i => i % 5 !== 2)), r = E.swap(st, lv, m.a, m.b);
  const q = r.steps.find(s => s.lift); assert.ok(q); assert.equal(q.lift, 1); assert.ok(q.gone.every(g => g.i % 5 === 2 && g.i < 22), 'its own column, above it');
  assert.ok(q.rocks.length <= 1 && q.rocks.every(x => x.i === 7)); assert.ok(q.nets.every(i => i === 12)); assert.ok(q.pts >= E.PTS.lift);
});
test('a shuttle that is full when the last goal is reached still goes; a launch hits the one at the end harder', () => {
  const lv = byId(27), st = E.start(lv, 5); st.over = 'won'; st.moves = 0; st.fuel = [E.TANK, 3]; const fin = E.finale(st);
  assert.equal(fin.filter(s => s.lift).length, 1); assert.deepEqual(st.fuel, [0, 3], 'and nothing fills after the win');
  const b = byId(106), g = E.start(b, 5); g.fuel = [E.TANK, 0]; const m = E.moves(g)[0], q = E.swap(g, b, m.a, m.b).steps.find(s => s.lift); assert.ok(q.dmg >= E.LIFT_HIT + q.gone.length);
});
test('a swap that makes nothing changes nothing and costs no move', () => {
  const [st, lv] = board(['abcd', 'cdab', 'abcd', 'cdab']), was = JSON.stringify(st);
  assert.equal(E.swap(st, lv, 0, 1).ok, false); assert.equal(E.swap(st, lv, 0, 5).ok, false, 'not neighbours');
  assert.equal(JSON.stringify(st), was);
});
test('three in a row clears three, costs one move, and the board fills up again', () => {
  const [st, lv] = board(['abcd', 'aacb', 'cdad', 'dcbc']), r = E.swap(st, lv, 6, 10);
  assert.ok(r.ok); assert.deepEqual(first(r).gone.map(g => g.i).sort(), [4, 5, 6]); assert.equal(first(r).made.length, 0);
  assert.equal(st.moves, 9); assert.ok(full(st)); assert.ok(st.got.k[0] >= 3);
});
test('four makes a tide along the line, a crossing makes a bubble, five makes a black pearl', () => {
  let [st, lv] = board(['aaba', 'cdac', 'dcbd', 'bdcb']); let m = first(E.swap(st, lv, 2, 6)).made[0];
  assert.deepEqual([m.s, m.k, m.i], ['h', 0, 2]);
  [st, lv] = board(['aabd', 'cdac', 'dcbd', 'bdcb']); m = first(E.swap(st, lv, 2, 6)).made[0];
  assert.equal(m, undefined, 'three only');
  [st, lv] = board(['aabac', 'cdadb', 'dcadc', 'bdcbd']); m = first(E.swap(st, lv, 2, 3)).made[0];
  assert.deepEqual([m.s, m.k, m.i], ['o', 0, 2]);
  [st, lv] = board(['aabaa', 'cdadb', 'dcbdc', 'bdcbd']); m = first(E.swap(st, lv, 2, 7)).made[0];
  assert.deepEqual([m.s, m.k, m.i], ['p', -1, 2]);
});
test('specials: a tide clears its line, a bubble bursts twice, a pearl clears one kind', () => {
  let [st, lv] = board(['abcde', 'aacbd', 'cdaed', 'dcbce']); st.c[5].p.s = 'h';
  let g = first(E.swap(st, lv, 7, 12)).gone.map(x => x.i);
  assert.deepEqual([...g].sort((a, b) => a - b), [5, 6, 7, 8, 9]);
  [st, lv] = board(['abcde', 'aacbd', 'cdaed', 'dcbce']); st.c[6].p.s = 'o';
  let r = E.swap(st, lv, 7, 12), bursts = r.steps.flatMap(s => s.fx || []).filter(f => f.f === 'o');
  assert.ok(bursts.length >= 2); assert.ok(!st.c.some(c => c.p && c.p.k === -3), 'none left half burst');
  [st, lv] = board(['abcde', 'baced', 'cdaeb', 'dcbce']); st.c[0].p = { i: 5000, k: -1, s: 'p' };
  const n = st.c.filter(c => c.p.k === 1).length; r = E.swap(st, lv, 0, 1);
  assert.ok(r.ok); assert.equal(first(r).gone.filter(x => x.k === 1).length, n); assert.equal(first(r).gone.length, n + 1);
});
test('four in a 2 x 2 box is a match and makes a skipping stone; bigger shapes still win', () => {
  let [st, lv] = board(['aabd', 'acad', 'bdcb', 'cbdc']), r = E.swap(st, lv, 5, 6), s = first(r);
  assert.ok(r.ok); assert.deepEqual(s.gone.map(g => g.i).sort((a, b) => a - b), [0, 1, 4, 5]); assert.deepEqual([s.made[0].s, s.made[0].k, s.made[0].i], ['k', 0, 5]);
  [st, lv] = board(['aabaa', 'aadbc', 'bdacd', 'cbdcb']); s = first(E.swap(st, lv, 2, 3)); assert.equal(s.made[0].s, 'k', 'a line of three with a box');
  [st, lv] = board(['aacaa', 'aadbc', 'bdacd', 'cbdcb']); st.c[7].p.k = 0; st.c[6].p.k = 1; s = first(E.swap(st, lv, 2, 7)); assert.equal(s.made[0].s, 'p', 'five in a row');
});
test('a skipping stone hits three places, what the goal needs first; its combinations go further', () => {
  const rows = ['abcdefa', 'cdefabc', 'efabcde', 'bcdefab', 'defabcd', 'fabcdef', 'abcdefb'];
  const go = (a, b, goal = { sand: 1 }) => { const [st, lv] = board(rows, { goal }); for (const i of [0, 6, 48]) st.c[i].sand = 1; for (const [i, v] of [[24, a], [25, b]]) st.c[i].p = v === 'p' ? { i: 9000, k: -1, s: 'p' } : { ...st.c[i].p, s: v }; const r = E.swap(st, lv, 24, 25); assert.ok(r.ok && full(st)); return [r, st]; };
  let [st, lv] = board(['abcde', 'aacbd', 'cdaed', 'dcbce'], { goal: { sand: 1 } }); st.c[5].p.s = 'k'; for (const i of [4, 14, 19]) st.c[i].sand = 1;
  const s = first(E.swap(st, lv, 7, 12)), fx = s.fx.find(f => f.f === 'k'); assert.deepEqual([...fx.to].sort((a, b) => a - b), [4, 14, 19], 'all three on the sand'); assert.equal(s.sand.length, 3);
  assert.equal(first(go('k', 'k')[0]).fx[0].to.length, 8); assert.equal(first(go('k', 'k')[0]).gone.length, 10);
  assert.equal(first(go('k', 'o')[0]).fx.filter(f => f.f === 'o').length, 3); assert.equal(first(go('h', 'k')[0]).fx.filter(f => 'hv'.includes(f.f)).length, 3);
  const [t] = go('p', 'k'); assert.ok(t.steps[0].at.every(q => q.s === 'k'));
});
test('combinations: two tides, tide and bubble, two bubbles, pearl and tide, two pearls', () => {
  const rows = ['abcdefa', 'cdefabc', 'efabcde', 'bcdefab', 'defabcd', 'fabcdef', 'abcdefb'];
  const go = (s, q) => { const [st, lv] = board(rows); for (const [i, v] of [[24, s], [25, q]]) st.c[i].p = v === 'p' ? { i: 9000 + i, k: -1, s: 'p' } : { ...st.c[i].p, s: v }; const r = E.swap(st, lv, 24, 25); assert.ok(r.ok && full(st)); return [r, st]; };
  assert.equal(first(go('h', 'v')[0]).gone.length, 13);          // a row and a column share one place
  assert.equal(first(go('h', 'o')[0]).gone.length, 3 * 7 + 3 * 7 - 9);
  assert.ok(go('o', 'o')[0].steps.flatMap(s => s.fx || []).filter(f => f.r === 2).length >= 2);
  const [t] = go('p', 'h'); assert.equal(t.steps[0].t, 'turn'); assert.ok(first(t).fx.some(f => f.f === 'h' || f.f === 'v'));
  assert.equal(new Set(first(go('p', 'p')[0]).gone.map(g => g.i)).size, 49);
});
test('sand washes away, deep sand twice; barnacles are knocked from beside; kelp frees the piece and keeps it', () => {
  let [st, lv] = board(['abcd', 'aacb', 'cdad', 'dcbc']); st.c[4].sand = 1; st.c[5].sand = 2; st.c[0].rock = 2; st.c[0].p = null; st.c[1].rock = 1; st.c[1].p = null; st.c[6].net = 0;
  let r = first(E.swap(st, lv, 6, 10));
  assert.deepEqual(r.sand.map(q => [q.i, q.n]).sort(), [[4, 0], [5, 1]]); assert.deepEqual(r.rocks.map(q => [q.i, q.n]).sort(), [[0, 1], [1, 0]]);
  [st, lv] = board(['abcd', 'aacb', 'cdad', 'dcbc']); st.c[4].net = 1; const id = st.c[4].p.i;
  assert.equal(E.swap(st, lv, 4, 8).ok, false, 'kelp holds it');
  r = first(E.swap(st, lv, 6, 10)); assert.deepEqual(r.nets, [4]); assert.ok(!r.gone.some(g => g.id === id)); 
});
test('a bottle that reaches the shore is counted and leaves; blasts do not touch it', () => {
  const [st, lv] = board(['abcd', 'aacb', 'cdad', 'dcbc'], { goal: { bottle: 1 } }); st.toCome = 0;
  st.c[12].p = { i: 7000, k: -2, s: 0, b: 1 }; E.swap(st, lv, 6, 10);
  assert.equal(st.got.bottle, 1); assert.equal(st.over, 'won'); assert.ok(!st.c.some(c => c.p?.b));
});
test('pieces slide in from the side under a barnacle', () => {
  const [st] = board(['abcd', 'cdab', 'abcd', 'cdab']); st.c[5].rock = 2; st.c[5].p = null; st.c[9].p = null; st.c[13].p = null;
  E.settle(st, []); assert.ok(full(st));
});
test('no move left: the board is stirred until there is one, and no line is made for free', () => {
  const [st] = board(['abcd', 'cdab', 'abcd', 'cdab'].map(r => r)), before = st.c.map(c => c.p.i).sort();
  assert.equal(E.moves(st).length, 0); const steps = []; E.shuffle(st, steps);
  assert.ok(E.moves(st).length); assert.equal(E.groups(st).length, 0); assert.deepEqual(st.c.map(c => c.p.i).sort(), before);
});
test('the end: goals met wins at once, moves used up loses, the spring tide spends every move left', () => {
  const lv = LEVELS[0]; let st = E.start(lv, 3); st.score = 1e5; let m = E.moves(st)[0]; E.swap(st, lv, m.a, m.b);
  assert.equal(st.over, 'won'); const s0 = st.score, left = st.moves; E.finale(st); assert.equal(st.moves, 0); assert.ok(st.score >= s0 + left * E.PTS.move);
  st = E.start(LEVELS[1], 3); st.moves = 1; m = E.moves(st)[0]; E.swap(st, LEVELS[1], m.a, m.b); assert.equal(st.over, 'lost'); assert.equal(E.swap(st, LEVELS[1], m.a, m.b).ok, false);
});
test('the end: a helper that is full goes off once by itself, before the moves left over; one that is not full does nothing', () => {
  for (const id of [1, 9, 21, 29, 34, 38, 39, 101, 105, 106, 107, 108]) for (const spare of [0, 4]) for (const [gold, swim] of [[0, 0], [49, 69], [50, 0], [0, 70], [50, 70]]) for (let seed = 1; seed <= 6; seed++) {
    const st = E.start(byId(id), seed), at = `level ${id}, ${spare} moves, wave ${gold}, bubbles ${swim}, seed ${seed}`; st.over = 'won'; st.moves = spare; st.charge = { swim, gold };
    const s0 = st.score, steps = E.finale(st), fired = steps.filter(s => s.t === 'power').map(s => s.p), want = [...(swim === 70 ? ['swim'] : []), ...(gold === 50 ? ['gold'] : [])];
    assert.deepEqual(fired, want, at); assert.deepEqual(st.charge, { swim: swim === 70 ? 0 : swim, gold: gold === 50 ? 0 : gold }, at + ': nothing fills again');
    assert.equal(steps.filter(s => s.t === 'drift').length, swim === 70 ? 1 : 0, at); assert.equal(steps.filter(s => s.fx?.some(f => f.f === 'rip')).length, gold === 50 ? 1 : 0, at);
    const turn = steps.findIndex(s => s.t === 'turn'); assert.equal(turn >= 0, spare > 0, at); if (turn >= 0) assert.ok(steps.findLastIndex(s => s.t === 'power') < turn, at + ': helpers first');
    assert.equal(st.score - s0, steps.reduce((a, s) => a + (s.pts || 0), 0), at + ': every point is in a step that is shown'); if (want.length) assert.ok(st.score > s0, at);
    assert.equal(st.moves, 0); assert.ok(full(st), at); assert.ok(!st.c.some(c => c.p?.s), at + ': no special is left'); assert.equal(steps.filter(s => s.open).length, want.length || spare ? 1 : 0, at);
  }
});
test('a boss: pieces hit it, the weak spot three times as hard, sand shields it, it strikes on time', () => {
  const lv = byId(101); let st = E.start(lv, 5);
  for (let n = 1; n <= 8 && !st.over; n++) {
    const m = E.moves(st)[0], was = structuredClone(st), r = E.swap(st, lv, m.a, m.b), dmg = r.steps.reduce((a, s) => a + (s.dmg || 0), 0), strike = r.steps.find(s => s.t === 'strike');
    assert.ok(dmg >= 3); assert.equal(st.got.boss, was.got.boss + dmg); assert.equal(!!strike, was.boss.wait === 1 && !st.over);
    const plain = r.steps.flatMap(s => s.gone || []).reduce((a, g) => a + (g.k < 0 ? 0 : g.k === was.boss.weak ? 3 : 1), 0); assert.equal(dmg, plain, 'no sand on this board');
    if (strike) { assert.ok(strike.weak !== was.boss.weak && strike.nets.length === 2); assert.equal(st.boss.wait, lv.boss.every); }
  }
  const [b, l] = board(['aabd', 'cdac', 'bdcb', 'cbdc'], { goal: { boss: 99 } }); b.boss = { weak: 5, wait: 9 }; for (const c of b.c) c.sand = 2; E.swap(b, l, 2, 6);
  assert.equal(b.c.some(c => c.sand < 2), true); const dry = b.got.boss; assert.ok(dry >= 0 && dry < 3, 'the first line was all on sand');
});
// a battle on a quiet board, with two pieces of our choice in the middle
const duel = (s, q, opt = {}) => {
  const [st, lv] = board(['abcdefa', 'cdefabc', 'efabcde', 'bcdefab', 'defabcd', 'fabcdef', 'abcdefb'], { goal: { boss: 9999 }, boss: { every: 9, strike: { net: 1 } }, ...opt });
  if (lv.boss) st.boss = { weak: 0, wait: 9 };
  for (const [i, v] of [[24, s], [25, q]]) st.c[i].p = v === 'p' ? { i: 9000 + i, k: -1, s: 'p' } : { ...st.c[i].p, s: v };
  return [st, lv];
};
const PAIRS = [['h', 'v', 24], ['h', 'k', 28], ['k', 'k', 32], ['v', 'o', 36], ['o', 'k', 40], ['o', 'o', 48], ['p', 'h', 92], ['k', 'p', 96], ['p', 'o', 104], ['p', 'p', 160]];
test('in a battle two specials swapped with each other hit once more, the harder the rarer they are', () => {
  for (const [s, q, hit] of PAIRS) {
    const [st, lv] = duel(s, q), r = E.swap(st, lv, 24, 25), c = first(r), all = r.steps.reduce((n, x) => n + (x.dmg || 0), 0), name = s + q;
    assert.ok(r.ok, name); assert.equal(c.hit, hit, name); assert.equal(st.got.boss, all, name + ': the health loses what the steps say');
    const own = c.dmg - hit - c.gone.reduce((n, g) => n + (g.k < 0 ? 0 : g.k === 0 ? 3 : 1), 0), armed = c.made.filter(m => m.k === -3).length; assert.ok(own >= armed && own <= armed * 3, name + ': on top of the pieces, and of a bubble that waits for its second burst'); assert.equal(r.steps.filter(x => x.hit).length, 1, name + ': once');
    const [d, l] = duel(q, s); E.swap(d, l, 24, 25); assert.ok(d.got.boss >= hit, name + ': the other way round too');
  }
  assert.deepEqual(PAIRS.map(p => p[2]), PAIRS.map(p => p[2]).sort((a, b) => a - b));
  for (const [s, q] of [['p', 0], [0, 'p']]) { const [st, lv] = duel(s, q), r = E.swap(st, lv, 24, 25); assert.ok(r.ok); assert.ok(r.steps.every(x => !x.hit), 'a pearl with a plain piece is no pair'); }
  const [st, lv] = duel('o', 'o', { boss: undefined, goal: { score: 1e9 } }), r = E.swap(st, lv, 24, 25); assert.ok(r.ok && r.steps.every(x => !x.hit && !x.dmg), 'only in a battle');
});
test('in a battle the hint knows how hard a pair hits; elsewhere it judges as before', () => {
  const v = (s, q, o) => { const [st] = duel(s, q, o); return E.moves(st).find(m => m.a === 24 && m.b === 25).v; }, all = PAIRS.map(([s, q]) => v(s, q));
  for (let i = 1; i < all.length; i++) assert.ok(all[i] > all[i - 1], PAIRS[i].join());
  assert.ok(all[0] > v('p', 0), 'any pair before a pearl with a plain piece'); assert.ok(all[0] > 7, 'and before any line');
  const calm = { boss: undefined, goal: { score: 1e9 } }; assert.deepEqual([v('h', 'v', calm), v('o', 'o', calm), v('p', 'o', calm), v('p', 'p', calm)], [9, 9, 11, 12]);
});
test('a battle saved half way carries on with the same hits', () => {
  const [st, lv] = duel('o', 'o'); st.got.boss = 300; const back = JSON.parse(JSON.stringify(st)), a = E.swap(st, lv, 24, 25), b = E.swap(back, lv, 24, 25);
  assert.equal(first(b).hit, 48); assert.deepEqual(b, a); assert.deepEqual(back, st); assert.ok(st.got.boss >= 348);
});
test('helpers: only when full, then they change the board at once and spend no move', () => {
  const lv = byId(2);
  for (const p of ['swim', 'gold']) {
    const st = E.start(lv, 7); st.charge[p] = E.POWER[p].need - 1; assert.equal(E.usePower(st, lv, p).ok, false, p + ' not yet');
    st.charge[p]++; const moves = st.moves, r = E.usePower(st, lv, p);
    assert.equal(r.ok, true); assert.equal(st.charge[p], 0); assert.equal(st.moves, moves, p + ' spends no move'); assert.equal(E.usePower(st, lv, p).ok, false, p + ' empty again');
    assert.ok(full(st), p + ' leaves a full board'); assert.equal(E.groups(st).length, 0, p + ' leaves no line standing');
  }
  const st = E.start(lv, 7); st.charge.swim = 70; const r = E.usePower(st, lv, 'swim'), d = r.steps.find(s => s.t === 'drift');
  assert.equal(d.at.length, 3, 'Bubble drift: three bubbles'); d.at.forEach(q => assert.equal(st.c[q.i].p.s, 'o'));
  d.at.forEach((q, n) => d.at.slice(n + 1).forEach(o => { const [a, b] = E.xy(st, q.i), [c, e] = E.xy(st, o.i); assert.ok(Math.abs(a - c) + Math.abs(b - e) > 2, 'apart'); }));
  const [b, l] = board(['bcdb', 'dbcd', 'adad', 'cbdb'], { goal: { k: { 0: 9 } } }); b.charge.gold = 50;
  const rip = E.usePower(b, l, 'gold'), c = first(rip);
  assert.equal(c.fx[0].f, 'rip'); assert.equal(c.fx[0].y, 2, 'Rip current takes the row with the pieces the goal needs');
  assert.deepEqual(c.gone.map(g => g.i).sort((x, y) => x - y), [8, 9, 10, 11]); assert.ok(b.got.k[0] >= 2, 'they count for the goal'); assert.ok(b.score > 0);
});
test('a black hole turns the pieces around it one place clockwise after a move, and passes over what cannot move', () => {
  const lv = byId(21), ring = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]], h = E.holes(lv)[0]; let seen = 0, frozen = 0;
  assert.deepEqual(E.holes(lv).length, 1);
  for (let s = 1; s <= 30; s++) {
    const st = E.start(lv, s), [x, y] = E.xy(st, h), at = ring.map(([a, b]) => E.ix(st, x + a, y + b)); assert.equal(st.c[h].p, null);
    if (s % 2) { st.c[at[2]].net = 1; }
    const pos = new Map(st.c.flatMap((c, i) => c.p ? [[c.p.i, i]] : [])), m = E.moves(st)[0], a = st.c[m.a].p.i, b = st.c[m.b].p.i, r = E.swap(st, lv, m.a, m.b); pos.set(a, m.b); pos.set(b, m.a);
    let net = !!(s % 2);
    for (const q of r.steps) {
      if (q.t === 'spin') {
        const free = net ? at.filter(i => i !== at[2]) : at; assert.deepEqual(q.at.map(p => p.i).sort((a, b) => a - b), [...free].sort((a, b) => a - b));
        for (const p of q.at) assert.equal(p.i, free[(free.indexOf(pos.get(p.id)) + 1) % free.length]); seen++; if (net) frozen++; break;
      }
      if (q.nets?.length) net = false;
      q.gone?.forEach(g => pos.delete(g.id)); q.made?.forEach(g => pos.set(g.id, g.i)); q.paths?.forEach(p => { const e = p.p.at(-1); pos.set(p.id, E.ix(st, e[1], e[2])); });
    }
  }
  assert.equal(seen, 30); assert.ok(frozen > 3);
});
test('stars: one for the goals, more for points', () => { const l = LEVELS[4]; assert.deepEqual([0, l.stars[0] - 1, l.stars[0], l.stars[1]].map(s => E.stars(l, s)), [1, 1, 2, 3]); });
test('the steps of a move add up to the game: score, places and counts', () => {
  for (const lv of LEVELS) for (let s = 1; s <= 3; s++) {
    const st = E.start(lv, s * 77);
    while (!st.over) {
      const ms = E.moves(st), m = ms[(st.used * 7 + s) % ms.length], was = structuredClone(st), r = E.swap(st, lv, m.a, m.b);
      assert.ok(r.ok);
      assert.equal(was.score + r.steps.reduce((a, q) => a + (q.pts || 0), 0), st.score, lv.name);
      const pos = new Map(was.c.flatMap((c, i) => c.p ? [[c.p.i, i]] : [])); const a = was.c[m.a].p.i, b = was.c[m.b].p.i; pos.set(a, m.b); pos.set(b, m.a);
      for (const q of r.steps) { q.gone?.forEach(g => pos.delete(g.id)); q.got?.forEach(g => pos.delete(g.id)); if (q.t === 'strike') q.rocks.forEach(g => pos.delete(g.id)); q.made?.forEach(g => pos.set(g.id, g.i)); q.paths?.forEach(p => { const e = p.p.at(-1); pos.set(p.id, E.ix(st, e[1], e[2])); }); if (q.t === 'shuffle' || q.t === 'spin') q.at.forEach(g => pos.set(g.id, g.i)); }
      assert.deepEqual([...pos].sort((x, y) => x[0] - y[0]), st.c.flatMap((c, i) => c.p ? [[c.p.i, i]] : []).sort((x, y) => x[0] - y[0]), lv.name);
      assert.equal(E.groups(st).length, 0); assert.deepEqual(JSON.parse(JSON.stringify(st)), st, 'saves as JSON');
    }
  }
});
test('art: every picture is clean SVG; the page colours agree with the manifest', () => {
  const all = [0, 1, 2, 3, 4, 5].flatMap(k => ['', 'h', 'v', 'o', 'k'].map(s => Art.piece({ k, s }))).concat(Art.piece({ k: -1, s: 'p' }), Art.piece({ b: 1 }), Art.piece({ k: -3, s: 'O' }), Art.rock(1), Art.rock(2), Art.sand(1), Art.sand(2), Art.kelp(), Art.stone(), Art.star(1), Art.star(0), Art.score());
  const pics = () => [0, 1, 2, 3, 4, 5].flatMap(k => ['', 'h', 'v', 'o', 'k'].map(s => Art.piece({ k, s }))).concat(Art.rock(1), Art.rock(2), Art.sand(1), Art.sand(2), Art.kelp());
  Art.world(1); all.push(...pics(), Art.hole()); Art.world(0);
  assert.equal(new Set(all).size, all.length);
  for (const u of all) { const s = decodeURIComponent(u.split(',').slice(1).join(',')); assert.ok(!/undefined|NaN/.test(s)); for (const [, id] of s.matchAll(/url\(#(\w+)\)/g)) assert.ok(s.includes(`id="${id}"`), id); }
  const css = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8'), man = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url))), html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const nav = css.match(/--nav:(#\w+)/)[1]; assert.equal(man.theme_color, nav); assert.equal(man.background_color, nav); assert.ok(html.includes(`theme-color" content="${css.match(/--top:(#\w+)/)[1]}"`));
});

test('star doors: two far places are neighbours, each door leads to its own other half, and a swap through one is counted', () => {
  for (const id of [31, 32, 33, 34, 107]) for (let seed = 1; seed <= 12; seed++) {
    const lv = byId(id), st = E.start(lv, seed); assert.deepEqual(st.doors, E.doors(lv));
    if (lv.show) assert.ok(E.moves(st).some(m => m.door), 'where the doors are new, the first board has a move through them');
    for (let n = 0; n < 30 && !st.over; n++) {
      for (const [a, b] of st.doors) { assert.equal(E.through(st, a), b); assert.equal(E.through(st, b), a); assert.ok(!st.c[a].h && !st.c[b].h); assert.ok(!E.near(st, a).includes(b), 'two ways to one move would be odd'); }
      assert.equal(new Set(st.doors.flat()).size, st.doors.length * 2);
      const list = E.moves(st), m = list.find(q => q.door) || list[0], was = st.got.door, r = E.swap(st, lv, m.a, m.b); assert.ok(r.ok); assert.equal(st.got.door, was + (m.door ? 1 : 0));
      const hit = r.steps.find(q => q.t === 'strike'); if (hit) assert.deepEqual(hit.doors, st.doors, 'the page is told where they are');
    }
  }
  const lv = byId(34), st = E.start(lv, 3), [[a], [, d]] = st.doors; assert.ok(!E.swap(st, lv, a, d).ok, 'not into the other pair'); assert.equal(st.moves, lv.moves);
});

test('falling stars: the ring counts down, the star falls where it said, and it makes a nova, knocks a rock or melts frost', () => {
  for (const id of [36, 37, 38, 39, 108]) for (let seed = 1; seed <= 12; seed++) {
    const lv = byId(id), st = E.start(lv, seed); assert.equal(st.star.wait, lv.fall); assert.ok(st.c[st.star.at].p, 'it starts on a piece');
    for (let n = 0; n < 30 && !st.over; n++) {
      const was = { ...st.star }, m = E.moves(st)[0], r = E.swap(st, lv, m.a, m.b), fell = r.steps.filter(q => q.t === 'star');
      if (st.over === 'won' && !fell.length) break;
      assert.equal(fell.length, was.wait === 1 ? 1 : 0, 'exactly when the ring says');
      if (!fell.length) { assert.deepEqual(st.star, { at: was.at, wait: was.wait - 1 }); continue; }
      const q = fell[0]; assert.equal(q.i, was.at, 'exactly where the ring was'); assert.ok(q.made.length + q.rocks.length + q.nets.length <= 1); if (q.made.length) assert.equal(q.made[0].s, 'o');
      assert.notEqual(st.star.at, was.at); assert.equal(st.star.wait, lv.fall); assert.ok(!st.c[st.star.at].h); assert.ok(!st.doors?.flat().includes(st.star.at), 'never in a door');
      assert.ok(st.c.every(c => c.h || c.rock || c.p || st.c.some(x => x.rock || x.net)), 'no gap stays behind');
    }
  }
  const lv = byId(38), rock = (n, p) => { const st = E.start(lv, 4); st.star = { at: n, wait: 1 }; p?.(st); const m = E.moves(st).find(q => ![q.a, q.b].some(i => E.near(st, i).includes(n) || i === n)); const r = E.swap(st, lv, m.a, m.b); return [st, r.steps.find(q => q.t === 'star')]; };
  const [, hit] = rock(0); assert.deepEqual(hit.rocks.map(q => q.n), [0], 'a rock breaks'); assert.equal(hit.made.length, 0);
});
test('a nova counts once when it is set off, not again when it bursts the second time', () => {
  const lv = byId(36); for (let seed = 1; seed <= 20; seed++) { const st = E.start(lv, seed); let sum = 0; while (!st.over) { const m = E.moves(st)[0], r = E.swap(st, lv, m.a, m.b); for (const q of r.steps) { sum += q.nova || 0; } assert.equal(st.got.nova, sum, 'what the page counts is what the rules count'); } }
});

// the tug of war and the castle, both played beside the board
const walk = (id, seed, pick, see) => { const lv = byId(id), st = E.start(lv, seed); let n = 0; while (!st.over) { const l = E.moves(st), was = structuredClone(st), m = pick(l, n++), r = E.swap(st, lv, m.a, m.b); r.m = m; assert.ok(r.ok); see?.(was, st, r); } return st; };
const any = seed => (l, n) => l[(seed * 7 + n * 13) % l.length], clears = r => r.steps.filter(s => s.t === 'clear'), kinds = s => { const n = [0, 0, 0, 0, 0, 0]; s.gone.forEach(g => { if (g.k >= 0) n[g.k]++; }); return n; };
test('tug of war: your line pulls by its size, what falls into place one step, and the crab pulls back on time, never past the start', () => {
  const lv = byId(202); let back = 0, short = 0, sizes = new Set(), won = 0, fell = 0;
  for (let seed = 1; seed <= 120; seed++) walk(202, seed, seed % 4 ? any(seed) : l => l.sort((a, b) => b.v - a.v)[0], (was, st, r) => {
    let at = was.tug.at; for (const [i, s] of clears(r).entries()) { const n = kinds(s).reduce((a, b) => a + b, 0), all = n > 4 ? 3 : n > 3 ? 2 : n > 2 ? 1 : 0, want = i ? Math.min(all, 1) : all; fell += want < all; assert.equal(s.pull, Math.min(want, lv.tug.steps - at)); at += s.pull; sizes.add(want); }
    const b = r.steps.filter(s => s.t === 'back'), due = !st.over && was.tug.wait === 1; assert.equal(b.length, +due); if (due) { back++; if (b[0].by < lv.tug.back) short++; assert.equal(b[0].by, Math.min(at, lv.tug.back)); at -= b[0].by; }
    assert.equal(st.tug.at, at); assert.ok(at >= 0 && at <= lv.tug.steps); assert.equal(st.over, at === lv.tug.steps ? 'won' : st.moves ? '' : 'lost'); if (!st.over) assert.equal(st.tug.wait, due ? lv.tug.every : was.tug.wait - 1);
    assert.ok(full(st)); won += st.over === 'won'; assert.equal(st.c.filter(c => c.sand || c.rock || c.net).length, 0, 'nothing but pieces on the board');
  });
  assert.ok(back > 100 && short > 5 && won >= 1 && fell > 50 && sizes.size === 3 + sizes.has(0), [back, short, won, fell, [...sizes]].join());
});
test('the castle: three of a kind in your own line lay a storey on its tower, four or more two, what falls into place none; the wave takes the lowest from the first unfinished tower it reaches', () => {
  const lv = byId(10), Q = lv.build; let laid = 0, big = 0, idle = 0, fell = 0, took = 0, none = 0, past = 0, held = 0;
  for (let seed = 1; seed <= 160; seed++) walk(10, seed, seed % 2 ? any(seed) : l => l.sort((a, b) => b.v - a.v)[0], (was, st, r) => {
    const up = [...was.build.up], all = clears(r), first = all.find(s => s.gone.length + s.made.length); assert.ok(all.every(s => s === first || !s.lay));
    const n = kinds(first), lay = Q.kinds.flatMap((k, i) => Array(Math.min(Q.storeys - up[i], n[k] > 3 ? 2 : n[k] > 2 ? 1 : 0)).fill(i)); assert.deepEqual(first.lay, lay); lay.forEach(i => up[i]++); laid += lay.length; big += lay.length > 1; idle += !lay.length;
    fell += all.some(s => s !== first && Q.kinds.some((k, i) => kinds(s)[k] >= 3 && up[i] < Q.storeys));
    const w = r.steps.filter(s => s.t === 'wave'), due = !st.over && was.build.wait === 1; assert.equal(w.length, +due); assert.ok(!due || r.steps.at(-1).t === 'wave' || r.steps.at(-1).t === 'shuffle', 'after everything has fallen');
    if (due) { let i = 2; while (i >= 0 && (up[i] === 0 || up[i] >= Q.storeys)) { up[i] ? held++ : 0; i--; } past += i >= 0 && i < 2; assert.equal(w[0].i, i, 'the first one from the sea that is begun and not finished'); assert.equal(w[0].by, i < 0 ? 0 : Q.back); if (i >= 0) { up[i] -= Q.back; took++; } else none++; assert.deepEqual(w[0].up, up); assert.equal(st.build.wait, Q.every); }
    else if (!st.over) assert.equal(st.build.wait, was.build.wait - 1);
    assert.deepEqual(st.build.up, up); assert.equal(st.over, up.every(v => v >= Q.storeys) ? 'won' : st.moves ? '' : 'lost'); assert.ok(full(st)); assert.equal(st.c.filter(c => c.sand || c.rock || c.net).length, 0, 'nothing but pieces on the board');
  });
  assert.ok(laid > 600 && big > 60 && idle > 100 && fell > 50 && took > 150 && none > 10 && past > 40 && held > 20, [laid, big, idle, fell, took, none, past, held].join());
});
test('beside the board: the last move ends it without the crab or the wave, and what is left is what the card says', () => {
  for (const id of [202, 10]) {
    const lv = byId(id), st = E.start(lv, 3); st.moves = 1; if (st.tug) { st.tug.wait = 1; st.tug.at = 6; } else { st.build.wait = 1; st.build.up = [1, 1, 1]; }
    const m = E.moves(st)[0], r = E.swap(st, lv, m.a, m.b); assert.equal(st.over, 'lost'); assert.ok(!r.steps.some(s => ['back', 'wave'].includes(s.t))); const [g] = E.left(st, lv); assert.equal(g.left, st.tug ? lv.tug.steps - st.tug.at : 12 - st.build.up.reduce((a, n) => a + n, 0)); if (st.build) assert.deepEqual(g.parts, st.build.up.map(n => 4 - n)); assert.equal(E.met(st, lv), false);
  }
});
test('beside the board: the powers spend no move and no time, and Rip current pulls and builds like a line of your own', () => {
  let built = 0, can = 0, pulled = 0;
  for (let seed = 1; seed <= 60; seed++) for (const id of [202, 10]) for (const p of ['swim', 'gold']) {
    const lv = byId(id), st = E.start(lv, seed); st.charge[p] = E.POWER[p].need; const was = structuredClone(st), r = E.usePower(st, lv, p), q = st.tug || st.build, o = was.tug || was.build; assert.ok(r.ok); assert.equal(st.moves, was.moves); assert.equal(q.wait, o.wait); assert.ok(!r.steps.some(s => ['back', 'wave'].includes(s.t)));
    if (p === 'swim') { assert.deepEqual(q, o, 'bubbles do nothing until they are set off'); continue; }
    if (st.tug) { assert.ok(st.tug.at >= 3); pulled++; continue; }
    const rows = [...Array(was.H).keys()].map(y => { const n = [0, 0, 0, 0, 0, 0]; for (let x = 0; x < was.W; x++) { const c = was.c[y * was.W + x]; if (c.p?.k >= 0) n[c.p.k]++; } return lv.build.kinds.some(k => n[k] >= 3); });
    if (rows.some(Boolean)) { can++; assert.ok(st.build.up.some(n => n), 'it takes a row that builds when there is one'); } built += st.build.up.some(n => n);
  }
  assert.ok(can > 40 && built >= can && pulled === 60, [can, built, pulled].join());
});
test('beside the board: the hint shows a move that builds when there is one, and the longest pull in the tug of war', () => {
  let n = 0;
  for (let seed = 1; seed <= 60; seed++) walk(10, seed, any(seed), was => {
    const lv = byId(10), worth = q => { const s = structuredClone(was); [s.c[q.a].p, s.c[q.b].p] = [s.c[q.b].p, s.c[q.a].p]; const k = kinds({ gone: [...new Set(E.groups(s).flatMap(g => [...g.cells]))].map(i => ({ k: s.c[i].p.k })) }); return lv.build.kinds.some((d, i) => k[d] >= 3 && was.build.up[i] < lv.build.storeys); };
    const l = E.moves(was).sort((a, b) => b.v - a.v), two = was.c[l[0].a].p.s && was.c[l[0].b].p.s || [was.c[l[0].a].p.s, was.c[l[0].b].p.s].includes('p'); if (!two && l.some(worth)) { n++; assert.ok(worth(l[0]), 'seed ' + seed); }
  });
  assert.ok(n > 300, n);
});
test('the numbers players see count every stone, and the mini, the medium one and the bosses do not show theirs', () => {
  assert.deepEqual(LEVELS.filter(l => l.area < 2).map(l => l.label), [1, 2, 3, 4, 0, 0, 0, 8, 9, 10, 11, 0, 0, 0].map(n => n ? 'Level ' + n : '')); LEVELS.forEach((l, i) => assert.equal(l.label, l.boss || l.tug || l.build || l.side ? '' : 'Level ' + (i + 1)));
});

// what is played beside the board by the rules of js/side.js
const beside = LEVELS.filter(l => l.side), Side = E.Side;
test('beside the board: every stage goes on by its own rule only, says what happened, and ends the level when it is done', () => {
  for (const lv of beside) {
    const R = Side[lv.side.rule], need = R.need(lv.side); let won = 0, did = 0;
    for (let seed = 1; seed <= 60; seed++) walk(lv.id, seed, seed % 2 ? any(seed) : l => l.sort((a, b) => b.v - a.v)[0], (was, st, r) => {
      const all = clears(r).filter(s => s.gone.length + s.made.length); assert.ok(all.length && all.every((s, i) => s.first === !i && Array.isArray(s.side))); did += all.some(s => s.side.length);
      const mid = all.at(-1).stands, back = r.steps.filter(s => s.t === 'side'); assert.ok(back.length <= 1); assert.deepEqual(st.side, back.length ? back[0].side : lv.side.quiet || st.over || !R.after ? mid : st.side, lv.name);
      const now = R.have(st.side, lv.side), [g] = E.left(st, lv); assert.ok(now >= 0 && now <= need); assert.equal(g.left, need - now); assert.equal(st.over, now >= need ? 'won' : st.moves ? '' : 'lost'); if (st.over) assert.equal(back.length, 0, 'a move that ends it brings nothing against the player'); won += st.over === 'won';
      assert.ok(full(st)); assert.equal(st.c.filter(c => c.sand || c.rock || c.net).length, 0, 'nothing but pieces on the board');
      if (!st.over) assert.deepEqual({ ...R.start(lv.side, () => 0), ...R.mend(st.side, lv.side) }, st.side, 'what is saved comes back as it was');
    });
    assert.ok(won > 5 && did > 80, [lv.name, won, did].join());
    for (const bad of [null, {}, { at: -1 }, { at: 1e9, seq: ['x'] }, 7]) { const s = { ...R.start(lv.side, () => 0) }, m = R.mend(bad, lv.side); for (const k in m) if (m[k] !== null) s[k] = m[k]; assert.ok(R.have(s, lv.side) < need, lv.name + ': a damaged one is not won'); }
  }
});
test('beside the board: the hint shows a move that helps there when there is one', () => {
  for (const lv of beside) { const R = Side[lv.side.rule]; let n = 0, ok = 0; for (let seed = 1; seed <= 12; seed++) walk(lv.id, seed, any(seed), was => { const gain = m => { const s = structuredClone(was), x = E.swap(s, lv, m.a, m.b), q = clears(x).find(s => s.first); return R.have(q.stands, lv.side) - R.have(was.side, lv.side); }, l = E.moves(was).sort((a, b) => b.v - a.v); if (l.some(m => gain(m) > 0)) { n++; ok += gain(l[0]) > 0; } }); assert.ok(n > 40 && ok / n > .85, [lv.name, n, ok].join()); }
});
const doing = (rule, q, ...lines) => { const s = Side[rule].start(q, () => 0), out = lines.map(c => Side[rule].line(s, q, { n: {}, all: 3, own: true, made: 0, big: 0, pair: false, gone: [], W: 8, ...c }).length); return [s, out]; };
test('the lamps: three of the piece in the bright one, in a line of your own; what falls lights none', () => {
  const q = { n: 3, own: 1, kinds: [0, 1, 2] }, s = Side.lamps.start(q, () => 0); assert.ok(s.seq.every((k, i) => k !== s.seq[i - 1]), 'never the same twice in a row');
  const [a, b, c] = s.seq; assert.deepEqual(doing('lamps', q, { n: { [b]: 5 } }, { n: { [a]: 2 } }, { n: { [a]: 3 }, own: false }, { n: { [a]: 3 } }, { n: { [b]: 3, [c]: 4 } })[1], [0, 0, 0, 1, 2]);
});
test('left, right and middle: the middle column goes to the side that has less, and so does a line that lies as much on one side as on the other', () => {
  const q = { n: 12, tip: 2 }, line = (...xs) => ({ W: 7, all: xs.length, gone: xs.map(x => ({ i: 7 + x, k: 1 })) }), to = (s, ...xs) => Side.raft.line({ ...s }, q, line(...xs))[0]?.side;
  for (const [l, r, side] of [[0, 0, 'l'], [3, 2, 'r'], [2, 3, 'l'], [12, 11, 'r'], [11, 12, 'l']]) { assert.equal(Side.raft.low({ l, r }), side); assert.equal(to({ l, r }, 3, 3, 3), side, 'a line down in the middle'); assert.equal(to({ l, r }, 2, 3, 4), side, 'a line across the middle'); }
  assert.equal(to({ l: 3, r: 2 }, 1, 2, 3), 'l'); assert.equal(to({ l: 2, r: 3 }, 3, 4, 5), 'r'); assert.equal(to({ l: 5, r: 5 }, 2, 3, 4, 5), 'r');
  for (const lv of beside.filter(l => l.side.rule === 'raft')) assert.equal(lv.map.filter(r => r[3] === '#').length, 1, lv.name + ': a gap over or under the middle column');
});
test('all that is played beside the board or against a guardian stands on seven columns and six rows', () => {
  const l = LEVELS.filter(l => l.boss || l.side || l.tug || l.build); assert.equal(l.length, 24); for (const lv of l) { assert.equal(lv.map.length, 6, lv.name); for (const r of lv.map) { assert.equal(r.length, 7, lv.name); assert.equal([...r].map(c => c === '#').join(), [...r].reverse().map(c => c === '#').join(), lv.name + ': the same on both sides'); } }
});
test('the cage: every four or more break one bar, two specials swapped two, and never more than there are', () => {
  assert.deepEqual(doing('bars', { n: 4 }, {}, { made: 1 }, { made: 1, own: false }, { pair: true }, { made: 1 })[1], [0, 1, 1, 2, 0]);
});
test('the beacon: after every third move the black hole takes the lowest floor of the nearest unfinished tower; a finished one holds', () => {
  const q = { of: [3, 3, 1], every: 3 }, R = Side.beacon, after = (has, n = 3) => { const s = { has: [...has], wait: 3 }; let last; for (let i = 0; i < n; i++) last = R.after(s, q); return [last?.k, s.has.join(''), s.wait]; };
  assert.deepEqual(after([2, 2, 0], 2), [undefined, '220', 1], 'not before the third move'); assert.deepEqual(after([2, 2, 0]), [0, '120', 3]); assert.deepEqual(after([3, 2, 0]), [1, '310', 3], 'the finished blocks hold'); assert.deepEqual(after([0, 1, 1]), [1, '001', 3]); assert.deepEqual(after([3, 3, 0]), [-1, '330', 3], 'nothing to take'); assert.deepEqual(after([3, 0, 1]), [-1, '301', 3]);
});
test('the runway: two lights wait at the same time for different pieces, and either can come first', () => {
  const q = { n: 5, kinds: [0, 1, 2, 3, 4] }, R = Side.runway; for (let g = 1; g < 60; g++) { let r = g; const dice = n => (r = r * 7919 % 10007) % n, s = R.start(q, dice), c = (k, o) => ({ n: { [k]: 3 }, all: 3, own: true, made: 0, big: 0, pair: false, gone: [], W: 8, ...o }); assert.equal(s.want.length, 2);
    for (let n = 0; n < q.n; n++) { const [a, b] = s.want; assert.ok(!b || a[1] !== b[1] && a[0] < b[0], 'two pieces, two lights'); assert.equal(s.want.length, Math.min(2, q.n - n)); assert.ok(s.want.every(w => !s.lit[w[0]])); const w = b && g % 2 ? b : a, none = q.kinds.find(k => !s.want.some(v => v[1] === k)); assert.deepEqual(R.line(s, q, c(none)), []); assert.deepEqual(R.line(s, q, c(w[1], { own: false })), [], 'what falls lights none'); const out = R.line(s, q, c(w[1])); assert.equal(out.length, 1); assert.equal(out[0].lamp, w[0]); assert.equal(s.lit[w[0]], 1); if (b && w === b) assert.ok(s.want.some(v => v[0] === a[0] && v[1] === a[1]), 'the other one goes on waiting'); const back = R.mend(JSON.parse(JSON.stringify(s)), q); if (s.at < q.n) assert.deepEqual(back, s, 'a saved game comes back as it was'); } assert.equal(R.have(s), q.n); assert.deepEqual(s.want, []); }
  const s = R.start(q, () => 0), [a, b] = s.want; assert.equal(R.line(s, q, { n: { [a[1]]: 3, [b[1]]: 3 }, all: 6, own: true }).length, 2, 'both at once');
});
test('the sail: the piece on the star pushes three times as hard, every second move it pulls back and shows another one', () => {
  const q = { n: 40, every: 2, back: 10, kinds: [0, 1, 2, 3, 4] }, R = Side.sail, s = R.start(q, () => 0), c = o => ({ n: {}, all: 3, own: true, made: 0, big: 0, pair: false, gone: [], W: 8, ...o }), [a, b] = s.seq;
  assert.ok(s.seq.every((k, i) => k !== s.seq[(i + 1) % s.seq.length]), 'never the same twice in a row, not even when it starts over');
  assert.deepEqual(R.line(s, q, c({ n: { [b]: 3 } })), [{ by: 3, at: 3, hot: 0 }]); assert.deepEqual(R.line(s, q, c({ n: { [a]: 3 }, own: false })), [], 'what falls does not push');
  assert.equal(R.after(s, q), undefined); assert.deepEqual(R.after(s, q), { by: 3, at: 0, turn: 1 }, 'not further back than the start');
  assert.deepEqual(R.line(s, q, c({ n: { [b]: 4 }, all: 4 })), [{ by: 12, at: 12, hot: 4 }]); R.after(s, q); assert.deepEqual(R.after(s, q), { by: 10, at: 2, turn: 2 });
  s.at = 38; assert.deepEqual(R.line(s, q, c({ n: { [s.seq[2]]: 5 }, all: 5 })), [{ by: 2, at: 40, hot: 5 }], 'not past the gate'); assert.deepEqual(R.line(s, q, c()), []);
});
test('the beacon: three lay a block, four a room, five or a corner bring the light; what is done brings the next smaller one', () => {
  const q = { of: [2, 2, 1], every: 3 }, go = (...l) => { const [s, out] = doing('beacon', q, ...l); return [s.has.join(''), out.join('')]; };
  assert.deepEqual(go({}, { made: 1, all: 4 }, { made: 1, big: 1, all: 5 }), ['111', '111']); assert.deepEqual(go({ own: false }, { own: false, made: 1 }), ['000', '00'], 'only your own lines build');
  assert.deepEqual(go({ made: 1, big: 1 }, { made: 1, big: 1 }, { made: 1, big: 1 }, { made: 1, big: 1 }), ['121', '1111']); assert.deepEqual(go({}, {}, {}), ['200', '110'], 'a line of three brings no room'); assert.deepEqual(go({ pair: true, all: 9 }), ['011', '2']);
});
