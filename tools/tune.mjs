// Lets a bot play every level and reports how often it wins and what it scores. It is how moves and stars were set.
//   npm run tune            40 games per level          npm run tune -- 100 7 12     100 games of levels 7 to 12
// The bot looks one move ahead and cannot see what will fall in. It never gets tired and never misses a line, so read
// its win rate as a rough estimate for a careful player, not as a measurement of people.
import { createRequire } from 'node:module';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { Engine: E } = require('../js/engine.js'), { LEVELS, byId } = require('../js/levels.js');

export function botMove(st, lv, salt, smart = true, may = null) {   // may: which moves it looks at, if it has any of those
  if (smart) for (const p in E.POWER) E.usePower(st, lv, p);   // a helper is used as soon as it is full
  if (st.over) return null;
  let list = E.moves(st).sort((a, b) => b.v - a.v);
  if (may && list.some(may)) list = list.filter(may);
  if (!smart) return list[Math.floor((Math.sin(salt * 12.9898) * 43758.5453 % 1 + 1) % 1 * list.length)];
  const cand = list.length > 14 ? [...list.slice(0, 8), ...list.slice(8).filter((_, i) => (i + salt) % 2 === 0).slice(0, 8)] : list;
  const val = s => {
    let v = 0;
    for (const g of E.left(s, lv)) v -= 100 * g.left / g.n + (g.left ? 5 : 0);
    if (s.build) { const b = s.build, up = b.up[b.aim]; v += b.up.filter(n => n >= b.high).length * 12 - (up > 0 && up < b.high ? (b.wait === 1 ? 25 : 8) : 0); }   // what the wave is about to take
    if (s.build) { const b = s.build, up = b.up[b.aim]; v += b.up.filter(n => n >= b.high).length * 12 - (up > 0 && up < b.high ? (b.wait === 1 ? 25 : 8) : 0); }   // what the wave is about to take
    for (const c of s.c) { if (c.p && c.p.s) v += c.p.s === 'p' ? 5 : c.p.s === 'o' ? 3 : 2; if (c.rock) v -= c.rock * .8; if (c.net) v -= .8; }
    if (s.fuel) v += s.fuel.reduce((a, n) => a + n, 0) / E.TANK * (lv.goal.lift ? 80 / lv.goal.lift : 6);
    if (lv.goal.door) for (const m of E.moves(s)) if (m.door) v += 40 / lv.goal.door;   // a move through a door is within reach
    if (lv.goal.nova) v += 25 / lv.goal.nova * s.c.filter(c => c.p?.s === 'o').length;   // a nova that waits to be set off
    if (lv.goal.bottle) s.c.forEach((c, i) => { if (c.p && c.p.b) v += 22 / s.H / lv.goal.bottle * E.xy(s, i)[1]; });
    return v;
  };
  let best = null, bv = -1e9;
  for (const m of cand) {
    const s = structuredClone(st); s.r = (salt * 7919 + m.a * 31 + m.b) | 0;   // its own dice: no peeking at the real ones
    E.swap(s, lv, m.a, m.b);
    const v = val(s) + m.v * .2;
    if (v > bv) { bv = v; best = m; }
  }
  return best;
}
export function play(lv, seed, smart = true) {
  const st = E.start(lv, seed);
  while (!st.over) { const m = botMove(st, lv, seed * 131 + st.used, smart); if (!m) break; if (!E.swap(st, lv, m.a, m.b).ok) throw new Error('bot made a bad move'); }
  const spare = st.moves;
  if (st.over === 'won') E.finale(st);
  return { won: st.over === 'won', spare, score: st.score, st };
}

function report(lv, n) {
  const r = Array.from({ length: n }, (_, i) => play(lv, i + 1)), w = r.filter(x => x.won), sc = w.map(x => x.score).sort((x, y) => x - y);
  const q = p => sc[Math.floor(sc.length * p)] ?? '-', rw = Array.from({ length: n }, (_, i) => play(lv, i + 1, false)).filter(x => x.won).length;
  return `${String(lv.id).padStart(2)} ${lv.name.padEnd(18)} ${String(lv.moves).padStart(5)} ${String(Math.round(100 * w.length / n)).padStart(8)}% ${(w.reduce((s, x) => s + x.spare, 0) / (w.length || 1)).toFixed(1).padStart(6)} ${String(Math.round(100 * rw / n)).padStart(12)}% ${String(q(.3)).padStart(22)} ${String(q(.5)).padStart(7)} ${String(q(.75)).padStart(6)}`;
}
const wins = (lv, n) => Array.from({ length: n }, (_, i) => play(lv, 500 + i)).filter(r => r.won).length;
export { LEVELS, byId };
export async function overLevels(job, ids, n) {   // one level per worker at a time, leaving some of the computer free
  const todo = [...ids], out = {};
  await Promise.all(Array.from({ length: Math.min(todo.length, Math.max(1, availableParallelism() >> 1)) }, () => new Promise((res, rej) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { tune: true } });
    const next = () => { const id = todo.shift(); if (id) w.postMessage({ id, n, job }); else { w.terminate(); res(); } };
    w.on('message', m => { out[m.id] = m.r; next(); }); w.on('error', rej); next();
  })));
  return out;
}
if (!isMainThread && workerData?.tune) parentPort.on('message', ({ id, n, job }) => parentPort.postMessage({ id, r: (job === 'wins' ? wins : report)(byId(id), n) }));
else if (process.argv[1]?.endsWith('tune.mjs')) {
  const [n = 40, a = 1, b = 999] = process.argv.slice(2).map(Number);
  const lines = await overLevels('report', LEVELS.map(l => l.id).filter(id => id >= a && id <= b), n);
  console.log('level                 moves  bot wins  spare   random wins   score when won: 30%  median  75%');
  for (const l of Object.values(lines)) console.log(l);
}
