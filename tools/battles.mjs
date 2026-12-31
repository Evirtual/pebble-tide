// How often three kinds of computer player win each battle, so that a new one can be fitted to the others (see DETAILS.md, "How hard it should be").
//   npm run battles                              all battles, 200 games for each player
//   npm run battles -- 1000                      more games: with 1000 a rate is right to about 3 points, with 200 to about 7
//   npm run battles -- 400 103:500,520 108:680   these battles only, with other health values than the ones in js/levels.js
// They are computer players that look one move ahead. The numbers compare battles with each other, they do not foretell how often people win.
//   careful       looks at up to 16 moves and takes the best, the same player as in tune.mjs
//   casual        sees six moves at random and takes the best of them
//   never pairs   careful, but does not swap two specials with each other while there is another move
import { createRequire } from 'node:module';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { availableParallelism, setPriority } from 'node:os';
import { fileURLToPath } from 'node:url';
import { botMove } from './tune.mjs';
const require = createRequire(import.meta.url);
const { Engine: E } = require('../js/engine.js'), { LEVELS, byId } = require('../js/levels.js');

const dice = (a, b) => { let t = (a * 374761393 + b * 668265263) | 0; t = Math.imul(t ^ t >>> 13, 1274126177); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
function casual(st, lv, salt) {
  for (const p in E.POWER) E.usePower(st, lv, p);
  if (st.over) return null;
  const todo = s => E.left(s, lv).reduce((n, g) => n + g.left / g.n, 0), seen = E.moves(st).map((m, i) => [dice(salt, i), m]).sort((a, b) => a[0] - b[0]).slice(0, 6).map(x => x[1]);
  let best = null, top = -1;
  for (const m of seen) {
    const s = structuredClone(st); s.r = (salt * 7919 + m.a) | 0; const before = todo(s); E.swap(s, lv, m.a, m.b);
    const v = (before - todo(s)) * 20 + m.v * .3 + dice(salt, m.a + m.b) * .5;
    if (v > top) { top = v; best = m; }
  }
  return best || seen[0];
}
const PLAYERS = { careful: (st, lv, salt) => botMove(st, lv, salt), casual, 'never pairs': (st, lv, salt) => botMove(st, lv, salt, true, m => !E.pairHit(st.c[m.a].p, st.c[m.b].p)) };

export function battle(lv, who, seed) {
  const st = E.start(lv, seed);
  while (!st.over) { const m = PLAYERS[who](st, lv, seed * 131 + st.used); if (!m) break; E.swap(st, lv, m.a, m.b); }
  if (st.over !== 'won') return -1;
  E.finale(st); return st.score;
}

if (!isMainThread && workerData?.battles) parentPort.on('message', t => {
  const lv = { ...byId(t.id), goal: { boss: t.hp } };
  parentPort.postMessage({ ...t, scores: Array.from({ length: t.n }, (_, i) => battle(lv, t.who, 20000 + t.from + i)) });
});
else if (process.argv[1]?.endsWith('battles.mjs')) {
  setPriority(0, 10);   // the computer stays usable meanwhile
  const args = process.argv.slice(2), n = Number(args[0]) || 200, asked = args.filter(a => a.includes(':')).map(a => a.split(':'));
  const rows = asked.length ? asked.flatMap(([id, hp]) => hp.split(',').map(h => [+id, +h])) : LEVELS.filter(l => l.boss).map(l => [l.id, l.goal.boss]);
  const todo = [], got = {}, key = t => [t.id, t.hp, t.who].join();
  for (let from = 0; from < n; from += 20) for (const [id, hp] of rows) for (const who in PLAYERS) todo.push({ id, hp, who, from, n: Math.min(20, n - from) });
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() >> 1) }, () => new Promise((ok, no) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { battles: true } }), next = () => { const t = todo.shift(); if (t) w.postMessage(t); else { w.terminate(); ok(); } };
    w.on('message', t => { (got[key(t)] ||= []).push(...t.scores); next(); }); w.on('error', no); next();
  })));
  console.log(`Computer players, ${n} games each. Wins in %\n\nid   battle            health  never pairs   casual  careful   star limits by the rule`);
  for (const [id, hp] of rows) {
    const won = who => got[key({ id, hp, who })].filter(s => s >= 0), pct = who => (100 * won(who).length / n).toFixed(1), sc = won('careful').sort((a, b) => a - b), at = p => Math.round((sc[Math.floor(sc.length * p)] || 0) / 250) * 250;
    console.log(`${id}  ${byId(id).name.padEnd(16)} ${String(hp).padStart(7)} ${pct('never pairs').padStart(12)} ${pct('casual').padStart(8)} ${pct('careful').padStart(8)}   ${at(.3)}, ${at(.75)}`);
  }
}
