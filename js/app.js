(() => {
const E = Engine, KEY = 'pebbleTide3';
// What things are called in each world. The rules are the same in both; space adds whirls
const TALK = [
  { sand: n => `Wash away ${num(n)} sand`, rock: n => `Knock off ${plural(n, 'barnacle')}`, held: 'Kelp holds that piece. Put it in a line where it is.', beside: 'Make a line right beside a barnacle to knock it.', stir: 'No moves left, so the tide stirs the pool.',
    words: ['', '', 'Splash!', 'Big wave!', 'Rip current!', 'Sea storm!'], bonus: 'Spring tide!', done: ['Safe ashore!', 'Great catch!', 'High tide!'], col: { sand: '#efd395', rock: '#a79f9b', net: '#7bc95e' },
    power: { swim: ['Bubble drift', 'three pieces turn into bubbles'], gold: ['Rip current', 'a wave washes away the row you need most'] }, hop: 'A skipping stone! Use it in a line to send it hopping.',
    specials: { p: ['Black pearl', 'Five in a row. Swap it with a piece to clear every one of that kind.'], o: ['Bubble', 'Two lines crossing in an L or a T. Bursts, falls, then bursts again.'], h: ['Tide', 'Four in a row. Washes away a whole line, the way its waves run.'], k: ['Skipping stone', 'Four in a box. Hops to three places, first to what your goal still needs.'] },
    short: { p: 'pearl', o: 'bubble', h: 'tide', k: 'stone' },
    fx: { ring: '#d6f8ff', drop: '#bff3ff', hop: '#e9fdff', front: ['#7fe3ff00', '#5ccdf2cc', '#f2feff'] } },
  { sand: n => `Blow away ${num(n)} moon dust`, rock: n => `Break ${plural(n, 'asteroid')}`, held: 'Frost holds that piece. Put it in a line where it is.', beside: 'Make a line right beside an asteroid to break it.', stir: 'No moves left, so the stars stir the board.',
    words: ['', '', 'Zoom!', 'Lift-off!', 'Big bang!', 'Supernova!'], bonus: 'Meteor shower!', done: ['Safe landing!', 'Great flight!', 'Moon tide!'], col: { sand: '#d3d0d8', rock: '#a08a84', net: '#d9f3ff' },
    power: { swim: ['Star seeds', 'three pieces turn into novas'], gold: ['Solar wind', 'a gust blows away the row you need most'] }, hop: 'A saucer! Use it in a line to send it hopping.',
    specials: { p: ['Wishing star', 'Five in a row. Swap it with a piece to clear every one of that kind.'], o: ['Nova', 'Two lines crossing in an L or a T. Bursts, falls, then bursts again.'], h: ['Beam', 'Four in a row. Clears a whole line, the way its light runs.'], k: ['Saucer', 'Four in a box. Hops to three places, first to what your goal still needs.'] },
    short: { p: 'wishing star', o: 'nova', h: 'beam', k: 'saucer' },
    fx: { ring: '#ffe9a8', drop: '#ffd98a', hop: '#ffe9a8', front: ['#ffb84d00', '#ffcf6bcc', '#fffbe6'] } },
];
let world = 0, K = Art.world(0), T = TALK[0];
const TEST = new URLSearchParams(location.search).has('test');
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const $ = id => document.getElementById(id);
const POWPIC = [Object.fromEntries(['swim', 'gold'].map(p => [p, $('p-' + p).querySelector('svg').outerHTML])), {   // the pictures on the two powers, in the sea and in space
  swim: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="#6fe0ff" stroke="#6fe0ff" stroke-width="1.4" stroke-linejoin="round"><path d="M8 9Q9.08 13.92 14 15Q9.08 16.08 8 21Q6.92 16.08 2 15Q6.92 13.92 8 9Z"/><path d="M17.5 5.4Q18.328 9.172 22.1 10Q18.328 10.828 17.5 14.6Q16.672 10.828 12.9 10Q16.672 9.172 17.5 5.4Z"/><path d="M9 1.7999999999999998Q9.54 4.26 12 4.8Q9.54 5.34 9 7.8Q8.46 5.34 6 4.8Q8.46 4.26 9 1.7999999999999998Z"/></svg>',
  gold: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#ffd257" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M1.500 6.500a5.500 5.500 0 0 1 0 11z" fill="#ffd257"/><path d="M10.500 12h11M9.500 4.500q3-1.800 6 0t5 .3M9.500 19.500q3-1.800 6 0t5 .3"/></svg>' }];
const el = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
const num = n => Math.round(n).toLocaleString('en-US');
const plural = (n, one, many = one + 's') => `${num(n)} ${n === 1 ? one : many}`;
let fast = false, busy = false, screen = 'map', saveFailed = false, epoch = 0;
const calm = () => fast || RM.matches;
const sleep = ms => fast ? Promise.resolve() : new Promise(r => setTimeout(r, RM.matches ? ms * .6 : ms));

// ---------- state ----------
// best: { level: { score, stars } }   game: a level under way (engine state), or null
const fresh = () => ({ v: 1, sound: true, hints: true, best: {}, tries: 0, wins: 0, last: 1, game: null, openTo: 0, through: false, later: {}, minis: 1 });   // minis: knows the small stops; through: has been through the gate to space
let S = fresh();
// how full each shuttle is, as saved; the pads themselves come from the level
const tanks = (g, lv) => { const pads = E.pads(lv); return pads.length ? { pads, fuel: pads.map((_, i) => Math.max(0, Math.min(E.TANK, g.fuel?.[i] | 0))) } : {}; };
// where the doors are, as saved (Lady Frostring moves them); anything that cannot be right goes back to the level's own places
const doorsOf = (g, lv) => { const own = E.doors(lv), d = g.doors, ok = Array.isArray(d) && d.length === own.length && d.every(q => Array.isArray(q) && q.length === 2) && new Set(d.flat()).size === own.length * 2 && d.flat().every(i => g.c[i] && !g.c[i].h); return own.length ? (lv.boss && ok ? d : own) : undefined; };
const starOf = (g, lv) => { const s = g.star, ok = s && g.c[s.at] && !g.c[s.at].h && Number.isInteger(s.wait) && s.wait > 0 && s.wait <= lv.fall; return !lv.fall ? undefined : ok ? { at: s.at, wait: s.wait } : { at: g.c.findIndex(c => c.p), wait: lv.fall }; };
// the chest and the towers, as saved; what cannot be right becomes what it is at the start
const whole = (n, lo, hi, or) => Number.isInteger(n) && n >= lo && n <= hi ? n : or;
const tugOf = (g, lv) => lv.tug && { at: whole(g.tug?.at, 0, lv.tug.steps - 1, 0), wait: whole(g.tug?.wait, 1, lv.tug.every, lv.tug.every), far: lv.tug.steps };
const buildOf = (g, lv) => { const q = lv.build, up = q && q.kinds.map((_, i) => whole(g.build?.up?.[i], 0, q.storeys, 0)); return q && { up: up.every(n => n >= q.storeys) ? up.map(() => 0) : up, wait: whole(g.build?.wait, 1, q.every, q.every), kinds: [...q.kinds], high: q.storeys }; };
// the other levels beside the board: each rule mends its own (js/side.js)
const sideOf = (g, lv) => { if (!lv.side) return {}; const R = E.Side[lv.side.rule], own = E.start(lv, g.r | 0).side, s = { ...own, ...R.mend(g.side, lv.side) }; for (const k in own) s[k] ??= own[k]; return { ask: lv.side, side: s }; };
function validGame(g) {
  const lv = g && byId(g.lv);
  if (lv && g.got && !lv.boss !== !g.boss) return null;
  if (lv && ['tug', 'build', 'side'].some(k => lv[k] && !g[k])) return null;   // begun when another level stood in this place: it starts afresh, and what was earned stays
  return lv && Array.isArray(g.c) && g.W === lv.map[0].length && g.H === lv.map.length && g.c.length === g.W * g.H && g.moves > 0 && g.moves <= 60 && !g.over && g.got && Array.isArray(g.got.k)
    && (g.goal = lv.goal) && g.c.every((c, i) => !!c.h === '#oP'.includes(lv.map.join('')[i]) && (!c.p || (c.p.k >= -2 && c.p.k <= 5))) ? Object.assign(g, { charge: { swim: 0, gold: 0, ...g.charge }, on: undefined, got: { ...g.got, boss: g.got.boss || 0, lift: g.got.lift || 0, door: g.got.door || 0, nova: g.got.nova || 0 }, ...tanks(g, lv), doors: doorsOf(g, lv), star: starOf(g, lv), tug: tugOf(g, lv), build: buildOf(g, lv), ...sideOf(g, lv) }) : null;
}
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s && typeof s === 'object') { S = { ...S, ...s }; if (!S.best || typeof S.best !== 'object') S.best = {}; S.game = validGame(S.game);
    // a damaged save keeps what still makes sense: a best needs a score and up to 3 stars, counts are whole numbers, switches are on or off
    // what was earned in levels this copy does not know (it is older than the save) waits in later, and comes back once they are there
    const good = Object.entries({ ...S.later, ...S.best }).filter(([id, b]) => /^\d+$/.test(id) && b && Number.isFinite(b.score) && [0, 1, 2, 3].includes(b.stars));
    S.best = Object.fromEntries(good.filter(([id]) => byId(+id))); S.later = Object.fromEntries(good.filter(([id]) => !byId(+id)));
    for (const k of ['tries', 'wins', 'openTo']) if (!(Number.isInteger(S[k]) && S[k] >= 0)) S[k] = 0;
    for (const k of ['sound', 'hints', 'through']) if (typeof S[k] !== 'boolean') S[k] = fresh()[k];
    if (!byId(S.last)) S.last = 1;
    if (s.openTo === undefined) S.openTo = LEVELS.reduce((m, l) => l.id < 100 && S.best[l.id] ? Math.max(m, l.id + 1) : m, 0);   // saved before there were bosses: what was open stays open
    // saved before there were small stops: the level behind such a stop was open to whoever had cleared the one in front of it, and stays open
    if (!s.minis) LEVELS.forEach((m, i) => { if (m.mini && S.best[LEVELS[i - 1].id]) S.openTo = Math.max(S.openTo, LEVELS[i + 1].id); });
    S.minis = 1; }
} catch {}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); saveFailed = false; } catch { saveFailed = true; }
}
const LV = () => byId(S.game.lv);
const area = id => byId(id).area, worldOf = id => AREAS[area(id)].world;
const before = id => LEVELS[LEVELS.indexOf(byId(id)) - 1], after = id => LEVELS[LEVELS.indexOf(byId(id)) + 1];
const open = id => !before(id) || !!S.best[id] || !!S.best[before(id).id] || id <= S.openTo;
// Where a place ends the ground is whole, and it opens for the way to the next one when its opponent is beaten (or when the next place was open before
// there were opponents). The gate at the end of a world is not shown before its last opponent is beaten. Nothing of this is saved: it follows from the levels
const openAfter = n => { const next = LEVELS.find(l => l.area === n + 1); return next && AREAS[n + 1].world === AREAS[n].world ? open(next.id) : !!S.best[LEVELS.findLast(l => l.area === n).id] || (!AREAS[n].world && S.through); };
let won = -1, opening = null;   // the place whose opponent was beaten just now, until the map has shown its ground break open;  opening: while it does
const current = () => LEVELS[Math.min(LEVELS.length - 1, LEVELS.reduce((m, l, i) => S.best[l.id] ? i : m, -1) + 1)].id;   // the first one after the last one cleared

// ---------- sound: made here, nothing downloaded ----------
let actx = null, quietT = 0;
// The phone's sound stays switched on for as long as this is awake, silent or not, and that costs battery. So it sleeps after a few
// quiet seconds; a touch wakes it before the sound that comes of it
function wakeSound() { clearTimeout(quietT); if (!actx) return; if (actx.state !== 'running' && !document.hidden) actx.resume(); quietT = setTimeout(() => actx.suspend(), 4000); }
addEventListener('pointerdown', () => { if (S.sound) wakeSound(); }, true);
const heard = [];   // what would have played, for the tests
function voice(name, play) {
  if (!S.sound) return;
  heard.push(name); if (heard.length > 60) heard.shift();
  if (TEST) return;
  try { actx ||= new (window.AudioContext || window.webkitAudioContext)(); wakeSound(); play(actx.currentTime + .005); } catch {}
}
function tone(t, f, dur, { type = 'sine', vol = .1, to = 0 } = {}) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + .02);
}
// quiet as soon as the game is out of sight: another tab, another app, the screen off
document.addEventListener('visibilitychange', () => { if (actx && document.hidden) actx.suspend(); });
let hiss = null;
function wash(t, dur, { from = 400, to = 2400, vol = .14, q = .8 } = {}) {
  if (!hiss) { hiss = actx.createBuffer(1, actx.sampleRate, actx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain();
  s.buffer = hiss; s.loop = true; fl.type = 'bandpass'; fl.Q.value = q; fl.frequency.setValueAtTime(from, t); fl.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .3); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(fl).connect(g).connect(actx.destination); s.start(t); s.stop(t + dur + .02);
}
const SCALE = [392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319];
const SND = {
  open: () => voice('open', t => { wash(t, 1, { from: 1100, to: 180, vol: .2 }); tone(t + .05, 110, .4, { type: 'triangle', vol: .16, to: 55 }); tone(t + .25, 90, .5, { type: 'triangle', vol: .12, to: 45 }); }),
  tap: () => voice('tap', t => tone(t, 560, .05, { type: 'triangle', vol: .06 })),
  swap: () => voice('swap', t => tone(t, 300, .1, { to: 520, vol: .07 })),
  nope: () => voice('nope', t => { tone(t, 220, .1, { vol: .09, to: 180 }); tone(t + .1, 170, .13, { vol: .09, to: 140 }); }),
  match: n => voice('match', t => { if (world) { const f = SCALE[Math.min(n, SCALE.length) - 1]; tone(t, f, .3, { vol: .11 }); tone(t + .07, f * 1.335, .28, { vol: .06 }); tone(t + .19, f * 1.335, .3, { vol: .025 }); return; } const f = SCALE[Math.min(n, SCALE.length) - 1]; tone(t, f, .22, { type: 'triangle', vol: .12 }); tone(t + .05, f * 1.5, .2, { vol: .06 }); tone(t, f * .5, .07, { to: f, vol: .1 }); }),
  tide: () => voice('tide', t => { wash(t, .5, { from: 300, to: 3200, vol: .22 }); tone(t, 180, .4, { to: 420, vol: .06 }); }),
  bubble: () => voice('bubble', t => { tone(t, 140, .16, { to: 620, vol: .2 }); tone(t + .07, 260, .12, { to: 980, vol: .1 }); wash(t + .05, .2, { from: 1800, to: 500, vol: .1 }); }),
  skip: n => voice('skip', t => { for (let i = 0; i < n; i++) { tone(t + i * (n > 3 ? .11 : .19), 520 + i * 90, .11, { type: 'triangle', vol: .12, to: 900 + i * 90 }); } }),
  pearl: () => voice('pearl', t => [659, 831, 988, 1319, 1661].forEach((f, i) => tone(t + i * .05, f, .5, { vol: .06 }))),
  made: () => voice('made', t => { tone(t, 784, .14, { type: 'triangle', vol: .09 }); tone(t + .08, 1175, .22, { type: 'triangle', vol: .09 }); }),
  swell: () => voice('swell', t => wash(t, 1.5, { from: 180, to: 700, vol: .07 })),
  wave: () => voice('wave', t => { wash(t, .8, { from: 260, to: 2200, vol: .2 }); tone(t + .1, 130, .5, { to: 62, vol: .1 }); }),
  rock: () => voice('rock', t => { wash(t, .09, { from: 900, to: 300, vol: .3, q: 1.5 }); tone(t, 150, .1, { type: 'square', vol: .05, to: 80 }); }),
  kelp: () => voice('kelp', t => wash(t, .16, { from: 2600, to: 900, vol: .12, q: 2 })),
  spin: () => voice('spin', t => { tone(t, 330, .42, { to: 165, vol: .07 }); tone(t + .03, 495, .36, { to: 248, vol: .035 }); wash(t, .4, { from: 1200, to: 260, vol: .07 }); }),
  fallen: () => voice('fallen', t => { tone(t, 1760, .5, { vol: .05, to: 440 }); wash(t, .5, { from: 3000, to: 500, vol: .1 }); tone(t + .46, 523, .4, { vol: .08, to: 1046 }); }),
  door: () => voice('door', t => { tone(t, 330, .22, { vol: .07, to: 880 }); tone(t + .14, 880, .3, { vol: .06, to: 587 }); }),
  lift: () => voice('lift', t => { wash(t, 1.1, { from: 160, to: 1500, vol: .26 }); tone(t, 70, .9, { type: 'sawtooth', vol: .05, to: 210 }); tone(t + .15, 196, .8, { to: 784, vol: .07 }); }),
  gate: () => voice('gate', t => { wash(t, 1.5, { from: 200, to: 3000, vol: .14 }); tone(t, 98, 1.5, { to: 392, vol: .09 }); [392, 523, 659, 784, 1047].forEach((f, i) => tone(t + .25 + i * .2, f, .6, { vol: .05 })); }),
  bottle: () => voice('bottle', t => [1568, 2093, 2637].forEach((f, i) => tone(t + i * .09, f, .4, { vol: .07 }))),
  roar: () => voice('roar', t => { tone(t, 110, .5, { type: 'sawtooth', vol: .09, to: 60 }); wash(t, .5, { from: 500, to: 160, vol: .22 }); }),
  blow: p => voice('blow', t => { tone(t, 190 - 80 * p, .22 + .3 * p, { type: 'square', vol: .05 + .03 * p, to: 48 }); wash(t, .2 + .35 * p, { from: 900, to: 130, vol: .16 + .1 * p }); }),
  hurt: () => voice('hurt', t => tone(t, 240, .14, { type: 'square', vol: .035, to: 120 })),
  power: () => voice('power', t => [523, 784, 1047, 1568].forEach((f, i) => tone(t + i * .06, f, .3, { type: 'triangle', vol: .09 }))),
  ready: () => voice('ready', t => { tone(t, 1047, .16, { vol: .06 }); tone(t + .1, 1397, .24, { vol: .06 }); }),
  pull: n => voice('pull', t => { wash(t, .16 + .05 * n, { from: 420, to: 1100, vol: .1, q: 2.4 }); tone(t, 130, .2 + .05 * n, { type: 'triangle', to: 165 + 45 * n, vol: .13 }); }),
  back: () => voice('back', t => { tone(t, 300, .4, { type: 'triangle', to: 110, vol: .12 }); for (const d of [0, .09, .2]) tone(t + d, 1250, .04, { type: 'square', vol: .025 }); wash(t + .05, .35, { from: 1000, to: 320, vol: .09, q: 2 }); }),
  storey: r => voice('storey', t => { tone(t, 120 + 24 * r, .13, { type: 'triangle', to: 78 + 18 * r, vol: .2 }); wash(t, .1, { from: 1500, to: 480, vol: .13 }); tone(t + .07, 523 + 110 * r, .16, { vol: .05 }); }),
  lamp: () => voice('lamp', t => { wash(t, .22, { from: 500, to: 1700, vol: .07, q: 1.5 }); [659, 988].forEach((f, i) => tone(t + .06 + i * .07, f, .34, { type: 'sine', vol: .075 })); }),
  snap: () => voice('snap', t => { tone(t, 210, .2, { type: 'triangle', to: 330, vol: .09 }); tone(t + .24, 1480, .1, { type: 'square', to: 1180, vol: .025 }); tone(t + .24, 760, .26, { type: 'triangle', to: 690, vol: .1 }); wash(t + .62, .14, { from: 900, to: 260, vol: .1 }); }),
  tower: () => voice('tower', t => [523, 659, 784, 1047].forEach((f, i) => tone(t + .06 + i * .08, f, i > 2 ? .5 : .2, { type: 'triangle', vol: .09 }))),
  crate: () => voice('crate', t => { wash(t + .3, .12, { from: 700, to: 180, vol: .13 }); tone(t + .36, 150, .16, { type: 'triangle', to: 96, vol: .13 }); tone(t + .37, 420, .07, { type: 'square', to: 260, vol: .02 }); }),
  slip: () => voice('slip', t => { tone(t + .36, 140, .14, { type: 'triangle', to: 100, vol: .1 }); tone(t + .5, 520, .42, { to: 210, vol: .05 }); wash(t + 1.24, .4, { from: 1500, to: 320, vol: .15 }); }),
  plank: () => voice('plank', t => { [0, .11].forEach((d, i) => { tone(t + .16 + d, 520 - i * 70, .07, { type: 'triangle', to: 330, vol: .1 }); wash(t + .16 + d, .05, { from: 1500, to: 600, vol: .07 }); }); }),
  stone: () => voice('stone', t => { wash(t, .26, { from: 160, to: 420, vol: .13 }); tone(t + .24, 190, .16, { type: 'triangle', to: 130, vol: .12 }); }),
  lay: () => voice('lay', t => { tone(t + .1, 740, .12, { type: 'sine', to: 990, vol: .09 }); tone(t + .2, 1480, .16, { type: 'sine', vol: .04 }); }),
  pearls: () => voice('pearls', t => { [.18, .24, .3].forEach((d, i) => tone(t + d, 620 + i * 90, .06, { type: 'sine', to: 900, vol: .06 })); tone(t + .72, 170, .16, { type: 'triangle', to: 120, vol: .13 }); [0, .13].forEach(d => wash(t + .8 + d, .09, { from: 500, to: 900, vol: .06 })); [784, 988, 1319].forEach((f, i) => tone(t + 1.36 + i * .09, f, .4, { type: 'sine', vol: .08 })); }),
  paddle: () => voice('paddle', t => { [0, .22].forEach((d, i) => { wash(t + d, .24, { from: 300, to: 900 + i * 200, vol: .1, q: 1.2 }); }); tone(t + .1, 523, .22, { type: 'sine', to: 659, vol: .06 }); }),
  haul: () => voice('haul', t => { tone(t, 330, .5, { to: 196, vol: .07 }); [0, .16, .32].forEach(d => tone(t + d, 150, .1, { type: 'square', to: 120, vol: .03 })); wash(t + .05, .4, { from: 900, to: 260, vol: .08 }); }),
  track: () => voice('track', t => { wash(t, .2, { from: 500, to: 1400, vol: .05 }); [.16, .27].forEach((d, i) => tone(t + d, 330 + i * 110, .06, { type: 'square', to: 300, vol: .035 })); tone(t + .3, 880, .2, { type: 'sine', vol: .045 }); }),
  ramp: () => voice('ramp', t => { tone(t, 220, .3, { type: 'triangle', to: 440, vol: .09 }); tone(t + .3, 660, .16, { type: 'sine', vol: .05 }); tone(t + .28, 150, .1, { type: 'square', to: 120, vol: .03 }); }),
  lens: () => voice('lens', t => { [0, .06, .12, .18].forEach((d, i) => tone(t + .2 + d, 520 + i * 130, .08, { type: 'sine', vol: .05 })); wash(t + .5, .3, { from: 1200, to: 4200, vol: .05 }); [1175, 1568, 2093].forEach((f, i) => tone(t + 1.36 + i * .08, f, .5, { type: 'sine', vol: .06 })); }),
  warm: () => voice('warm', t => { wash(t, .34, { from: 240, to: 900, vol: .09 }); [392, 494, 587].forEach((f, i) => tone(t + i * .07, f, .22, { type: 'sine', vol: .055 })); }),
  frost: () => voice('frost', t => { [1760, 1480, 1245, 988].forEach((f, i) => tone(t + i * .08, f, .3, { type: 'sine', vol: .045 })); wash(t, .6, { from: 4200, to: 900, vol: .07 }); }),
  gust: x => voice('gust', t => { wash(t, x ? .7 : .45, { from: 400, to: x ? 2200 : 1300, vol: x ? .16 : .1 }); (x ? [440, 587, 784] : [440, 523]).forEach((f, i) => tone(t + .08 + i * .08, f, .26, { type: 'sine', vol: .06 })); }),
  flare: () => voice('flare', t => { wash(t, .55, { from: 1400, to: 180, vol: .15 }); tone(t, 260, .6, { type: 'triangle', to: 98, vol: .12 }); }),
  fuel: () => voice('fuel', t => { [.3, .4, .5].forEach((d, i) => tone(t + d, 210 + i * 60, .09, { type: 'sine', to: 330 + i * 70, vol: .11 })); wash(t + .28, .26, { from: 300, to: 800, vol: .06 }); }),
  spill: () => voice('spill', t => { tone(t + .3, 180, .14, { type: 'triangle', to: 110, vol: .1 }); wash(t + .34, .7, { from: 700, to: 2600, vol: .13 }); [.45, .6, .8].forEach((d, i) => tone(t + d, 520 - i * 90, .12, { to: 240, vol: .035 })); }),
  star: () => voice('star', t => { [1047, 1568, 2093].forEach((f, i) => tone(t + i * .05, f, .42, { type: 'sine', vol: .065 })); }),
  part: k => voice('part', t => { wash(t, .24, { from: 300, to: 900, vol: .05 }); tone(t + .38, 170 + k * 50, .16, { type: 'triangle', to: 110 + k * 30, vol: .15 }); tone(t + .39, 520 + k * 160, .1, { type: 'square', to: 420, vol: .02 }); if (k > 1) [784, 988, 1319].forEach((f, i) => tone(t + .5 + i * .08, f, .3, { type: 'sine', vol: .06 })); }),
  idle: () => voice('idle', t => { tone(t, 392, .12, { vol: .05, to: 370 }); tone(t + .11, 330, .16, { vol: .05, to: 311 }); }),
  win: () => voice('win', t => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(t + i * .12, f, i === 6 ? .9 : .24, { type: 'triangle', vol: .11 })); [262, 330, 392].forEach(f => tone(t + .72, f, 1, { vol: .06 })); wash(t + .6, 1.2, { from: 300, to: 2600, vol: .1 }); }),
  star: n => voice('star', t => { tone(t, 880 * [1, 1.25, 1.5][n], .4, { type: 'triangle', vol: .1 }); tone(t, 1760 * [1, 1.25, 1.5][n], .3, { vol: .05 }); }),
  lose: () => voice('lose', t => [392, 349, 311, 262].forEach((f, i) => tone(t + i * .17, f, .32, { type: 'triangle', vol: .09 }))),
};
const SPEAKER = '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>';
function drawSound() {
  $('soundBtn').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SPEAKER}${S.sound ? '<path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>' : '<path class="mx" d="M15.8 8.7l6.4 6.6M22.2 8.7l-6.4 6.6" stroke-width="2.9"/>'}</svg>`;
  const t = S.sound ? 'Sound on' : 'Sound off';
  $('soundBtn').setAttribute('aria-label', t); $('soundBtn').title = t + ' (M)';
  $('optSound').setAttribute('aria-checked', S.sound); $('optHints').setAttribute('aria-checked', S.hints);
}
function setSound(on) { S.sound = on; drawSound(); save(); if (on) SND.tap(); }

// ---------- the look follows the place; the phone's status bar follows the top of the page ----------
const bar = c => { document.querySelector('meta[name=theme-color]').content = c; };
// a popup darkens the page, so the status bar darkens with it; the menu covers nearly all of it, so the bar takes the menu's colour
const dimmed = c => { const n = c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/[\d.]+/g).slice(0, 3).map(Number); return `rgb(${n.map((v, i) => Math.round(v * .28 + [2, 20, 32][i] * .72)).join(', ')})`; };
const topColour = () => getComputedStyle(document.querySelector('.top')).getPropertyValue('--top').trim();
function dress(w) {   // the pieces, the words and Nook's clothes of a world
  if (w === world) return;
  world = w; K = Art.world(w); T = TALK[w]; $('nook').innerHTML = Art.nook(); drawRules();
  for (const p in T.power) { const b = $('p-' + p); b.querySelector('svg').outerHTML = POWPIC[w][p]; b.querySelector('span').textContent = T.power[p][0]; b.title = `${T.power[p][0]} (${p === 'swim' ? 1 : 2})`; }
}
function drawSky(a) {   // each stop in space has clouds of its own colour
  if ($('sky').dataset.of === String(a)) return; $('sky').dataset.of = a; $('sky').innerHTML = world ? Ocean.own(Ocean.art['nebula' + (a - 4)]) + Ocean.art.stars : ''; $('sky').querySelectorAll('svg').forEach(s => s.setAttribute('preserveAspectRatio', 'xMidYMid slice')); }
// No star of the sky behind a level shines through words, numbers or a button: there it looks like a dot of the text
function clearSky() {
  const sky = $('sky'), stars = sky.querySelectorAll('.spark,circle[cx$="%"]'); if (!stars.length) return;
  const o = sky.getBoundingClientRect(), off = [...document.querySelectorAll('.top .icon,.top .title,#hud,#boss .bchip,#say,#crew > *')].map(e => e.getBoundingClientRect()).filter(r => r.width);
  for (const e of stars) { const x = o.left + parseFloat(e.style.left || e.getAttribute('cx')) * o.width / 100, y = o.top + parseFloat(e.style.top || e.getAttribute('cy')) * o.height / 100; e.style.visibility = off.some(r => x > r.left - 5 && x < r.right + 5 && y > r.top - 5 && y < r.bottom + 5) ? 'hidden' : ''; }
}
function look(a) { document.body.classList.remove('done'); dress(AREAS[a].world); drawSky(a); document.documentElement.dataset.area = a; tintTop(''); bar(topColour()); }
function tintTop(c, low = c) { const b = document.body, t = document.querySelector('.top'); b.classList.toggle('tinted', !!c); if (c) { b.style.setProperty('--scroll', c); t.style.setProperty('--top', c); t.style.setProperty('--low', low); } else { b.style.removeProperty('--scroll'); t.style.removeProperty('--top'); t.style.removeProperty('--low'); } }
function title(t, sub = '') { $('tTitle').textContent = t; $('tSub').textContent = sub; $('tSub').hidden = !sub; fitTitle(); if ($('tTitle').style.fontSize) requestAnimationFrame(fitTitle); }   // smaller than usual: looked at again in the next picture, in case the header had this width only in between, which no size tells of
// The name in the header: 14 px stay free to the buttons on both sides. Only a name that is too long for that gets smaller, and what stands under it keeps its place
function fitTitle() {
  const e = $('tTitle'); if (!e.clientWidth) return; e.style.fontSize = e.style.lineHeight = ''; const cs = getComputedStyle(e), line = cs.lineHeight, box = e.getBoundingClientRect(), mid = (box.left + box.right) / 2, r = document.createRange(); r.selectNodeContents(e);
  let free = box.width / 2; document.querySelectorAll('.top .icon').forEach(b => { const q = b.getBoundingClientRect(); if (q.width) free = Math.min(free, (q.left > mid ? q.left - mid : mid - q.right) - 14); });
  let f = parseFloat(cs.fontSize); while (f > 9 && r.getBoundingClientRect().width > free * 2 || f > 8 && e.scrollWidth > e.clientWidth) { e.style.fontSize = (f -= .5) + 'px'; e.style.lineHeight = line; }
}
function fitText(e, min) { if (!e.clientWidth) return; e.style.fontSize = '';   // no room at all: the page is hidden or half turned, it is fitted when it is back
  let f = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth && f > min) e.style.fontSize = (f -= .5) + 'px'; }
// The words of a button stay on one line when they fit a little smaller (a phone with large text); if not, they break as they would
function fitLine(e, min) { e.style.fontSize = ''; e.style.whiteSpace = 'nowrap'; const c = getComputedStyle(e), room = e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), r = document.createRange(); r.selectNodeContents(e); if (!(room > 0)) { e.style.whiteSpace = ''; return; } const drawn = e.getBoundingClientRect().width / e.offsetWidth || 1;   // (the card may still be growing)
  let f = parseFloat(c.fontSize); while (r.getBoundingClientRect().width / drawn > room + .5) { if ((f -= .5) < min) { e.style.fontSize = e.style.whiteSpace = ''; return; } e.style.fontSize = f + 'px'; } }

// ---------- map: the places of one world under each other, with things that live in them (ocean.js), and the gate to the other ----------
const seen = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('seen', e.isIntersecting)));
// While the map scrolls, the moving parts inside its pictures hold still, so the phone only has to slide the page
let scrollT = 0; $('map').addEventListener('scroll', () => { $('map').classList.add('scrolling'); clearTimeout(scrollT); scrollT = setTimeout(() => { $('map').classList.remove('scrolling'); tint(); rest(); }, 250); }, { passive: true });
// What swims or flies far above or below the window rests as well. An observer cannot tell: at the ends of its lane it is out of the window, too
function rest() { const m = $('map'), y = m.scrollTop, h = m.clientHeight; [...document.querySelectorAll('#map .life.swim')].map(e => [e, e.parentNode.offsetTop + e.offsetTop]).map(([e, t]) => [e, t < y - 460 || t > y + h + 260]).forEach(([e, far]) => e.classList.toggle('far', far)); }
const near = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('far', !e.isIntersecting)), { rootMargin: '120px 0px' });
const SIZE = l => l.boss ? [54, 58] : l.mini || l.medium ? [42, 46] : [33, 37];   // of a stop on the map: how far its stone reaches up from its place on the path, and where its stars begin
function drawMap(came) {   // came: where Nook has just arrived through the gate; otherwise he stands at the level that is next
  const here = LEVELS.filter(l => AREAS[l.area].world === world), now = current(), stand = came || (worldOf(now) === world ? now : here.at(-1).id), box = $('mapIn'); seen.disconnect(); near.disconnect(); box.replaceChildren();
  AREAS.forEach((a, n) => {
    if (a.world !== world) return;
    const lv = LEVELS.filter(l => l.area === n), got = lv.reduce((t, l) => t + (S.best[l.id]?.stars || 0), 0);
    const z = el('zone', `${Ocean.life(n, !openAfter(n))}<h2>${a.name}</h2><p>${a.note}</p><p class="zst" aria-label="${got} of ${lv.length * 3} stars here"><img src="${Art.star(true)}" alt="">${got} / ${lv.length * 3}</p><div class="trail"></div>`), tr = z.querySelector('.trail'); z.dataset.z = n; z.style.setProperty('--own', 1 + n % 4 * .09); tr.style.height = Ocean.tall(n) + 'px';
    tr.innerHTML = `<svg class="way" viewBox="0 0 100 ${Ocean.tall(n)}" preserveAspectRatio="none" aria-hidden="true"><path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;   // drawn by dots(), once its width is known
    LEVELS.filter(l => l.area === n).forEach((l, i) => {
      const b = document.createElement('button'), best = S.best[l.id], ok = open(l.id), [x, y] = Ocean.NODES[n][i];
      const way = l.boss && world && best && l === here.at(-1);   // the last one in space has become the way on
      b.className = 'lvl' + (l.boss ? ' boss' : l.mini ? ' mini' : l.medium ? ' mid' : '') + (best ? ' won' : '') + (way ? ' hole' : '') + (ok ? '' : ' lock') + (l.id === now && ok && !best ? ' now' : ''); b.dataset.id = l.id;
      b.style.left = x + '%'; b.style.top = way ? Ocean.HOLE + 'px' : y - SIZE(l)[0] + 'px';
      b.innerHTML = `<span class="stone"${l.boss && best && !way ? ' data-mood="sleep"' : ''}>${way ? Ocean.hole() : l.boss ? Ocean.boss(n) : beside(l) ? `<img src="${stake(l)}" alt="">` : l.no}</span><span class="st">${best ? [1, 2, 3].map(q => `<img${q > best.stars ? ' class="no"' : ''} src="${Art.star(q <= best.stars)}" alt="">`).join('') : ''}</span>`;
      b.setAttribute('aria-label', `${full(l)}${best ? `, ${plural(best.stars, 'star')}` : ok ? '' : ', not open yet'}${way ? '. The way to the next world. Nothing is behind it yet' : ''}`);
      b.onclick = () => { SND.tap(); ok ? askLevel(l.id) : lockedNote(l.id); };
      if (way) { const e = el('life round', Ocean.art.bent); e.dataset.a = 'bent'; e.style.cssText = `left:50%;top:${Ocean.HOLE}px;width:600px`; tr.prepend(e); }
      tr.append(b);
      if (l.id === stand) { const d = el('', Ocean.own(Art.nook())); d.id = 'sub'; d.style.left = x + '%'; d.style.top = y + 'px'; tr.append(d); }
    });
    box.append(z); seen.observe(z); z.querySelectorAll('.life:not(.swim),.lvl').forEach(e => near.observe(e));
    if (n === area(here.at(-1).id)) {
      const p = document.createElement('p'), there = openAfter(n); p.className = 'mapend';
      p.textContent = !there ? (world ? 'The last guardian of space.' : 'The last guardian of the sea.') : !world ? 'The gate is open. Tap it to go through.' : LEVELS.every(l => S.best[l.id]) ? 'You have cleared every level.\nThe next world is not here yet.' : 'The way to the next world.\nNothing is behind it yet.';
      if (there) z.append(world ? el('nogate') : gateButton()); else z.classList.add('shut');   // before that the words stand right under him, and the map ends there
      z.append(p);
    }
    if (world && a === AREAS.find(q => q.world === world)) z.prepend(gateButton());
  });
  // what moves is marked, so that holding it still restyles those few parts and not every shape on the map
  box.getAnimations({ subtree: true }).forEach(a => a.effect.target.classList.add('mv'));
}
function gateButton() {
  const b = document.createElement('button'); b.id = 'gate'; b.className = 'open'; b.innerHTML = world ? `<span class="float">${Ocean.gate(true)}</span>` : Ocean.gate();
  b.setAttribute('aria-label', world ? 'Gate back to the sea' : 'Gate to space');
  b.onclick = () => { if (away) return; SND.tap(); travel(); };
  return b;
}
// Through the gate: it pulls Nook in, its light fills the window, and the other world's map is behind it
let away = false;
let landed = -1e9;   // when he came through: the second half of a quick double tap is not a tap on what lies there now
$('map').addEventListener('click', e => { if (performance.now() - landed < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
async function travel() {
  if (away || screen !== 'map') return; away = true;
  const to = world ? 104 : LEVELS.find(l => AREAS[l.area].world).id, g = $('gate'), mine = epoch, w = $('warp');
  S.through = true; SND.gate();
  if (!calm()) {
    const m = $('map'), r0 = g.getBoundingClientRect(); m.scrollBy({ top: r0.top + r0.height / 2 - innerHeight * .5, behavior: 'smooth' }); await sleep(420);
    const r = g.getBoundingClientRect(), n = $('sub').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .55;
    if (mine === epoch) await $('sub').animate([{ transform: 'none' }, { transform: `translate(${(x - n.left - n.width / 2) * .5}px,${(y - n.top - n.height / 2) * .35 - 40}px) rotate(120deg) scale(1.15)`, offset: .45 }, { transform: `translate(${x - n.left - n.width / 2}px,${y - n.top - n.height / 2}px) rotate(540deg) scale(0)` }], { duration: 950, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
    if (mine === epoch) { w.hidden = false; bar('#1a0b4e'); await w.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)` }], { duration: 520, easing: 'ease-in', fill: 'forwards' }).finished; await sleep(260); }
  }
  away = false; if (mine !== epoch) { w.hidden = true; return; }
  goMap(to, true); landed = performance.now();
  if (!w.hidden) { bar('#1a0b4e'); await w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450 }).finished; w.hidden = true; w.getAnimations().forEach(a => a.cancel()); if (screen === 'map' && $('cel').hidden) tint(); }
}
// a world is one picture behind all its places, and the bar at the top takes its colour from where you are in it
let depth = [], stops = [], head = 0;   // stops: where each place begins;  head: how high the bar at the top is
function paintSea() {
  const zs = [...document.querySelectorAll('.zone')]; if (!zs.length || !zs[0].offsetHeight) return;
  dots(); rest(); head = document.querySelector('.top').offsetHeight; $('app').style.setProperty('--hd', head + 'px');
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  stops = zs.map(z => [z.offsetTop + z.offsetHeight * .12, z.dataset.z]);
  depth = Ocean.DEPTH[world].map(([z, q, c, t]) => [q === 'head' ? head : z || q ? zs[z].offsetTop + zs[z].offsetHeight * q : 0, c, rgb(t)]);
  // where the sky behind it is as bright as round the Giant Star, an empty star needs a dark middle
  for (const s of document.querySelectorAll('#map .st')) { const l = s.querySelectorAll('.no'); if (!l.length) continue; let y = s.offsetHeight / 2; for (let e = s; e && e.id !== 'map'; e = e.offsetParent) y += e.offsetTop; const src = bright(y) > .332 ? Art.shade() : Art.star(false); l.forEach(e => { if (e.src !== src) e.src = src; }); }
  if (depth[2][0] < head + 45) depth[2][0] = head + 45;   // a high bar, under a camera hole: the next colour keeps its distance
  document.body.classList.toggle('covered', $('mapIn').offsetHeight >= $('map').clientHeight);   // space is short: on a very tall window the page shows below it
  $('map').style.setProperty('--ground', depth.at(-1)[1]);   // what shows for a moment where a phone lets the map be pulled past its end
  $('mapIn').style.background = `linear-gradient(${depth.map(([y, c]) => `${c} ${y.toFixed(1)}px`).join(',')})`;
}
// how bright the picture of the world is at a height, from 0 black to 1 white
function bright(y) {
  let i = depth.findIndex(d => d[0] > y); if (i < 1) i = i < 0 ? depth.length - 1 : 1; const [a, p] = depth[i - 1], [b, q] = depth[i], t = Math.max(0, Math.min(1, (y - a) / (b - a || 1)));
  return [.2126, .7152, .0722].reduce((s, w, k) => { const v = c => parseInt(c.slice(1 + k * 2, 3 + k * 2), 16) / 255, x = v(p) + (v(q) - v(p)) * t; return s + w * (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); }, 0);
}
function barAt(y) {
  let i = depth.findIndex(d => d[0] > y); if (i < 0) i = depth.length - 1; if (i < 1) i = 1;
  const [a, , p] = depth[i - 1], [b, , q] = depth[i], t = Math.max(0, Math.min(1, (y - a) / (b - a)));
  return '#' + p.map((v, k) => Math.round(v + (q[k] - v) * t).toString(16).padStart(2, '0')).join('');
}
// The ground behind place n breaks open. The map is drawn open already, so whatever ends this early (a level, the menu, a reload) leaves it as it should be
function breakOpen(n) {
  const z = document.querySelector(`.zone[data-z="${n}"]`); if (!z || calm()) return null;
  const tr = z.querySelector('.trail'), last = z === document.querySelector('.zone:last-child'), over = el(last ? 'life floor brk end' : 'life join cross brk'), list = Ocean.pieces(n, innerWidth), runs = [];
  const run = (e, frames, o) => runs.push(e.animate(frames, { fill: 'both', ...o }));
  list.forEach(q => { const e = el('', q.html); e.style.cssText = q.style; over.append(e); });
  z.insertBefore(over, z.querySelector('[data-a="hill"],h2'));
  list.forEach((q, i) => { const [x, y, turn, size] = q.to; run(over.children[i], [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .45 }, { transform: `translate(${x.toFixed(0)}px,${y.toFixed(0)}px) rotate(${turn.toFixed(0)}deg) scale(${size})`, opacity: 0 }], { duration: q.time, delay: 120 + q.wait, easing: 'cubic-bezier(.5,0,.8,.6)' }); });
  // at the end of the sea the gate comes up behind it
  if (last && !world) run(z.querySelector('#gate'), [{ opacity: 0, transform: 'translateY(26px) scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 640, easing: 'ease-out' });
  if (last && world) yawn(z, tr, run);
  if (last) for (const e of z.querySelectorAll('.mapend,[data-a="hill"],[data-a="bent"]')) run(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 700 });
  SND.open();
  return Promise.all(runs.map(a => a.finished)).catch(() => {}).then(() => { runs.forEach(a => a.cancel()); over.remove(); z.querySelector('.ghost')?.remove(); });
}
// Lord Gulp yawns, so wide that he becomes the way on. A copy of him as he was lies exactly over him as he is now; while both grow together the copy fades, and the
// tunnel opens out of his mouth
function yawn(z, tr, run) {
  const b = z.querySelector('.hole'), body = b.firstChild, W = body.querySelector('svg').clientWidth, n = +z.dataset.z, i = Ocean.NODES[n].length - 1, up = Ocean.NODES[n][i][1] - Ocean.HOLE, small = 96 / W, o = { duration: 1250, delay: 150, easing: 'cubic-bezier(.5,0,.3,1)' };
  const g = el('lvl boss ghost', `<span class="stone" data-mood="hurt">${Ocean.boss(n)}</span>`); g.style.cssText = `left:50%;top:${Ocean.NODES[n][i][1] - 52}px`; tr.append(g);
  const was = { transform: `translateY(${up}px) scale(${small})` };
  run(body, [was, { ...was, offset: .2 }, { transform: 'none' }], o);
  run(g.firstChild, [{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 1, offset: .2 }, { transform: `translateY(${-up}px) scale(${1 / small})`, opacity: 1 }], o);
  run(g, [{ opacity: 1 }, { opacity: 1, offset: .3 }, { opacity: 0, offset: .62 }, { opacity: 0 }], { duration: 1250, delay: 150 });
  run(body.querySelector('.deep'), [{ transform: `translateY(${W * .16}px) scale(.05)` }, { transform: `translateY(${W * .16}px) scale(.05)`, offset: .3 }, { transform: 'none', offset: .85 }, { transform: 'none' }], { duration: 1250, delay: 150, easing: 'ease-in-out' });
  run(z.querySelector('[data-a="swirl"]').firstChild, [{ transform: `translateY(${up}px)` }, { transform: `translateY(${up}px)`, offset: .2 }, { transform: 'none' }], o);
  run(b.lastChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 1100 });
  const s = z.querySelector('#sub'); if (s) { const y = -98 - parseFloat(getComputedStyle(s).marginTop); run(s, [{ transform: `translateY(${y}px)` }, { transform: `translateY(${y}px)`, offset: .2 }, { transform: 'none' }], o); }
}
// The dotted way of a place, from its first level to its guardian. Every dot is whole or not there at all: none lies half under a stone, on its shadow, among the
// stars under it or behind Nook on the black hole. So each one is set by itself, and again when the width changes
const wayPoints = (n, w) => {   // the middle of the way in pixels, a point about every two of them
  const c = Ocean.trail(n).slice(1).split('C').map(q => q.trim().split(/ +/).map(Number)), pts = []; let [x, y] = c[0];
  for (const [a, b, p, q, X, Y] of c.slice(1)) { for (let i = 0; i < 90; i++) { const t = i / 90, m = 1 - t; pts.push([(m ** 3 * x + 3 * m * m * t * a + 3 * m * t * t * p + t ** 3 * X) / 100 * w, m ** 3 * y + 3 * m * m * t * b + 3 * m * t * t * q + t ** 3 * Y]); } x = X; y = Y; }
  pts.push([x / 100 * w, y]); return pts;
};
function dots() {
  for (const z of document.querySelectorAll('#map .zone')) {
    const tr = z.querySelector('.trail'), w = tr.clientWidth, n = +z.dataset.z, p = tr.querySelector('.way path'); if (!w || p.dataset.w === String(w)) continue; p.dataset.w = w;
    const stops = LEVELS.filter(l => l.area === n).map((l, i) => { const way = !!tr.querySelector(`.hole[data-id="${l.id}"]`), [x, y] = Ocean.NODES[n][i]; return way ? { x: w / 2, y: Ocean.HOLE, r: Math.min(350, innerWidth * .96) * .35, way, nook: !!tr.querySelector('#sub') } : { x: x / 100 * w, y, r: SIZE(l)[0], low: SIZE(l)[1], stars: !!S.best[l.id] }; });
    const free = (x, y) => stops.every(s => { const dx = Math.abs(x - s.x), dy = y - s.y; return Math.hypot(dx, dy) > s.r + 10 && (s.way || Math.hypot(dx, dy - 10) > s.r + 10) && !(s.stars && dx < 40 && dy > 0 && dy < s.low + 36) && !(s.nook && dx < 46 && dy < 0 && dy > -s.r - 62); });
    let d = '', on = 14, last = null, dot = null; for (const q of wayPoints(n, w)) { if (last) on += Math.hypot(q[0] - last[0], q[1] - last[1]); last = q; if (on >= 14 && !(dot && Math.hypot(q[0] - dot[0], q[1] - dot[1]) < 12.5)) { on = 0; dot = q; if (free(...q)) d += `M${(q[0] / w * 100).toFixed(2)} ${q[1].toFixed(1)}h.01`; } }
    p.setAttribute('d', d);
  }
}
// Nook walks to a level that has just opened: he hops off the stone he stands on, beside its stars, goes along the dots and hops up on the next one. All points are where his feet are
const top = (l, w) => { const n = l.area, [x, y] = Ocean.NODES[n][LEVELS.filter(q => q.area === n).indexOf(l)]; return [x / 100 * w, y - SIZE(l)[0]]; };
const hop = (a, b, high = 24) => [...Array(7).keys()].map(i => { const t = i / 6; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * high * t * (1 - t)]; });
function stroll(d, pts, end, how) {   // d: Nook, as he stands at the end of it
  let far = 0; const at = pts.map((p, i) => far += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), tr = d.parentNode; tr.classList.add('walks');
  return d.animate(pts.map((p, i) => ({ transform: `translate(${(p[0] - end[0]).toFixed(1)}px,${(p[1] - end[1]).toFixed(1)}px)`, offset: at[i] / far })), { easing: 'ease-in-out', ...how }).finished.catch(() => {}).then(() => tr.classList.remove('walks'));
}
function walk(id) {
  if (opening) { const w = walkOn(id); if (w) return w; }
  const d = $('sub'), b = document.querySelector(`.lvl[data-id="${id}"]`); if (calm() || !d || !b || d.parentNode !== b.parentNode) return Promise.resolve();
  const l = byId(id), was = LEVELS.filter(q => q.area === l.area), i = was.indexOf(l), w = d.parentNode.clientWidth, end = top(l, w); let pts;
  if (i) {
    const from = was[i - 1], start = top(from, w), [sx, sy] = [start[0], start[1] + SIZE(from)[0]], ey = end[1] + SIZE(l)[0], way = wayPoints(l.area, w).slice((i - 1) * 90, i * 90 + 1);
    const side = Math.sign(end[0] - sx) || 1, clear = SIZE(from)[0] + 36, ok = way.filter(([x, y]) => (Math.abs(x - sx) > clear || y - sy > SIZE(from)[1] + 84) && Math.hypot(x - end[0], y - ey) > SIZE(l)[0] + 14 && y > sy - 20);
    const out = [Math.max(36, Math.min(w - 36, sx + side * clear)), sy + 16];
    pts = ok.length > 8 ? [...hop(start, ok[0]), ...ok.filter((q, k) => k % 8 === 7), ...hop(ok.at(-1), end)] : [...hop(start, out, 16), ...hop(out, end, 30).slice(1)];
  } else { const [x, y] = end; pts = [...Array(15).keys()].map(k => { const t = k / 14, m = 1 - t; return [m * m * m * w / 2 + 3 * m * m * t * w / 2 + 3 * m * t * t * x + t ** 3 * x, m * m * m * -22 + 3 * m * m * t * y * .4 + 3 * m * t * t * y * .3 + t ** 3 * y]; }); }   // to the first level of a place he comes down from above
  return stroll(d, pts, end, { duration: 1150 });
}
// out of one place into the next: off the head of the guardian who sleeps there, round him and his stars, through the opening, and on to the first level behind it
function walkOn(id) {
  const d = $('sub'), l = byId(id), n = l.area, was = document.querySelector(`.zone[data-z="${n - 1}"] .trail`); if (n - 1 !== opening.n || !was || !d || d.parentNode.closest('.zone').dataset.z !== String(n) || LEVELS.find(l => l.area === n).id !== id) return null;
  const A = was.getBoundingClientRect(), B = d.parentNode.getBoundingClientRect(), end = top(l, B.width), boss = LEVELS.findLast(q => q.area === n - 1), up = A.top - B.top, mid = A.left - B.left + A.width / 2, [, y] = Ocean.NODES[n - 1].at(-1), side = Math.sign(end[0] - B.width / 2) || 1, low = up + Ocean.tall(n - 1);
  const pts = [...hop([mid, up + y - SIZE(boss)[0]], [mid + side * 90, up + y + 6], 20), [mid + side * 94, up + y + 60], [mid + side * 84, up + y + 104], [mid + side * 40, low + 38], [mid + side * 6, low + 84]], [x0, y0] = pts.at(-1);
  for (let k = 1; k < 13; k++) { const t = k / 12, m = 1 - t; pts.push([m ** 3 * x0 + 3 * m * m * t * (x0 - side * 4) + 3 * m * t * t * end[0] + t ** 3 * end[0], m ** 3 * y0 + 3 * m * m * t * (y0 + (end[1] - y0) * .4) + 3 * m * t * t * (end[1] - 50) + t ** 3 * end[1]]); }
  // on a low screen the level lies below: the map follows, unless the player has moved it meanwhile
  const m = $('map'), y1 = m.scrollTop, mine = epoch, off = d.getBoundingClientRect().bottom + 40 - innerHeight; if (off > 0) setTimeout(() => { if (mine === epoch && Math.abs(m.scrollTop - y1) < 2) m.scrollBy({ top: off + m.clientHeight * .3, behavior: 'smooth' }); }, 1000);
  return stroll(d, pts, end, { duration: 1500, delay: 900, fill: 'backwards' });
}
function goMap(at, came = false) {   // came: through the gate, so the map stands where that way ends and not where the player is up to
  at ||= worldOf(current()) && !S.through ? 104 : current();   // the first time to space goes through the gate
  epoch++; screen = 'map'; busy = false; $('app').classList.remove('inlevel'); $('play').classList.remove('moving'); $('sky').classList.remove('still'); stopNudge();
  if (S.game?.over) S.game = null;   // left while a finished level was still playing out: its result is saved already, there is nothing to carry on
  $('play').hidden = true; $('map').hidden = false; $('sky').hidden = true; $('backBtn').hidden = $('rulesBtn').hidden = true;
  look(area(at)); title('PEBBLE TIDE');   // the stars are counted place by place on the map, and in all under Stats
  drawMap(came && at); paintSea();
  const b = document.querySelector(`.lvl[data-id="${at}"]`);
  if (b) $('map').scrollTop += b.getBoundingClientRect().top - $('map').getBoundingClientRect().top - $('map').clientHeight * .42;
  if (came) {   // in space the gate, the name and the first level, from the top; in the sea its last opponent and the gate. On a low screen the end of the way counts most
    const m = $('map'), top = m.getBoundingClientRect().top, low = (world ? b.querySelector('.stone') : $('gate')).getBoundingClientRect().bottom - top + Math.min(124, innerHeight * .2) * .7 - m.clientHeight;   // clear of the shade at the bottom
    if (world) m.scrollTop = Math.max(0, Math.min(low + m.scrollTop, document.querySelector('.zone h2').getBoundingClientRect().top - top + m.scrollTop - head - 34)); else if (low > 0) m.scrollTop += low;
  }
  const n = won; won = -1; opening = null;
  if (n >= 0 && openAfter(n)) {
    const e = document.querySelector(`.zone[data-z="${n}"] .trail`);
    if (e && !calm()) $('map').scrollTop += e.getBoundingClientRect().top + Ocean.NODES[n].at(-1)[1] - 52 - $('map').getBoundingClientRect().top - Math.max(head + 54, Math.min(150, $('map').clientHeight * .18));   // the opponent high up, but with room for Nook on his head below the title, so that the ground below it is seen, and on most screens the next level too
    const run = breakOpen(n); if (run) { const now = opening = { n, run }; run.then(() => { if (opening === now) opening = null; }); }
  }
  tint(); save();
}
let tinted = [];   // the colours the header has now
const close = (a, b) => !!a && [1, 3, 5].every(i => Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)) < 5);
function tint(e) {   // scrolling down the map goes from the sunset into the deep
  if (screen !== 'map') return;
  // the page's data-area stays as it was when the map opened: writing it at every border restyled the whole map, a stop of
  // some 200 ms on a phone. Nothing on the map needs it, the water is painted by paintSea and the header coloured below
  const under = document.querySelector('.top').getBoundingClientRect().bottom;   // a sign fades away whole, it is never cut by the header
  [...document.querySelectorAll('.zone h2,.zone h2+p,.zone .zst')].map(e => [e, String(+Math.max(0, Math.min(1, (e.getBoundingClientRect().top - under - 4) / 26)).toFixed(2))]).forEach(([e, o]) => { if (e.style.opacity !== o) e.style.opacity = o; });   // all measured first, then only what changed is written
  const m = $('map'), foot = m.scrollTop + m.clientHeight, z = world ? (stops.findLast(s => s[0] < foot) || stops[0])?.[1] || '' : ''; if ((m.dataset.foot || '') !== z) m.dataset.foot = z;   // in space the fade at the bottom has the dark of the stop it lies on
  if (depth.length) { const y = Math.max(0, m.scrollTop), c = barAt(y), low = barAt(y + head);
    if (e?.type === 'scroll' && document.body.classList.contains('tinted') && close(tinted[0], c) && close(tinted[1], low)) return;   // on the way, a step nobody can see is not worth painting the header again; where the map stops it is exact
    tinted = [c, low]; tintTop(c, low);   // its upper and its lower edge each take the colour of the sky at their own height
    if ($('cel').hidden && !document.querySelector('dialog[open]')) bar(c); }
}
$('map').addEventListener('scroll', tint, { passive: true });

// ---------- cards ----------
const HEART = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 90C14 64 6 46 8 32C12 10 38 8 50 28C62 8 88 10 92 32C94 46 86 64 50 90Z" fill="#e8425c" stroke="#ffd0c8" stroke-width="5"/><ellipse cx="30" cy="32" rx="9" ry="6" fill="#fff" opacity=".7" transform="rotate(-35 30 32)"/></svg>');
const beside = lv => !!(lv.tug || lv.build || lv.side), sayOf = lv => Stages[lv.side?.scene];
const mark1 = (lv, done) => lv.tug ? Beside.chest(done) : lv.build ? Beside.keep(done) : Scenes.icon(lv.side.scene, done);   // its sign: not done yet, or done
const stake = lv => lv.build ? Beside.castle(!!S.best[lv.id]) : mark1(lv, !!S.best[lv.id]);   // what a mini or medium stop is about, as it is now: the chest shut or open, the castle begun or finished
const aim = lv => lv.tug ? Beside.chest(true) : lv.build ? Beside.goal() : Scenes.goal(lv.side.scene);   // its goal: how it ends, whether it is won already or not
const TOWER = { 0: 'shell', 1: 'star', 3: 'snail' }, both = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0];   // what the towers of the castle are called
// what was still to do, in words anyone understands, without the steps nobody has counted
const short = {
  tug: g => `The chest was ${g.left <= g.n * .25 ? 'nearly there' : g.left <= g.n * .5 ? 'more than halfway to Nook' : 'still closer to the crab'}`,
  build: (g, lv) => { const l = g.parts.flatMap((n, i) => n ? [TOWER[lv.build.kinds[i]]] : []); return l.length > 1 ? `${['', '', 'Two', 'Three'][l.length]} towers were not finished` : `The ${l[0]} tower was not finished`; },
  side: (g, lv) => sayOf(lv).lost(g.left),
  boss: (g, lv) => `${lv.name} had ${num(g.left)} of ${num(g.n)} left`,
};
const GOAL = {
  tug: (g, lv) => [aim(lv), 'Pull the chest to Nook'],
  build: (g, lv) => [aim(lv), 'Build the castle'],
  side: (g, lv) => [aim(lv), sayOf(lv).aim],
  score: g => [Art.score(), `Score ${num(g.n)} points`], sand: g => [Art.sand(1), T.sand(g.n)],
  rock: g => [Art.rock(1), T.rock(g.n)], bottle: g => [Art.piece({ b: 1 }), `Bring ${plural(g.n, 'bottle')} ashore`],
  nova: g => [Art.nova(), `Set off ${plural(g.n, 'nova')}`],
  door: g => [Art.doorway(), `Swap through a door ${['', 'once', 'twice'][g.n] || num(g.n) + ' times'}`],
  lift: g => [Art.lift(), `Launch ${plural(g.n, 'shuttle')}`],
  boss: (g, lv) => [HEART, `Beat ${lv.name}`],
  k: g => [Art.piece({ k: g.k, s: 0 }), `Clear ${num(g.n)} ${K[g.k].many}`],
};
const starRow = n => [1, 2, 3].map(q => `<img class="${q <= n ? 'on' : ''}" src="${Art.star(q <= n)}" alt="">`).join('');
// The two small signs under the goals: how many moves there are, and the best score so far
const SIGN = { moves: '<path d="M4 8.500H18M14 4L18.500 8.500L14 13M20 15.500H6M10 11L5.500 15.500L10 20"/>', best: '<path d="M7 4H17V10A5 5 0 0 1 7 10ZM7 6H3.500Q3.500 11 7.500 11M17 6H20.500Q20.500 11 16.500 11M12 15V19M8 20H16"/>' };
const sign = (k, words) => `<span class="sign"><svg viewBox="0 0 24 24" aria-hidden="true">${SIGN[k]}</svg>${words}</span>`;
let cardYes = null, cardNo = null, cardAway = null;   // cardAway: what Back and Esc do
function card({ kick, head, scene, at: place, stars = -1, goals = '', signs = '', note = '', yes, no, onYes, onNo, onAway = onNo }) {
  $('card').dataset.area = place; $('cScene').innerHTML = Ocean.scene(place, scene);
  $('cKick').textContent = kick; $('cTitle').textContent = head;
  $('cStars').hidden = stars < 0; $('cStars').innerHTML = stars < 0 ? '' : starRow(stars);
  $('cGoals').innerHTML = goals; $('cGoals').hidden = !goals; $('cNote').innerHTML = signs; $('cNote').append(note); $('card').classList.toggle('both', !!(signs && note)); $('cNote').hidden = !note && !signs;
  $('cYes').textContent = yes; $('cNo').textContent = no || ''; $('cNo').hidden = !no; $('cYes').parentNode.classList.toggle('one', !no);
  cardYes = onYes; cardNo = onNo || null; cardAway = onAway || null;
  if (!$('card').open) $('card').showModal();
  bar(dimmed(topColour())); setTimeout(warm, 450);   // once the card stands still
  snug(); fitLine($('cTitle'), 19); fitLine($('cYes'), 13); fitLine($('cNo'), 13); $('cYes').focus({ preventScroll: true });
}
// Words that break into two lines take only the width of the longer one, so that a row is in the middle by what is to be seen of it
function snug() {
  const l = [...$('cGoals').querySelectorAll('.gline>span')]; l.forEach(e => { e.style.width = ''; });
  l.map(e => { const r = document.createRange(); r.selectNodeContents(e); const q = [...r.getClientRects()], k = e.getBoundingClientRect().width / e.offsetWidth || 1; return new Set(q.map(x => Math.round(x.top))).size > 1 ? Math.ceil((Math.max(...q.map(x => x.right)) - Math.min(...q.map(x => x.left))) / k) + 1 : 0; }).forEach((w, i) => { if (w) l[i].style.width = w + 'px'; });
}
const shut = fn => () => { const f = fn(); $('card').close(); f && f(); };
$('cYes').onclick = shut(() => cardYes); $('cNo').onclick = shut(() => cardNo);
$('card').addEventListener('cancel', e => { e.preventDefault(); shut(() => cardAway)(); });
const goalLines = (lv, list = E.goals(lv)) => list.map(g => { const [src, t] = GOAL[g.t](g, lv); return `<div class="gline${beside(lv) ? ' wide' : ''}"><img src="${src}" alt="" decoding="sync"><span>${t}</span></div>`; }).join('');
// Before the level: what to do, and what works against it
const line = (src, t, wide = ' wide') => `<div class="gline${wide}"><img src="${src}" alt="" decoding="sync"><span>${t}</span></div>`;
const plan = lv => goalLines(lv) + (lv.tug ? line(Beside.crab('smug'), 'The crab pulls back') : lv.build ? line(Beside.wave(), 'A wave washes sand away') : sayOf(lv)?.foe ? line(Scenes.icon(lv.side.scene, 'foe'), sayOf(lv).foe) : '');
// a guardian that is beaten sleeps on the map, and so it does on its card
const portrait = lv => lv.boss ? `<div${S.best[lv.id] ? ' data-mood="sleep"' : ''} style="display:contents">${Ocean.boss(lv.area)}</div>` : beside(lv) ? `<img class="preview" src="${stake(lv)}" alt="">` : Ocean.preview(lv);
function askLevel(id) {
  const lv = byId(id), best = S.best[id], g = S.game, mine = g && g.lv === id && g.used > 0;
  card({ kick: lv.label || AREAS[lv.area].name, head: lv.name, stars: best ? best.stars : 0, goals: plan(lv),
    scene: portrait(lv), at: lv.area,
    signs: `<span class="signs">${sign('moves', mine ? `${plural(g.moves, 'move')} left` : `${lv.moves} moves`)}${best ? sign('best', `Best ${num(best.score)}`) : ''}</span>`,
    note: !mine && g && g.used > 0 ? `This ends your unfinished game on ${called(byId(g.lv))}.` : '',
    yes: mine ? 'Carry on' : lv.boss ? 'Battle' : 'Play', no: mine ? 'Start again' : 'Close',
    onYes: () => mine ? enter() : begin(id), onNo: mine ? () => begin(id) : null, onAway: null });   // Back only closes it: the game under way is never thrown away by it
}
const full = lv => !lv.label ? lv.name : `${lv.label}, ${lv.name}`;
const called = lv => !lv.label ? lv.name : `level ${lv.no}`;
function lockedNote(id) { const p = before(id); card({ kick: byId(id).label || byId(id).name, head: 'Not open yet', scene: `<div class="who">${Ocean.own(Art.nook())}</div>`, at: area(id), note: `${p.boss ? 'Beat' : 'Clear'} ${called(p)} to open this one.`, yes: 'OK' }); }

// ---------- a level ----------
let told = {}, toldStone = [], toldStar = false, pits = new Map(), pads = new Map(), doors = [], mark = null, shown = null, pcs = new Map(), cells = [], side = null, toldFall = false, toldTwo = false, waving = false, sel = -1, cur = 0, talkT = 0;
function begin(id, seed) {
  S.tries++; S.last = id;
  S.game = E.start(byId(id), seed ?? crypto.getRandomValues(new Int32Array(1))[0]);
  save(); enter();
}
function enter() {
  epoch++; landing = flights = 0; waving = false; screen = 'play'; busy = false; $('app').classList.add('inlevel'); $('play').classList.remove('moving'); $('sky').classList.remove('still'); sel = -1;
  const lv = LV();
  $('map').hidden = true; $('sky').hidden = false; $('play').hidden = false; $('backBtn').hidden = $('rulesBtn').hidden = false;
  look(area(lv.id)); setStage(lv); title(lv.name.toUpperCase(), lv.label);   // the stage first: on its side the board's shape decides how wide the header is
  $('blow').textContent = '';
  told = { ...S.game.charge };
  cur = S.game.c.findIndex(c => c.p);
  build(); sync(); hud(true); nook(''); say(tip(), true); fit(); setMood(baseMood());   // the panel and the words first: three goals or a second line make them taller, and the board gets the room that is left
  arrive(); restNudge(); warm();
}
// One stage for all that is played against someone: the same places for the picture, the two signs and the bar, whoever is on it
function setStage(lv) {
  const own = lv.boss ? ['Weak spot', 'Strikes in'] : lv.tug ? ['Pulls most', 'Pulls in'] : lv.build ? ['', 'Wave in'] : lv.side ? sayOf(lv).signs || ['', ''] : null, b = $('boss'), pic = $('bossPic');
  side?.close?.(); side = null; b.classList.remove('won'); $('app').style.setProperty('--rh', S.game.H / S.game.W); $('app').style.setProperty('--wide', S.game.W); b.hidden = !own; $('app').classList.toggle('staged', !!own); b.dataset.on = lv.boss ? 'boss' : lv.tug ? 'tug' : 'paint'; delete pic.dataset.mood; if (!own) { pic.replaceChildren(); return; }   // the picture of the level before is taken away: unseen it would go on being painted
  [$('weakLbl').textContent, $('soonLbl').textContent] = own; $('soon').textContent = ''; $('weak').dataset.k = ''; $('weak').innerHTML = lv.tug ? `<img class="dots" src="${Beside.dots()}" alt="five or more in a row">` : lv.side && sayOf(lv).mark ? (k => `<img src="${Art.piece({ k, s: 0 })}" alt="${K[k].many}">`)(sayOf(lv).mark(lv.side)) : '';
  $('hp').innerHTML = '<i></i>';
  const live = { calm, held: () => $('play').classList.contains('moving') && !$('boss').classList.contains('won') || $('menu').open, seen: () => screen === 'play' && !!S.game };
  if (lv.boss) pic.innerHTML = Ocean.boss(lv.area); else if (lv.tug) side = Beside.open(pic, lv, { nook: Art.nook(), ground: bed => Scenes.open(bed, 'tug', live).set({}) });
  else side = Scenes.open(pic, lv.side ? lv.side.scene : 'castle', { ...sayOf(lv)?.open?.(lv.side), ...live, pics: (lv.build?.kinds || [0, 1, 2, 3, 4, 5]).map(k => Art.piece({ k, s: 0 })) });
}
function fit() {
  spot = null;
  if (screen !== 'play' || !S.game) return;
  const st = $('stage'), cs = getComputedStyle(st), w = st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const across = getComputedStyle($('play')).display === 'grid', c = Math.floor(Math.min(w / S.game.W, h / S.game.H, innerHeight >= 1150 || across ? 84 : 64) * 2) / 2;
  $('board').style.cssText = `--c:${c}px;width:${c * S.game.W}px;height:${c * S.game.H}px`;
  // the words stand 20 px higher than their own room, if that leaves another 20 px free under the board (or the shore line under it). Where there is less, they go no higher than halfway between it
  // and what reaches up highest below them, a power or the top of Nook's shell. They are only drawn there: their room stays, so nothing else moves
  const t = $('say'), over = (h - c * S.game.H) / 2 + parseFloat(cs.paddingBottom) - (LV().goal.bottle ? 7 : 0), n = $('nook'), under = Math.min($('p-swim').offsetTop, n.offsetTop + n.offsetHeight * .04) - t.offsetTop - t.offsetHeight;
  t.style.transform = across ? '' : `translateY(${-Math.round(over >= 40 ? 20 : Math.max(0, Math.min(20, (over - under) / 2)))}px)`;
  clearSky();
  const cv = $('fx'), r = Math.min(2, devicePixelRatio || 1); cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r;
  drawAhead();
}
const settle = () => { fit(); if (screen === 'map') { paintSea(); tint(); } fitTitle(); if (screen === 'play' && S.game) fitGoals(); if ($('card').open) snug(); }, sizes = new ResizeObserver(settle);
for (const e of [$('app'), $('stage'), document.querySelector('.top')]) sizes.observe(e);   // the header by itself too: the strip beside a camera can come or go after the page has its new size
let turnT = 0; const turned = () => { clearTimeout(turnT); turnT = setTimeout(settle, 400); };   // and once more when a turn is over, or the game is back on the screen
addEventListener('orientationchange', turned); addEventListener('pageshow', turned); document.addEventListener('visibilitychange', () => { if (!document.hidden) turned(); });
const at = (e, i) => { const [x, y] = E.xy(S.game, i); e.style.transform = `translate(${x * 100}%,${y * 100}%)`; };
function build() {   // the ground: places, sand and the shore line; it stays put while the pieces move
  const st = S.game, b = $('board'); b.replaceChildren(); pcs.clear(); cells = [];
  const has = (x, y) => { const i = E.ix(st, x, y); return i >= 0 && !st.c[i].h; };
  st.c.forEach((c, i) => {
    if (c.h) return;
    const [x, y] = E.xy(st, i), d = el('cell' + ((x + y) % 2 ? ' alt' : '')), q = (a, e) => a || e ? 3 : 15;
    d.style.borderRadius = [q(has(x, y - 1), has(x - 1, y)), q(has(x, y - 1), has(x + 1, y)), q(has(x, y + 1), has(x + 1, y)), q(has(x, y + 1), has(x - 1, y))].map(v => v + 'px').join(' ');
    if (LV().goal.bottle && E.shore(st, x) === i) d.classList.add('shore'); if (halves()) d.classList.add(['l', 'mid', 'r'][Math.sign(x - (st.W - 1) / 2) + 1]);
    at(d, i); b.append(d); cells[i] = { d, sand: null, over: null, sn: 0, on: 0, nn: 0 };
  });
  pits.clear(); E.holes(LV()).forEach((i, k) => { const h = el('pit', `<i><img src="${Art.hole()}" alt="" style="--n:${[144, 176, 128, 160, 192][k % 5]};--q:${k * 29}"></i>`); at(h, i); b.append(h); pits.set(i, h.firstChild); });
  pads.clear(); E.pads(LV()).forEach(i => { const h = el('pad', `<i><img alt=""><img class="ship" src="${Art.shuttle()}" alt=""></i>`), [pad, ship] = h.querySelectorAll('img'); at(h, i); b.append(h); pads.set(i, { pad, ship, n: -1 }); });
  doors = (st.doors || []).map((d, n) => d.map(i => { const h = el('door', `<i><img src="${Art.door(n)}" alt=""></i>`); at(h, i); b.append(h); return h; }));
  mark = null; if (st.star) { mark = { ring: el('mark', `<i><img src="${Art.mark()}" alt=""></i>`), n: el('markn', '<b></b>'), at: -1, wait: -1 }; b.append(mark.ring, mark.n); ring(st.star); }
  if (pads.size) { padPics = [...Array(E.TANK + 1).keys()].map(n => Art.pad(n)).concat(Art.flame()).map(src => { const im = new Image(); im.src = src; im.decode().catch(() => {}); return im; }); fuel(st.fuel); }
  const c = el(''); c.id = 'cursor'; b.append(c); at(c, cur);
}
// The ring for the next star, with the moves left until then. It glows before the last of them, and only then
function ring({ at: i, wait }) {
  if (!mark) return;
  if (mark.at !== i) { at(mark.ring, i); at(mark.n, i); if (mark.at >= 0 && !calm()) for (const e of [mark.ring, mark.n]) move(e.firstChild, [{ transform: 'scale(2)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'ease-out' }); mark.at = i; }
  if (mark.wait === wait) return;
  mark.wait = wait; mark.n.firstChild.textContent = wait || ''; mark.n.hidden = !wait; mark.ring.querySelector('b')?.remove(); if (wait === 1) mark.ring.append(document.createElement('b'));
}
// The doors light up only while they have something to say: the one across from the piece you picked up, or both in a hint
const doorAt = i => { const n = (S.game.doors || []).findIndex(d => d.includes(i)); return n < 0 ? null : { n, e: doors[n][S.game.doors[n].indexOf(i)] }; };
function light(list) { $('board').querySelectorAll('.door b').forEach(e => e.remove()); list.forEach(i => { const d = doorAt(i); if (d) d.e.append(Object.assign(document.createElement('b'), { className: d.n ? 'gold' : '' })); }); }
function linkUp(a, b, life = .7) { const d = doorAt(a); if (!d || calm()) return; const [x, y, c] = centre(a), [X, Y] = centre(b); add({ t: 'beam', x, y, X, Y, col: d.n ? '#ffe08a' : '#aefbe6', bend: c * .7, life }); }
// Load the Raft and Two Tanks: the left and the right of the board belong to a side each, the middle to the one that has less. These two have the light shade together (data-low)
const halves = () => LV().side?.rule === 'raft';
let padPics = [];   // every state of a pad and the flame, held ready so that none has to be worked out in the middle of a launch
function fuel(list) { let k = 0; for (const p of pads.values()) { const n = list[k++]; if (p.n !== n) { p.pad.src = Art.pad(n); if (n > p.n && p.n >= 0 && !calm()) move(p.ship, [{ transform: 'none' }, { transform: `scale(${n >= E.TANK ? 1.3 : 1.12})` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); p.n = n; } } }
function ground(i, sand, rock, net) {   // draws what a place has on it, only when it changed
  const q = cells[i]; if (!q) return;
  const layer = (key, src, cls) => { if (!src) { q[key]?.remove(); q[key] = null; return; } if (!q[key]) { q[key] = el(cls, '<img alt="">'); at(q[key], i); cls === 'sand' ? q.d.after(q[key]) : $('board').append(q[key]); } q[key].firstChild.src = src; };
  if (q.sn !== sand) { layer('sand', sand && Art.sand(sand), 'sand'); q.sn = sand; }
  const o = rock ? 'r' + rock : net ? 'n' : 0;
  if (q.on !== o) { layer('over', rock ? Art.rock(rock) : net ? Art.kelp() : '', 'over'); q.on = o; }
}
// The pieces of a level are drawn once, at the size they have on this screen, and kept as plain pictures. Every wave brings some
// twenty new pieces, and as SVG each of them had its colours and its blurred shadow worked out again. One at a time, a little after
// the level opens; until its picture is there, a piece is shown as the SVG it is made from
let ready = new Map(), readyAt = 0;
async function drawAhead() {
  const lv = LV(), size = parseFloat($('board').style.getPropertyValue('--c')) * (devicePixelRatio || 1), key = `${world} ${lv.id} ${size}`; if (readyAt === key || fast) return;
  readyAt = key; const old = ready, all = ready = new Map();
  const list = [...lv.kinds.flatMap(k => [0, 'h', 'v', 'o', 'k'].map(s => ({ k, s }))), { k: -1, s: 'p' }, { k: -3, s: 'O' }, ...lv.goal.bottle ? [{ k: -2, s: 0, b: 1 }] : []];
  for (const p of list) {
    const src = Art.onBoard(p), im = new Image(), cv = document.createElement('canvas'), pic = new Image(); im.src = src;
    try {
      await im.decode(); if (ready !== all) break;
      cv.width = cv.height = Math.ceil(size * (p.s ? 1.1136 : 1.044)); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      const blob = await new Promise(done => cv.toBlob(done)); pic.src = URL.createObjectURL(blob); await pic.decode(); all.set(src, pic);   // the picture is held here, so a new piece has it at once
    } catch { break; }
    await new Promise(go => setTimeout(go, 20));
  }
  setTimeout(() => old.forEach(q => URL.revokeObjectURL(q.src)), 5000);
}
function pc(p, i) {
  let e = pcs.get(p.id ?? p.i);
  if (!e) { e = el('pc', '<img alt="">'); pcs.set(p.id ?? p.i, e); $('board').append(e); }
  const key = `${p.k}${p.s}${p.b || ''}`;
  if (e.dataset.key !== key) { e.dataset.key = key; e.className = 'pc' + (p.s ? ` sp s-${p.s}` : ''); const src = Art.onBoard(p); e.firstChild.src = ready.get(src)?.src || src; }
  if (i !== undefined) at(e, i);
  return e;
}
function sync() {   // the screen is made to match the game exactly
  const live = new Set();
  S.game.c.forEach((c, i) => { if (c.h) return; ground(i, c.sand, c.rock, c.net); if (c.p) { live.add(c.p.i); const e = pc(c.p, i); e.getAnimations().forEach(a => a.cancel()); } });
  for (const [id, e] of pcs) if (!live.has(id)) { e.remove(); pcs.delete(id); }
  doors.forEach((d, n) => d.forEach((e, k) => at(e, S.game.doors[n][k]))); if (S.game.star) ring(S.game.star); if (side?.state && S.game.side && 'wait' in side.state) side.state.wait = S.game.side.wait; if (side && S.game.over !== 'won' && !side.state?.T && (fast || !flights && performance.now() >= landing) && !(S.game.side && Object.entries(S.game.side).every(([k, v]) => JSON.stringify(side.state[k]) === JSON.stringify(v)))) side.set(S.game.build || S.game.side || S.game);   // a wave that is running finishes, and what is still flying over lands: both leave what the rules say. What stands right already may move on in peace
  if (pads.size) { fuel(S.game.fuel); pads.forEach(p => { p.ship.style.opacity = ''; }); }
  // on a phone that draws late, the timers can be done before what they started: nothing of the move may still fade or fly over the finished board
  const now = new Set(pcs.values()); $('board').querySelectorAll('.pc').forEach(e => now.has(e) || e.remove()); $('app').querySelectorAll(':scope>.hop,:scope>.drift,:scope>.lift,:scope>.falling').forEach(e => e.remove());
  shown = tally(S.game);
}
const tally = st => ({ score: st.score, moves: st.moves, got: structuredClone(st.got), boss: st.boss && { ...st.boss }, tug: st.tug && { ...st.tug }, build: st.build && structuredClone(st.build), side: st.side && structuredClone(st.side) });
function arrive() {   // the board drops in, column by column
  if (calm()) return;
  S.game.c.forEach((c, i) => { if (!c.p) return; const [x, y] = E.xy(S.game, i), e = pcs.get(c.p.i); e.animate([{ transform: `translate(${x * 100}%,${(y - S.game.H - 1) * 100}%)`, opacity: 0 }, { opacity: 1, offset: .3 }, { transform: `translate(${x * 100}%,${y * 100}%)` }], { duration: 420, delay: 35 * Math.abs(x - (S.game.W - 1) / 2) + (S.game.H - y) * 26, easing: 'cubic-bezier(.3,1.25,.5,1)', fill: 'backwards' }); });
}
// Starts a short CSS movement, again if it is still going. Taking the class off and on only works with a layout of the whole page in between
function again(e, cls) {
  if (!e.classList.contains(cls)) { e.classList.add(cls); return; }
  const a = e.getAnimations({ subtree: true }).find(q => q.animationName === cls);
  if (a) a.currentTime = 0; else if (!calm()) { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }
}
$('play').addEventListener('animationend', e => { const c = e.animationName; if (['pop', 'hop', 'quake'].includes(c)) e.target.closest('.' + c)?.classList.remove(c); });
const pop = e => again(e, 'pop');
// The last number of the goals and the score must not read as one. Where 12 px between them do not fit, the goals get smaller, and only then the score. Measured with the widest
// numbers there can be, so nothing changes its size in the middle of a level: a 0 is the widest digit, and on the way down from 14 the 10 is wider
const WIDE = [73, 60, 64, 64, 71, 65, 69, 63, 71, 69], widest = n => { let best = n, most = 0; for (let m = n; m > 0 && m > n - 100; m--) { const w = [...String(m)].reduce((s, d) => s + WIDE[d], 0); if (w > most) most = w, best = m; } return best; };
function fitGoals() {
  const e = $('goals'), v = $('vScore'), rows = [...e.children], spans = rows.map(d => d.lastChild), was = [v, ...spans].map(q => q.textContent); if (!e.clientWidth || !rows.length) return;
  const wide = q => { const r = document.createRange(); r.selectNodeContents(q); return r.getBoundingClientRect(); }, list = E.goals(LV()), size = (g, s) => { e.style.setProperty('--g', g); rows.forEach(d => { d.style.fontSize = ''; if (g < 1) d.style.fontSize = parseFloat(getComputedStyle(d).fontSize) * g + 'px'; }); v.style.setProperty('--s', s); };
  spans.forEach((q, i) => { if (was[i + 1] !== '') q.textContent = num(widest(list[i].n)); });
  const room = () => Math.min(...['8,000', '8,888', '80,000', '88,888'].map(t => { v.textContent = t; fitText(v, 9); return wide(v).left; })) - Math.max(...rows.map(d => wide(d).right));
  let g = 1, s = 1; size(g, s); while (room() < 12 && (g > .7 || s > .8)) { if (g > .7) g = +(g - .05).toFixed(2); else s = +(s - .05).toFixed(2); size(g, s); }
  [v, ...spans].forEach((q, i) => { q.textContent = was[i]; }); fitText(v, 9);
}
function hud(first) {
  const lv = LV(), list = E.left(shown, lv), set = (e, v) => { if (e.textContent !== v) { e.textContent = v; if (!first) pop(e); } };
  set($('vMoves'), String(shown.moves)); $('vMoves').classList.toggle('low', shown.moves <= 3);
  const was = $('vScore').textContent.length; $('vScore').textContent = num(shown.score); if (first || $('vScore').textContent.length !== was) fitText($('vScore'), 9);
  if (first) {
    $('goalLbl').textContent = list.length > 1 ? 'Goals' : 'Goal'; $('goals').classList.toggle('many', list.length > 2); $('goals').classList.toggle('alone', beside(lv));
    $('goals').innerHTML = list.map(g => `<div class="goal"><img src="${GOAL[g.t](g, lv)[0]}" alt=""><span></span></div>`).join('');
  }
  [...$('goals').children].forEach((d, i) => { const g = list[i]; const plain = beside(lv);   // the stage shows how far these are, a number would only ask what it counts
    d.setAttribute('aria-label', `${GOAL[g.t](g, lv)[1]}: ${g.left ? plain ? 'under way' : num(g.left) + ' to go' : 'done'}`); d.classList.toggle('ok', !g.left); set(d.lastChild, g.left ? plain ? '' : num(g.left) : '\u2713'); });
  if (first) fitGoals();
  if (shown.boss) {
    const q = list.find(g => g.t === 'boss'); $('hp').firstChild.style.transform = `scaleX(${q.left / q.n})`; $('hp').setAttribute('aria-label', `${lv.name}’s health: ${num(q.left)} of ${num(q.n)}`);
    const spotNow = `${world} ${shown.boss.weak}`;   // the same number is another piece in the other world
    $('boss').classList.toggle('won', !q.left);   // beaten: the signs go, and nothing is counted any more
    if (q.left && $('weak').dataset.k !== spotNow) { $('weak').dataset.k = spotNow; $('weak').innerHTML = `<img src="${Art.piece({ k: shown.boss.weak, s: 0 })}" alt="${K[shown.boss.weak].many}">`; if (!first) pop($('weak')); }
    if (q.left) set($('soon'), String(shown.boss.wait)), $('soon').parentNode.classList.toggle('soon', shown.boss.wait === 1);
  }
  if (side) {
    const [g] = list; $('hp').firstChild.style.setProperty('--full', 1 - g.left / g.n);
    if (halves()) $('board').dataset.low = g.left ? E.Side.raft.low(shown.side) : '';
    $('hp').setAttribute('aria-label', shown.tug ? `The chest: ${Math.round((1 - g.left / g.n) * 100)}% of the way to Nook` : lv.side ? sayOf(lv).told(shown.side, lv.side) : shown.build.up.map((n, i) => `${TOWER[lv.build.kinds[i]]} tower: ${n} of ${lv.build.storeys} floors`).join(', '));
    const q = shown.tug || shown.build || { wait: sayOf(lv).soon?.(shown.side, lv.side) ?? '' }; set($('soon'), g.left ? String(q.wait) : lv.side ? '' : '\u2713'); $('soon').parentNode.classList.toggle('soon', g.left > 0 && q.wait === 1); if (lv.tug) { $('soonLbl').textContent = g.left ? 'Pulls in' : ''; if (!g.left) $('soon').textContent = ''; } if (lv.side) { $('soonLbl').textContent = g.left && (waving && sayOf(lv).now || sayOf(lv).signs?.[1]) || ''; if (waving && g.left) { $('soon').textContent = ''; $('soon').parentNode.classList.add('soon'); } } if (lv.build && g.left) { $('soonLbl').textContent = waving ? 'Wave!' : 'Wave in'; $('soon').textContent = waving ? '' : String(Math.max(1, q.wait)); $('soon').parentNode.classList.toggle('soon', waving || q.wait <= 1); } else if (lv.build) $('soonLbl').textContent = '';
  }
  drawPowers(); if ($('menu').open) drawNow();
  runLine(list, first);
}

// ---------- helpers: filled by clearing pieces, then one tap changes the board, without spending a move ----------
let due = {};   // helpers that will go off by themselves at the end of a won level: they glow until their turn comes
function drawPowers() {
  const g = S.game; if (!g) return;
  for (const p in E.POWER) {
    const b = $('p-' + p), q = due.g === g && due[p] ? 1 : Math.min(1, g.charge[p] / E.POWER[p].need), full = q >= 1;
    b.classList.toggle('ready', full); b.style.setProperty('--v', Math.round(q * 100));
    b.setAttribute('aria-label', `${T.power[p][0]}: ${T.power[p][1]}. ${full ? 'Ready' : Math.floor(q * 100) + '% full'}`);
  }
}
async function power(p) {
  const g = S.game; if (!g || screen !== 'play' || g.over || busy) return;
  const lv = LV(), mine = epoch, r = E.usePower(g, lv, p);
  if (!r.ok) { SND.nope(); say(`${T.power[p][0]} fills up as you clear pieces. ${num(Math.max(0, E.POWER[p].need - g.charge[p]))} to go.`); return; }
  busy = true; $('play').classList.add('moving'); $('sky').classList.add('still'); pick(-1); stopNudge(); told[p] = 0;
  SND.power(); nook('hop'); say(`${T.power[p][0]}: ${T.power[p][1]}.`); drawPowers(); pop($('p-' + p));
  await playOut(g, lv, r, mine);
}
for (const p in E.POWER) $('p-' + p).onclick = () => power(p);

// ---------- Nook ----------
// What Nook says when nothing else is to be said. Beside the board that is what comes next, when something does
function tip() {
  const lv = LV(), t = S.game.tug;
  if (t && t.wait === 1 && t.at) return 'After this move the crab pulls back.';
  return lv.side && sayOf(lv).tip?.(S.game.side, lv.side, K) || lv.tip;
}
// Words about something that happened stay for a while, and no longer than to the next move: what that does ends them, unless it has words of its own. If it is under way when their time is over, they go when it has ended.
// Words that say what to do now (holds: a function that tells whether they are still true) stay as long as they are. Only what comes next beside the board goes before them, once they had their time
let words = 0, past = 0, holds = null;   // a number for each thing said, and that of what was said before this move
function say(t, stay, still = null) { clearTimeout(talkT); words++; holds = still; $('say').textContent = t; if (!stay && S.game) talkT = setTimeout(hush, 4200); }
function hush() { if (screen !== 'play' || !S.game) return; if (busy) talkT = setTimeout(hush, 200); else { talkT = 0; rethink(); } }
const cheer = lv => lv.tug ? 'The chest is yours!' : lv.build ? 'The castle stands!' : lv.side ? sayOf(lv).won : 'Every goal reached!';
function rethink() {
  if (S.game.over === 'won') { if (!side && E.left(shown, LV()).every(g => !g.left) && $('say').textContent !== cheer(LV())) say(cheer(LV()), true); return; }   // won: from here on nobody needs to be told how it is played
  const t = S.game.over ? LV().tip : tip(); if (!S.game.over && t === LV().tip && holds?.() || t === $('say').textContent) return; say(t, true);
}
function turnPage() { if (past && past === words) { if (S.game.over || !talkT || !holds?.()) rethink(); } past = 0; }
const lies = s => () => S.game.c.some(c => c.p?.s === s);   // as long as such a piece is on the board
// what was said about the level's own thing is still true if it would be said again with nothing new done
const same = t => () => { const q = LV().side, s = S.game.side; return !!s && sayOf(LV()).say([{ ok: !(q.tip && Math.abs(s.l - s.r) >= q.tip), by: 0 }], s, q, K) === t; };
function nook(c) { const n = $('nook'); n.classList.toggle('sad', c === 'sad'); if (c === 'hop') again(n, 'hop'); else n.classList.remove('hop'); }
let nudgeT = 0;
function stopNudge() { clearTimeout(nudgeT); document.querySelectorAll('.nudge').forEach(e => e.classList.remove('nudge')); if (sel < 0 && doors.length) light([]); }
function showMove() {
  if (busy || screen !== 'play' || !S.game) return null;
  const m = E.moves(S.game).sort((a, b) => b.v - a.v)[0]; if (!m) return null;
  stopNudge(); if (m.door) light([m.a, m.b]);
  const [ax, ay] = E.xy(S.game, m.a), [bx, by] = m.door ? [ax, ay] : E.xy(S.game, m.b);   // two doors do not lean towards each other, they light up
  [[m.a, bx - ax, by - ay], [m.b, ax - bx, ay - by]].forEach(([i, x, y]) => { const e = pcs.get(S.game.c[i].p.i); e.style.setProperty('--nx', x * 16 + '%'); e.style.setProperty('--ny', y * 16 + '%'); void e.offsetWidth; e.classList.add('nudge'); });
  return m;
}
function restNudge() { stopNudge(); if (S.hints && !TEST) nudgeT = setTimeout(() => { if (!document.hidden && !document.querySelector('dialog[open]')) showMove(); restNudge(); }, 8000); }
$('nook').innerHTML = Art.nook();
$('nook').onclick = () => { SND.tap(); nook('hop'); if (showMove()) say(RM.matches ? 'Try the two pieces with a white frame.' : 'Try those two.'); };

// ---------- drops, waves and beams, on one canvas over everything ----------
// Tried in a thread of its own (commit 76e0c30): smoother while the page is busy, but where the graphics are the slow part it drew so
// many more frames that all the rest waited. Not without a measurement on a real phone
const cx = $('fx').getContext('2d'); let bits = [], rafOn = false, lastT = 0;
// Where the board is, measured once and kept until its size changes: measuring it for every splash made the phone lay the page out
// dozens of times in one step. Not kept while the board shakes, when it is a few pixels off
let spot = null, shaken = -1e9;
function centre(i) {
  let p = spot;
  if (!p) { const b = $('board').getBoundingClientRect(), a = $('fx').getBoundingClientRect(); p = [b.left - a.left, b.top - a.top, b.width]; if (performance.now() - shaken > 400) spot = p; }
  const c = p[2] / S.game.W, [x, y] = E.xy(S.game, i); return [p[0] + (x + .5) * c, p[1] + (y + .5) * c, c];
}
function add(b) { if (calm() || bits.length > 420) return; bits.push({ age: 0, ...b }); if (!rafOn) { rafOn = true; lastT = performance.now(); requestAnimationFrame(frame); } }
function splash(i, col, n = 7) { const [x, y, c] = centre(i); for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = c * (1.5 + Math.random() * 3.4); add({ t: 'd', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - c * 2, r: c * (.04 + Math.random() * .08), col: k % 3 ? col : '#ffffff', life: .45 + Math.random() * .3, g: c * 14 }); } }
function frame(now) {
  const dt = Math.min(.04, (now - lastT) / 1000), k = Math.min(2, devicePixelRatio || 1); lastT = now;
  cx.setTransform(k, 0, 0, k, 0, 0); cx.clearRect(0, 0, 9999, 9999);
  bits = bits.filter(b => (b.age += dt) < b.life);
  for (const b of bits) if (b.age >= 0) paint(cx, b, dt);
  cx.globalAlpha = 1;
  if (bits.length) requestAnimationFrame(frame); else { cx.clearRect(0, 0, 9999, 9999); rafOn = false; }
}
function paint(cx, b, dt) {
    const q = b.age / b.life; cx.globalAlpha = Math.min(1, (1 - q) * 1.8);
    if (b.t === 'd') { b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; cx.fillStyle = b.col; cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, 7); cx.fill(); }
    if (b.t === 'ring') { cx.strokeStyle = b.col; cx.lineWidth = b.w * (1 - q) + 1; cx.beginPath(); cx.arc(b.x, b.y, b.R * (1 - (1 - q) ** 3), 0, 7); cx.stroke(); }
    if (b.t === 'beam') { const p = Math.min(1, q * 2.6); cx.lineCap = 'round'; for (const [w, c] of [[9, b.col], [3, '#fff']]) { cx.strokeStyle = c; cx.lineWidth = w * (1 - q * .7); cx.beginPath(); cx.moveTo(b.x, b.y); cx.quadraticCurveTo((b.x + b.X) / 2 + b.bend, (b.y + b.Y) / 2 - b.bend, b.x + (b.X - b.x) * p, b.y + (b.Y - b.y) * p); cx.stroke(); } }
    if (b.t === 'gust') {   // solar wind: streaks of light blow along the row, each at its own pace
      cx.lineCap = 'round';
      for (let n = 0; n < 11; n++) {
        const v = .75 + (n * 7 % 11) / 22, head = b.x + b.W * Math.min(1.1, q * 1.45 * v), len = b.c * (1.1 + n % 4 * .5), y = b.y + ((n * 5 % 11) / 10 - .5) * b.c * .9 + Math.sin(q * 7 + n) * b.c * .07, x0 = Math.max(b.x, head - len), x1 = Math.min(b.x + b.W, head); if (x1 <= x0) continue;
        const g = cx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#ffb84d00'); g.addColorStop(1, n % 3 ? '#ffd76e' : '#fffbe6'); cx.strokeStyle = g; cx.lineWidth = b.c * (n % 3 ? .09 : .14); cx.beginPath(); cx.moveTo(x0, y); cx.lineTo(x1, y); cx.stroke();
      }
    }
    if (b.t === 'tide') {   // two wave fronts run out from the piece that started them
      cx.save(); cx.translate(b.x, b.y); if (b.v) cx.rotate(Math.PI / 2);
      const e = 1 - (1 - q) ** 2, h = b.c * .44;
      for (const [s, len] of [[-1, b.lo], [1, b.hi]]) {
        const L = len * e; if (L < 2) continue;
        const g = cx.createLinearGradient(0, 0, s * L, 0); [0, .6, 1].forEach((p, i) => g.addColorStop(p, T.fx.front[i]));
        if (b.beam) {   // in space: a straight beam with a round, bright head
          for (const [w, o] of [[.62, .45], [.26, 1]]) { cx.globalAlpha *= o; cx.fillStyle = g; const r = Math.min(h * w, L / 2); cx.beginPath(); cx.moveTo(0, -r); cx.lineTo(s * (L - r), -r); cx.arc(s * (L - r), 0, r, -Math.PI / 2, Math.PI / 2, s < 0); cx.lineTo(0, r); cx.closePath(); cx.fill(); cx.globalAlpha /= o; }
          continue;
        }
        cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, -h * .5);
        for (let x = 0; x <= L; x += 6) cx.lineTo(s * x, -h * (.55 + .45 * x / L) + Math.sin(x / 9 + b.age * 26) * h * .16);
        cx.arc(s * L, 0, h, -Math.PI / 2, Math.PI / 2, s < 0);
        for (let x = L; x >= 0; x -= 6) cx.lineTo(s * x, h * (.55 + .45 * x / L) + Math.sin(x / 9 + b.age * 26 + 2) * h * .16);
        cx.closePath(); cx.fill();
      }
      cx.restore();
    }
}
// A phone prepares each kind of drawing at its first use, and the picture stands still meanwhile: the first explosion of the day
// stuck for a moment. So each kind is used once, too faint to see, while the card of a level is read (or as the level opens)
let warmed = '';
function warm() {
  if (calm() || fast || warmed.includes(world + ',')) return; warmed += world + ',';
  const e = el('', `<canvas></canvas><b class="plus">+90</b><b class="shout">Wow!</b><b class="drift${world ? ' seed' : ''}"></b>`), cv = e.firstChild, k = Math.min(2, devicePixelRatio || 1);
  e.id = 'warm'; e.setAttribute('aria-hidden', 'true'); cv.width = cv.height = 200 * k; document.body.append(e);
  const g = cv.getContext('2d'), at = { x: 90, y: 90, life: 1, col: '#ffd76e' }, front = T.fx.front;
  const kinds = [{ t: 'd', vx: 0, vy: 0, g: 0, r: 4 }, { t: 'ring', w: 6, R: 50 }, { t: 'beam', X: 170, Y: 40, bend: 20 }, { t: 'tide', c: 46, lo: 80, hi: 80, beam: world, front }, ...world ? [{ t: 'gust', c: 46, W: 100 }] : []];
  let n = 0; const step = () => {
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, 200, 200); for (const b of kinds) { paint(g, { ...at, ...b, age: n % 2 ? .3 : .8 }, 0); g.globalAlpha = 1; }
    if (++n < 6) requestAnimationFrame(step); else setTimeout(() => e.remove(), 400);
  }; requestAnimationFrame(step);
}
// Every movement of a move being played back starts here, so that it can be found again to make it faster
let moving = [];
function move(e, frames, how) { const a = e.animate(frames, how); moving.push(a); return a; }
// A piece grows on its own square: the picture in it does. A scale on the piece itself would take hold of its place on the board too, and carry it off towards the corner
const grow = (e, from, most, how) => move(e.firstChild, [{ scale: from }, { scale: most }, { scale: 1 }], { easing: 'ease-out', fill: 'backwards', ...how });
function shout(t) { if (calm()) return; $('shout').textContent = t; move($('shout'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.1)', offset: .25 }, { opacity: 1, transform: 'scale(1)', offset: .7 }, { opacity: 0, transform: 'translateY(-30px)' }], { duration: 1000, easing: 'ease-out' }); }
function plus(i, n) {
  if (calm() || !n) return;
  const e = el('plus', `<b>+${num(n)}</b>`), [x, y] = E.xy(S.game, i); $('board').append(e);
  const [X, , c] = centre(i), wide = $('fx').width / Math.min(2, devicePixelRatio || 1), half = (num(n).length + 1) * c * .17 + 6, off = Math.max(half, Math.min(wide - half, X)) - X; if (off) e.firstChild.style.translate = off.toFixed(1) + 'px 0';   // a long number near the edge moves in, so that all of it can be read. Its width is worked out: measuring it would lay the page out in the middle of a move
  move(e, [{ transform: `translate(${x * 100}%,${y * 100}%) scale(.5)`, opacity: 0 }, { transform: `translate(${x * 100}%,${y * 100 - 20}%) scale(1.1)`, opacity: 1, offset: .3 }, { transform: `translate(${x * 100}%,${y * 100 - 75}%)`, opacity: 0 }], { duration: 850, easing: 'ease-out' }).onfinish = () => e.remove();
}
function flyToGoal(e, i, type, k, seen = {}) {   // what a goal asks for flies up to it. seen: where the goals are, measured once for all that fly together
  const n = E.goals(LV()).findIndex(g => g.t === type && (type !== 'k' || g.k === k)); if (n < 0 || calm() || !$('goals').children[n]) return;
  const [im, app] = seen[n] ||= [$('goals').children[n].firstChild.getBoundingClientRect(), $('app').getBoundingClientRect()], [x, y, c] = centre(i), f = new Image();
  f.src = e; f.style.cssText = `position:absolute;left:0;top:0;width:${c}px;height:${c}px;z-index:7`; $('app').append(f);
  const X = im.left - app.left + im.width / 2 - c / 2, Y = im.top - app.top + im.height / 2 - c / 2;
  move(f, [{ transform: `translate(${x - c / 2}px,${y - c / 2}px)` }, { transform: `translate(${(x + X) / 2 - c / 2 + (x - X) * .2}px,${(y + Y) / 2}px) scale(1.15)`, offset: .45 }, { transform: `translate(${X}px,${Y}px) scale(.55)`, opacity: .7 }], { duration: 560 + Math.random() * 160, easing: 'ease-in' }).onfinish = () => f.remove();
}
// What counts beside the board flies over there, so that anyone sees which line did it: to the rope, or to the place of the part it builds. Returns when it lands
function flyOver(list, r) {   // r: where to on the page
  if (calm() || !list.length || !r) return 0;
  const app = $('app').getBoundingClientRect(), X = r.left - app.left + r.width / 2, Y = r.top - app.top + r.height / 2; let last = 0;
  list.forEach((g, n) => {
    const [x, y, c] = centre(g.i), f = new Image(), at = (a, b, more) => `translate(${a - c / 2}px,${b - c / 2}px) ${more}`, d = 40 + n * 45, dur = 430; last = Math.max(last, d + dur);
    f.className = 'over-there'; f.src = Art.piece({ k: g.k, s: 0 }); f.style.cssText = `position:absolute;left:0;top:0;width:${c}px;height:${c}px;z-index:8;pointer-events:none`; $('app').append(f);
    move(f, [{ transform: at(x, y, 'scale(1)'), opacity: 1 }, { transform: at(x + (x - X) * .12, y - c * .35, 'scale(1.18)'), offset: .22 }, { transform: at(X + (n - (list.length - 1) / 2) * c * .22, Y, 'scale(.42)'), opacity: .85 }], { duration: dur, delay: d, easing: 'cubic-bezier(.45,0,.7,1)', fill: 'backwards' }).onfinish = () => f.remove();
  });
  return last;
}

// ---------- playing a move back, step by step ----------
// A boss's face: calm until something happens. A hit hurts, a move that misses it makes it smug, it gets angry the move
// before it strikes and while it does, worried when it is nearly beaten, and it falls asleep when it is.
// The line under the goals leads from a circle through three stars. Up to the first it shows how much of the goals is done, and it goes back when that does. From there to the end it is one scale of
// points, every point the same length. It begins at the points that put the second star on its place, which is close to what a player has when the goals are reached; with fewer the line waits at the
// first star. It never touches a star that is not earned: before one it stops short, and when the star is earned it runs there and lights it, one star after the other
const LINE = [0, 100 / 3, 200 / 3, 100], SHORT = '(var(--star)/2 + 2px)';   // where the circle and the stars stand, in % of the line; how far before a star it stops
const onScale = n => { const [two, three] = LV().stars, base = 2 * two - three; return LINE[1] + (100 - LINE[1]) * Math.max(0, Math.min(1, (n - base) / (three - base))); };
let run = { lit: 0, t: 0, hit: 0 };   // hit: when the line reached the last star
function runLine(list, first) {
  const lv = LV(), [two, three] = lv.stars, share = list.reduce((a, g) => a + 1 - g.left / g.n, 0) / list.length, met = list.every(g => !g.left), lit = met ? E.stars(lv, shown.score) : 0;
  run.lit2 = lit; run.end = lit > 2 ? '100%' : lit ? `min(${onScale(shown.score).toFixed(3)}%, ${LINE[lit + 1]}% - ${SHORT})` : `var(--star)*.42 + ${share.toFixed(4)} * (${LINE[1]}% - var(--star)*.42 - ${SHORT})`;   // the goals begin at the edge of the circle
  $('bar').setAttribute('aria-label', `${lit} of 3 stars. ${met ? 'The goals are reached' : `${Math.floor(share * 100)}% of the way to the first star, for the goals`}. The second is at ${num(two)} points, the third at ${num(three)}`);
  if (first) $('bs0').src = Art.outset();
  if (first || fast || calm()) {
    clearTimeout(run.t); run.t = run.hit = 0; run.lit = lit; [1, 2, 3].forEach(n => holder(n, n <= lit)); const b = $('bar'); b.classList.toggle('set', !!first); slide(run.end); if (first) { void b.offsetWidth; b.classList.remove('set'); }
  } else if (!run.t) onward();
}
function onward(quick) {
  run.t = 0; if (screen !== 'play' || !S.game) return;
  if (run.lit2 <= run.lit) { while (run.lit > run.lit2) holder(run.lit--, false); slide(run.end); return; }
  const ms = quick ? 200 : 280; slide(LINE[run.lit + 1] + '%', ms, 'linear'); let late = 0;   // a phone that draws late begins the slide late: the star waits for the line, though not for ever
  run.t = setTimeout(function there() { const slides = $('barFill').firstChild.getAnimations({ subtree: true }); if (slides.length && late++ < 20) { run.t = setTimeout(there, 30); return; } if (run.lit2 <= run.lit) return onward();   // lost again on the way
    slides.forEach(a => a.finish()); holder(++run.lit, true); shine($('bs' + run.lit)); run.hit = performance.now();
    // the line goes on when the star is back. Where more is waiting, the next star or the end of the level, it goes on as soon as the star is filled
    const more = run.lit2 > run.lit || S.game.over === 'won'; run.t = setTimeout(onward, more ? 220 : 550, more); }, ms + 10);
}
const holder = (n, on) => { const e = $('bs' + n); e.getAnimations({ subtree: true }).forEach(a => a.cancel()); e.style.left = LINE[n] + '%'; e.dataset.on = on; [false, true].forEach((v, i) => { const src = Art.holder(v), im = e.children[i]; if (im.getAttribute('src') !== src) im.src = src; }); };
// At its largest it is as big as the room between the numbers and the edge of the panel allows.
// A star is reached: still dark it grows, at its largest it fills, and it goes back to its size while a ring of light leaves it. All of it lies on the finished star, so nothing is left if it is cut short
function shine(e) {
  const [, on, ring] = e.children, all = 650, at = l => l.map(([ms, k]) => ({ ...k, offset: ms / all })), to = (v, easing = 'ease-out') => ({ transform: `scale(${v})`, easing });
  e.animate(at([[0, to(1)], [190, to(1.4, 'linear')], [260, to(1.4, 'ease-in-out')], [470, to(.93)], [580, to(1)], [all, to(1)]]), all);
  on.animate(at([[0, { opacity: 0 }], [150, { opacity: 0 }], [215, { opacity: 1 }], [all, { opacity: 1 }]]), all);
  ring.animate(at([[0, { opacity: 0, ...to(.8) }], [189, { opacity: 0, ...to(.8) }], [190, { opacity: .95, ...to(.8) }], [all, { opacity: 0, ...to(1.48) }]]), all);
}
function slide(to, ms = 400, how = 'ease-out') {   // slid, not made wider: a new width at every frame is a layout and a new picture of the page at every frame
  const clip = $('barFill').firstChild, b = $('bar').style; b.setProperty('--run', ms + 'ms'); b.setProperty('--how', how); clip.style.transform = `translateX(calc(${to} - 100%))`; clip.firstChild.style.transform = `translateX(calc(100% - (${to})))`;
}
let moodT = 0;
function baseMood() {
  if (!shown?.boss || !S.game) return ''; const n = LV().goal.boss, left = n - shown.got.boss;
  return left <= 0 ? 'sleep' : left <= n * .3 ? 'worry' : shown.boss.wait === 1 ? 'angry' : '';
}
function setMood(m, ms) {
  clearTimeout(moodT); moodT = 0; const e = $('bossPic');
  if (m) e.dataset.mood = m; else delete e.dataset.mood;
  if (ms) moodT = setTimeout(() => { moodT = 0; setMood(baseMood()); }, ms);
}
// pace below 1 plays it all faster, the pictures and the waits alike
async function play(steps, mine, pace = 1) {
  const rest = ms => { if (pace < 1) { moving.forEach(a => { a.playbackRate = 1 / pace; }); moving = []; } else moving.splice(0, moving.length - 200); return sleep(ms * pace); };
  for (const s of steps) {
    if (mine !== epoch) return false;
    if (s.open) shout(T.bonus);
    if (s.t === 'power') {   // at the end of a won level a full helper goes off by itself
      due[s.p] = false; SND.power(); nook('hop'); say(`${T.power[s.p][0]}: one last time!`); drawPowers(); pop($('p-' + s.p)); await rest(260);
    }
    if (s.t === 'drift') {   // Bubble drift: bubbles rise from below the board, wobbling, and settle on their pieces. Star seeds float down from above it
      SND.bubble(); let last = 0;
      const fr = $('fx').getBoundingClientRect(), br = $('board').getBoundingClientRect(), from = c => world ? br.top - fr.top - c * .7 : br.bottom - fr.top + c * .7;
      s.at.forEach((q, n) => {
        const [X, Y, c] = centre(q.i), d = n * 170, dur = 1050, land = calm() ? 0 : d + dur; last = Math.max(last, land);
        if (!calm()) {
          const f = el(world ? 'drift seed' : 'drift', ''), w = c * .86, x0 = X + (n - 1) * c * .9, y0 = from(c); f.style.cssText = `width:${w}px;height:${w}px`; $('app').append(f);
          move(f, Array.from({ length: 9 }, (_, k) => { const t = k / 8, e = 1 - (1 - t) ** 2, x = x0 + (X - x0) * e + Math.sin(t * Math.PI * 3) * c * .3 * (1 - t), y = y0 + (Y - y0) * e;
            return { transform: `translate(${x - w / 2}px,${y - w / 2}px) scale(${.55 + .45 * e})`, opacity: k ? 1 : 0 }; }), { duration: dur, delay: d, easing: 'linear', fill: 'backwards' }).onfinish = () => f.remove();
        }
        setTimeout(() => {
          if (mine !== epoch || !S.game) return;
          const e = pc(q, q.i); if (calm()) return;
          grow(e, .5, 1.3, { duration: 340 });
          add({ t: 'ring', x: X, y: Y, R: c * .9, w: c * .2, col: T.fx.ring, life: .45 }); splash(q.i, T.fx.drop, 6); SND.made();
        }, land * pace);
      });
      await rest(last + 380);
    }
    if (s.t === 'turn') {
      s.at.forEach((q, n) => { const e = pc(q, q.i); if (!calm()) grow(e, .6, 1.25, { duration: 320, delay: n * (s.bonus ? 55 : 18), easing: 'linear' }); });
      if (s.bonus) { shown.moves = 0; shown.score += s.pts; hud(); }
      SND.pearl(); await rest(s.bonus ? 700 + s.at.length * 55 : 420);
    }
    if (s.t === 'clear') {
      const delay = new Map(), away = new Set(), goalsAt = {}, lv = LV(); let wait = 0, lifts = 0;
      for (const q of s.fx) {
        const [x, y] = E.xy(S.game, q.i), [px, py, c] = centre(q.i);
        if (q.f === 'h' || q.f === 'v') {
          const v = q.f === 'v'; SND.tide();
          add({ t: 'tide', x: px, y: py, c, v, lo: (v ? y : x) * c + c * .5, hi: ((v ? S.game.H - 1 - y : S.game.W - 1 - x)) * c + c * .5, life: .5, beam: world });
          s.gone.forEach(g => { const [a, b] = E.xy(S.game, g.i); if (v ? a === x : b === y) delay.set(g.i, Math.min(delay.get(g.i) ?? 999, Math.abs(v ? b - y : a - x) * 36)); }); wait = Math.max(wait, 240);
        }
        if (q.f === 'o') { SND.bubble(); add({ t: 'ring', x: px, y: py, R: c * (q.r + .9), w: c * .5, col: T.fx.ring, life: .5 }); for (let n = 0; n < 12; n++) splash(q.i, T.fx.drop, 1); quake(); wait = Math.max(wait, 120); }
        if (q.f === 'p') { SND.pearl(); q.to.forEach((t, n) => { const [X, Y] = centre(t); add({ t: 'beam', x: px, y: py, X, Y, col: ['#ff9ad5', '#ffe08a', '#7af0d0', '#8aa8ff'][n % 4], bend: (n % 2 ? 1 : -1) * c * .6, life: .55 }); delay.set(t, 180 + n * 12); }); wait = Math.max(wait, 320); }
        if (q.f === 'k' && q.to.length) {   // the stone hops from place to place, with a ring on the water at each; in space a saucer flies there upright
          const hop = q.to.length > 3 ? 110 : 190; SND.skip(q.to.length); let fromX = px, fromY = py; const path = [{ transform: `translate(${px - c / 2}px,${py - c / 2}px)`, offset: 0 }];
          q.to.forEach((t, n) => { const [X, Y] = centre(t), N = q.to.length; path.push({ transform: `translate(${(fromX + X) / 2 - c / 2}px,${Math.min(fromY, Y) - c * 1.3}px) rotate(${world ? (n % 2 ? 16 : -16) : (n + .5) * 200}deg) scale(1.15)`, offset: (n + .5) / N, easing: 'ease-in' }, { transform: `translate(${X - c / 2}px,${Y - c / 2}px) rotate(${world ? 0 : (n + 1) * 200}deg)`, offset: (n + 1) / N, easing: 'ease-out' }); add({ t: 'ring', x: X, y: Y, R: c * .95, w: c * .22, col: T.fx.hop, life: .45, age: -(n + 1) * hop / 1000 }); delay.set(t, (n + 1) * hop - 60); fromX = X; fromY = Y; });
          if (!calm()) { const im = new Image(); im.className = 'hop'; im.src = Art.stone(); im.style.cssText = `position:absolute;left:0;top:0;width:${c}px;height:${c}px;z-index:8`; $('app').append(im); move(im, path, { duration: hop * q.to.length }).onfinish = () => im.remove(); }
          wait = Math.max(wait, hop * q.to.length);
        }
        if (q.f === 'rip') {   // Rip current: a wave rolls along the row from the left; what it takes tumbles up and floats away. In space a gust of light, and it all blows off to the right
          SND.tide(); const W = S.game.W;
          add(world ? { t: 'gust', x: px - c * .5, y: py, c, W: W * c, life: .85 } : { t: 'tide', x: px - c * .5, y: py, c, v: false, lo: 0, hi: W * c, life: .85 });
          s.gone.forEach(g => { const [a, b] = E.xy(S.game, g.i); if (b === q.y) { delay.set(g.i, 90 + a * 60); away.add(g.i); } });
          wait = Math.max(wait, 220 + W * 60);
        }
        if (q.f === 'lift') {   // a full shuttle shakes, takes off and clears what is above it; then it flies on to the goal, or into the one at the end
          const n = lifts++, d0 = n * 130, up = 78, p = pads.get(q.i), rows = y + 1; if (!n) { SND.lift(); shout('Lift-off!'); nook('hop'); }
          s.gone.concat(s.rocks, s.nets.map(i => ({ i }))).forEach(g => { const [a, b] = E.xy(S.game, g.i); if (a === x && b < y) delay.set(g.i, d0 + 170 + (y - b) * up); }); wait = Math.max(wait, d0 + 170 + rows * up);
          if (!calm()) {
            const e = el('lift', `<img class="flame" src="${Art.flame()}" alt=""><img src="${Art.shuttle()}" alt="">`), w = c * 1.1, to = lv.boss ? $('bossPic') : $('goals').children[E.goals(lv).findIndex(g => g.t === 'lift')]?.firstChild, a = $('app').getBoundingClientRect(), r = to?.getBoundingClientRect();
            const here = (X, Y, more) => `translate(${X - w / 2}px,${Y - w / 2}px)${more}`, top = py - rows * c, X = r ? r.left - a.left + r.width / 2 : px, Y = r ? r.top - a.top + r.height / 2 : -c * 2, T1 = 170 + rows * up, all = T1 + 300;
            e.style.cssText = `width:${w}px;height:${w}px`; $('app').append(e); p.ship.style.opacity = 0;
            move(e, [{ transform: here(px, py, ' scale(.8)') }, { transform: here(px - 2, py + 2, ' scale(.86)'), offset: 60 / all }, { transform: here(px + 2, py + 3, ' scale(.9)'), offset: 120 / all }, { transform: here(px, py + 2, ' scale(1)'), offset: 170 / all, easing: 'ease-in' }, { transform: here(px, top, ' scale(1)'), offset: T1 / all, easing: 'ease-out' }, { transform: here(X, Y, ` rotate(${Math.max(-50, Math.min(50, (X - px) / 3))}deg) scale(.5)`), opacity: r ? 1 : 0 }], { duration: all, delay: d0, fill: 'backwards' }).onfinish = () => e.remove();
            move(p.ship, [{ opacity: 0, transform: 'translateY(45%) scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: d0 + T1 + 60, easing: 'ease-out', fill: 'both' }).onfinish = ev => { p.ship.style.opacity = ''; ev.target.cancel(); };
            add({ t: 'ring', x: px, y: py, R: c * 1.3, w: c * .3, col: '#ffcf6b', life: .5, age: -d0 / 1000 }); splash(q.i, '#ffe9b8', 12);
          }
        }
        if (q.f === 'all') { SND.pearl(); SND.tide(); for (let n = 0; n < 4; n++) add({ t: 'ring', x: px, y: py, R: c * 9, w: c, col: ['#ff9ad5', '#ffe08a', '#7af0d0', '#8aa8ff'][n], life: .9, age: -n * .12 }); s.gone.forEach(g => { const [a, b] = E.xy(S.game, g.i); delay.set(g.i, Math.hypot(a - x, b - y) * 60); }); quake(); wait = 520; }
      }
      if (s.gone.length) SND.match(s.chain);
      const into = new Map(); s.made.forEach(m => m.from && m.from.forEach(f => into.set(f, m.i)));
      s.gone.forEach(g => {
        const e = pcs.get(g.id); if (!e) return; pcs.delete(g.id);
        if (calm()) { e.remove(); return; }
        const d = delay.get(g.i) || 0, [x, y] = E.xy(S.game, g.i), here = `translate(${x * 100}%,${y * 100}%)`, m = into.get(g.i);
        const fr = away.has(g.i) ? (r => [{ transform: here }, { transform: `translate(${x * 100}%,${(y - .45) * 100}%) rotate(${r}deg) scale(1.08)`, offset: .3 }, { transform: `translate(${(x + (world ? 2.6 : r / 90)) * 100}%,${(y - (world ? .9 : 2.4)) * 100}%) rotate(${r * 3}deg) scale(.55)`, opacity: 0 }])((Math.random() - .5) * 70)
          : m !== undefined ? (([a, b]) => [{ transform: here }, { transform: `translate(${a * 100}%,${b * 100}%) scale(.7)`, opacity: .3 }])(E.xy(S.game, m)) : [{ transform: here }, { transform: here + ' scale(1.2)', offset: .35 }, { transform: here + ' scale(0)', opacity: .4 }];
        move(e, fr, { duration: away.has(g.i) ? 720 : 230, delay: d, easing: away.has(g.i) ? 'ease-out' : 'ease-in', fill: 'forwards' }).onfinish = () => e.remove();
        if (g.k >= 0) { setTimeout(() => { if (mine === epoch && S.game) splash(g.i, K[g.k].col, s.gone.length > 24 ? 3 : 7); }, (d + 60) * pace); flyToGoal(Art.piece({ k: g.k, s: 0 }), g.i, 'k', g.k, goalsAt); }
      });
      const land = flyIn(s, mine, pace); if (side) turnPage();   // beside the board at once: "The crab pulls it back" must not stand there while the chest comes nearer
      await rest(wait);
      if (mine !== epoch) return false;
      s.sand.forEach(q => { ground(q.i, q.n, 0, 0); splash(q.i, T.col.sand, 5); });
      s.rocks.forEach(q => { ground(q.i, cells[q.i].sn, q.n, 0); splash(q.i, T.col.rock, 9); }); if (s.rocks.length) SND.rock();
      s.nets.forEach(i => { ground(i, cells[i].sn, 0, 0); splash(i, T.col.net, 8); }); if (s.nets.length) SND.kelp();
      s.made.forEach(m => { const e = pc(m, m.i); if (!calm()) grow(e, .2, 1.35, { duration: 360 }); });
      if (s.made.some(m => m.from)) SND.made();
      if (!S.game.over && !s.lay && !toldStone[world] && s.made.some(m => m.s === 'k')) { toldStone[world] = true; say(T.hop, false, lies('k')); }
      shown.score += s.pts; s.gone.forEach(g => { if (g.k >= 0) shown.got.k[g.k]++; }); shown.got.sand += s.sand.length; shown.got.rock += s.rocks.filter(q => !q.n).length; shown.got.lift += s.lift || 0; shown.got.nova += s.nova || 0; if (s.fuel) fuel(s.fuel);
      const slept = shown.boss && shown.got.boss >= LV().goal.boss;   // beaten before this: it sleeps on, whatever still falls into line
      if (shown.boss && s.hit) blow(Math.min(s.dmg, LV().goal.boss - shown.got.boss), s.hit);
      if (slept) shown.got.boss += s.dmg || 0;
      else if (shown.boss && s.dmg) {
        shown.got.boss += s.dmg; if (!s.hit) SND.hurt(); setMood(shown.got.boss >= LV().goal.boss ? 'sleep' : 'hurt', s.hit ? 1000 : 650); if (!calm() && !s.hit) move($('bossPic'), [{ transform: 'none' }, { transform: 'translateX(-7px) rotate(-5deg)', filter: 'brightness(1.9)' }, { transform: 'translateX(6px) rotate(4deg)' }, { transform: 'none' }], { duration: 260 });
      }
      if (s.pull) shown.tug.at += s.pull; s.lay?.forEach(i => { shown.build.up[i]++; }); if (s.stands) shown.side = s.stands;
      hud(); turnPage();
      const m = s.gone[Math.floor(s.gone.length / 2)]; if (m) plus(m.i, s.pts);
      const w = T.words[Math.min(s.chain, T.words.length - 1)]; if (w && s.chain > 2) { shout(LV().build && /wave/i.test(w) ? 'Big splash!' : w); nook('hop'); } else if (s.combo || s.made.length) nook('hop');
      await rest(235 + Math.max(0, ...delay.values()) * .6 + (s.hit && shown.boss ? 90 + s.hit : 0) + (s.lay?.length ? Math.max(0, land - 240) : 0));
    }
    if (s.t === 'fall') {
      const T = n => 105 * Math.max(0, n) ** .74; let end = 0;   // falling speeds up: later cells take less time
      // A piece squashes a little as it lands. Fall and squash are one movement of the piece, half the work for the phone. Two are needed
      // where something else takes hold of the piece before the squash is over, and for specials, whose picture moves by itself
      const next = steps[steps.indexOf(s) + 1], held = new Set(next?.t === 'clear' ? next.gone.map(g => g.id) : []), free = ['clear', 'power', 'turn', 'drift'].includes(next?.t);
      for (const p of s.paths) {
        const e = pc(p), last = p.p[p.p.length - 1], t0 = T(p.p[0][0]), t1 = T(last[0]); end = Math.max(end, t1);
        e.style.transform = `translate(${last[1] * 100}%,${last[2] * 100}%)`;
        if (calm()) continue;
        const one = free && !p.s && !held.has(p.id), dur = t1 - t0 + (one ? 230 : 0), still = one ? ' scale(1,1) translateY(0%)' : '';
        const fall = p.p.map(([t, x, y]) => ({ transform: `translate(${x * 100}%,${y * 100}%)${still}`, offset: Math.min(1, (T(t) - t0) / (dur || 1)), opacity: p.isNew && t === p.p[0][0] ? 0 : 1 }));
        if (one) [[1.1, .88, 6.264], [.97, 1.04, 0], [1, 1, 0]].forEach(([a, b, c], n) => fall.push({ transform: `translate(${last[1] * 100}%,${last[2] * 100}%) scale(${a},${b}) translateY(${c}%)`, offset: n > 1 ? 1 : (t1 - t0 + 230 * (n + 1) / 3) / dur, opacity: 1 }));
        move(e, fall, { duration: dur, delay: t0, fill: 'backwards' });
        if (!one) move(e.firstChild, [{ transform: 'none' }, { transform: 'scale(1.1,.88) translateY(6%)' }, { transform: 'scale(.97,1.04)' }, { transform: 'none' }], { duration: 230, delay: t1 });
      }
      await rest(calm() ? 120 : end + 60);
    }
    if (s.t === 'spin') {   // the black holes turn what lies around them
      SND.spin();
      if (!calm()) s.holes.forEach(i => { move(pits.get(i), [{ transform: 'none' }, { transform: 'rotate(180deg) scale(1.16)', offset: .5 }, { transform: 'rotate(360deg)' }], { duration: 460, easing: 'ease-in-out' }); const [x, y, c] = centre(i); add({ t: 'ring', x, y, R: c * 1.5, w: c * .14, col: '#c78bff', life: .5 }); });
      s.at.forEach(q => { const e = pcs.get(q.id), from = e.style.transform; at(e, q.i); if (!calm()) move(e, [{ transform: from }, { transform: e.style.transform }], { duration: 380, delay: 40, easing: 'cubic-bezier(.5,0,.3,1.2)', fill: 'backwards' }); });
      await rest(440);
    }
    if (s.t === 'star') {   // a star comes down in the ring; what lies there becomes a nova, or takes the hit
      const [X, Y, c] = centre(s.i), w = c * 1.7, land = calm() ? 0 : 480; SND.fallen();
      if (land) { const f = el('falling', `<img src="${Art.falling()}" alt="">`); f.style.cssText = `width:${w}px;height:${w}px`; $('app').append(f); const to = (d, o) => `translate(${X - w * .31 + d * c}px,${Y - w * .66 - d * c * 1.38}px) scale(${o})`; move(f, [{ transform: to(6, .7), opacity: 0 }, { opacity: 1, offset: .25 }, { transform: to(0, 1), opacity: 1 }], { duration: land, easing: 'cubic-bezier(.4,0,.9,.7)', fill: 'backwards' }).onfinish = () => f.remove(); }
      await rest(land); if (mine !== epoch) return false;
      add({ t: 'ring', x: X, y: Y, R: c * 1.3, w: c * .26, col: '#ffe08a', life: .5 }); splash(s.i, '#ffe9b8', 12);
      s.made.forEach(m => { const e = pc(m, m.i); if (!calm()) grow(e, .5, 1.35, { duration: 340 }); });
      s.rocks.forEach(q => { ground(q.i, cells[q.i].sn, q.n, 0); splash(q.i, T.col.rock, 9); SND.rock(); }); s.nets.forEach(i => { ground(i, cells[i].sn, 0, 0); splash(i, T.col.net, 8); });
      if (s.made.length) { SND.made(); if (!toldStar && !S.game.over) { toldStar = true; say('A nova! Use it in a line to set it off.', false, lies('o')); } }
      shown.score += s.pts; shown.got.rock += s.rocks.filter(q => !q.n).length; hud(); await rest(280); if (mine !== epoch) return false; ring(s.star); await rest(200);
    }
    if (s.t === 'deliver') {
      SND.bottle(); nook('hop');
      s.got.forEach(g => { const e = pcs.get(g.id); pcs.delete(g.id); e?.remove(); splash(g.i, '#8fe3c8', 14); flyToGoal(Art.piece({ b: 1 }), g.i, 'bottle'); plus(g.i, E.PTS.bottle); });
      shown.got.bottle += s.got.length; shown.score += s.pts; hud(); await rest(420);
    }
    if (s.t === 'strike') {
      SND.roar(); setMood('angry'); say(`${LV().name} strikes back${s.doors ? ' and moves a door' : ''}! Its weak spot is now ${K[s.weak].many}.`); shown.boss = { ...S.game.boss };
      if (!calm()) { move($('bossPic'), [{ transform: 'none' }, { transform: 'translateY(-10px) scale(1.12)', offset: .35 }, { transform: 'translateY(26px) scale(1.25)', offset: .55 }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' }); await rest(330); if (mine !== epoch) return false; quake(); }
      s.doors?.forEach((d, n) => d.forEach((i, k) => { const e = doors[n][k], from = e.style.transform; at(e, i); if (from !== e.style.transform) { if (!calm()) move(e, [{ transform: from }, { transform: e.style.transform }], { duration: 560, easing: 'cubic-bezier(.5,0,.3,1.15)' }); SND.door(); } }));
      s.nets.forEach(i => { ground(i, cells[i].sn, 0, 1); splash(i, T.col.net, 7); });
      s.sand.forEach(q => { ground(q.i, q.n, 0, 0); splash(q.i, T.col.sand, 7); });
      s.rocks.forEach(q => { const e = pcs.get(q.id); pcs.delete(q.id); e?.remove(); ground(q.i, cells[q.i].sn, 1, 0); splash(q.i, T.col.rock, 9); });
      hud(); setMood('smug', 1300); await rest(380);
    }
    if (s.t === 'back') {   // the crab pulls; the board is not touched
      await allLanded(); if (mine !== epoch) return false; SND.back(); shown.tug = { ...S.game.tug }; side.set(S.game, 'c'); hud(); nook('hop');
      say(s.by ? 'The crab pulls it back.' : 'The crab pulls, but it cannot pull further.'); await rest(620);
    }
    if (s.t === 'wave') {   // it comes by itself while the next move can be made already. What it takes was settled when the move was over; a storey laid meanwhile lands after it
      await allLanded(); const more = waveEnd - performance.now(); if (more > 0 && !fast) await sleep(more); if (mine !== epoch) return false;
      const name = s.by && TOWER[LV().build.kinds[s.i]]; shown.build = { ...structuredClone(S.game.build), up: [...s.up] }; waving = !fast; hud(); const over = () => { waving = false; hud(); }; say(s.by ? `The wave washes a floor out of the ${name} tower.` : 'The wave finds nothing to take.');
      if (calm()) { SND.wave(); if (!fast) { side.still('wave', { i: s.i }); await sleep(1900); if (mine !== epoch) return false; over(); } side.set({ up: s.up }); }
      else { const t = side.act('wave', { i: s.i }), now = performance.now(), later = (ms, f) => setTimeout(() => { if (mine === epoch && S.game) f(); }, ms); landing = now + t.hit; waveEnd = now + t.end; SND.swell(); later(t.crash, () => { SND.wave(); if (s.by) nook('hop'); }); if (s.by) later(t.hit - 500, SND.rock); if (!fast) later(t.end, over); }
    }
    if (s.t === 'side') {   // what works against the player on the other stages
      await allLanded(); if (mine !== epoch) return false; const W = sayOf(LV()), [act, sound, words, ms = 700] = W.back(s.did, s.side); waving = !fast; hud(); if (words) say(words); if (sound) SND[sound](); if (calm()) side.set(s.side); else side.act(act, s.did); await rest(ms); if (mine !== epoch) return false; waving = false; shown.side = s.side; hud();
    }
    if (s.t === 'shuffle') {
      say(T.stir); SND.tide();
      s.at.forEach(q => { const e = pcs.get(q.id), from = e.style.transform; pc({ id: q.id, k: q.k, s: 0 }, q.i); if (!calm()) move(e, [{ transform: from }, { transform: e.style.transform }], { duration: 620, easing: 'ease-in-out' }); });
      await rest(700);
    }
  }
  return mine === epoch;
}
// What a clearing does beside the board: the pieces that count fly over, and when they land the chest moves or the storey is laid. A line of your own
// that builds nothing is told so at once: a storey that does not come about rises from it and fades, and the towers that wait show what they need
let waveEnd = 0, landing = 0, flights = 0;   // when the last piece that flies over will have landed: the crab, the wave and the win wait for it. flights: how many have not, whatever the clock says: a phone that stands still for a moment does not let them land
const allLanded = async () => { if (fast) return; await sleep(Math.max(0, landing - performance.now())); for (let i = 0; i < 25 && (flights || document.querySelector('.over-there')); i++) await sleep(20); };   // on a busy phone a piece can arrive a little after its time
function flyIn(s, mine, pace) {
  if (!side) return 0; const lv = LV(), gone = s.gone.filter(g => g.k >= 0), later = (ms, f) => { if (fast) return f(); flights++; setTimeout(() => { if (mine !== epoch) return; flights--; if (S.game && side) f(); }, ms * pace); }; let land = 0;
  if (s.pull) {
    const at = shown.tug.at + s.pull, five = gone.length > 5 ? gone.filter((_, i) => i % Math.ceil(gone.length / 5) === 0) : gone; land = flyOver(five, side.spot());
    later(land, () => { SND.pull(s.pull); side.set({ tug: { at } }, 'n'); if (!calm()) nook('hop'); });
    if (at >= lv.tug.steps) say('One last pull!'); else if (s.pull > 2 && s.chain < 2) say('Heave! Five pieces or more pull three steps.');
  }
  if (s.lay?.length) {
    const up = [...shown.build.up], kinds = [...new Set(s.lay)], names = kinds.map(i => TOWER[lv.build.kinds[i]]), wait = Math.max(0, landing - performance.now()), at = []; kinds.forEach(i => { const list = gone.filter(g => g.k === lv.build.kinds[i]).slice(0, 5); land = Math.max(land, flyOver(list, side.spot(i))); }); s.lay.forEach(i => { up[i]++; });
    if (waveEnd > performance.now()) land = Math.max(land, wait / pace);   // not under the wave
    const done = kinds.filter(i => up[i] >= lv.build.storeys);
    s.lay.forEach((i, n) => later(land + n * 130, () => { SND.storey(up[i] - 1); if (calm()) side.set({ up }); else side.act('storey', i); if (n === s.lay.length - 1 && done.length) SND.tower(); })); land += (s.lay.length - 1) * 130;
    say(done.length ? `The ${both(done.map(i => TOWER[lv.build.kinds[i]]))} ${done.length > 1 ? 'towers are finished. They hold now.' : 'tower is finished. It holds now.'}` : s.lay.length > 1 ? `${['', '', 'Two', 'Three', 'Four'][s.lay.length]} floors at once!` : `A floor for the ${names[0]} tower.${toldTwo ? '' : ' Four or more build two floors.'}`); toldTwo ||= s.lay.length < 2 && !done.length;
  } else if (s.lay) {   // a line that builds nothing: which pieces the towers still want
    const need = lv.build.kinds.filter((k, i) => shown.build.up[i] < lv.build.storeys).map(k => K[k].many), or = need.length > 1 ? `${need.slice(0, -1).join(', ')} or ${need.at(-1)}` : need[0];
    if (need.length) { SND.idle(); say(`That builds nothing. The towers want ${or}.`); if (!calm()) side.act('call'); }
  } else if (lv.build && !toldFall && !S.game.over && gone.length > 2) {   // it fell into place by itself: points, no floor. Said once
    toldFall = true; say('What falls into line by itself brings points. Your own lines build.');
  }
  if (lv.side) {
    const W = sayOf(lv), did = s.side || [];
    did.forEach((ev, n) => { const list = (W.from ? W.from(ev, gone) : gone).slice(0, 5), t = Math.max(flyOver(list, side.spot(ev.at ?? n, ev)), land + (n ? 170 : 0)), [act, sound, x] = W.act(ev); land = t; later(t, () => { SND[sound](x); if (calm()) side.set(s.stands); else side.act(act, ev); if (!calm()) nook('hop'); }); });
    if (did.length) { const t = W.say?.(did, s.stands, lv.side, K); if (t) say(t, false, same(t)); }
    else if (s.first && gone.length > 2) { const t = W.none?.(s.stands, lv.side, K, s.fx.length || gone.some(g => g.s)); if (t) { SND.idle(); say(t); if (!calm()) side.act('call'); } }
    else if (W.fell && !toldFall && !S.game.over && gone.length > 2) { toldFall = true; say(W.fell); }
  }
  if (land) landing = performance.now() + (land + 330) * pace; return land;
}
// Two specials swapped in a battle: what the opponent loses, all of it, in one number. Never more than it had left, so the number and the
// health bar say the same. The harder the pair hits, the larger the number and the wider the shake
function blow(n, hit) {
  if (n <= 0) return; const e = $('blow'), p = Math.sqrt(hit / 160); e.textContent = '\u2212' + num(n); SND.blow(p); say(`Together they hit for ${num(n)}!`);
  if (fast) return;
  if (RM.matches) { e.animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 1500 }); return; }   // it stands still
  const big = .45 + 1.25 * p, w = 3 + 9 * p, r = $('bossPic').getBoundingClientRect(), a = $('fx').getBoundingClientRect(), x = r.left - a.left + r.width / 2, y = r.top - a.top + r.height / 2;
  move(e, [{ transform: `scale(${big * .4})`, opacity: 0 }, { transform: `scale(${big * 1.25})`, opacity: 1, offset: .12 }, { transform: `scale(${big})`, opacity: 1, offset: .24 }, { transform: `scale(${big})`, opacity: 1, offset: .75 }, { transform: `translateY(-22px) scale(${big * .9})`, opacity: 0 }], { duration: 1000 + 500 * p, easing: 'ease-out' });
  const shake = (t, k) => move(t, [[0, 0], [-1, .4], [1, -.4], [-.8, -.3], [.6, .3], [-.3, 0], [0, 0]].map(([i, j]) => ({ transform: `translate(${i * k}px,${j * k}px)` })), { duration: 260 + 240 * p, easing: 'linear' });
  shake($('bossPic'), w * 1.4); shaken = performance.now() + 240 * p; shake($('stage'), w * .8);
  for (let k = 0; k < (hit > 60 ? 2 : 1); k++) add({ t: 'ring', x, y, R: r.width * (.55 + .3 * p), w: 4 + 4 * p, col: k % 2 ? '#ffe08a' : '#ff9a86', life: .5, age: -k * .11 });
}
function quake() { if (calm()) return; shaken = performance.now(); again($('stage'), 'quake'); }

async function tryMove(a, b) {
  if (busy || !S.game || screen !== 'play') return;
  const st = S.game, lv = LV(), mine = epoch;
  if (b < 0 || !E.movable(st.c[a]) || !E.movable(st.c[b])) {
    pick(-1); const e = E.movable(st.c[a]) && pcs.get(st.c[a].p.i); SND.nope();
    if (st.c[a]?.net || st.c[b]?.net) say(T.held);
    if (e && !calm()) e.firstChild.animate([{ transform: 'none' }, { transform: 'translateX(8%)' }, { transform: 'translateX(-8%)' }, { transform: 'none' }], { duration: 200 });
    return;
  }
  busy = true; $('play').classList.add('moving'); $('sky').classList.add('still'); pick(-1); stopNudge(); nook('');
  const ea = pcs.get(st.c[a].p.i), eb = pcs.get(st.c[b].p.i), ta = ea.style.transform, tb = eb.style.transform;
  const door = E.through(st, a) === b;
  const r = E.swap(st, lv, a, b);
  if (!r.ok) {
    SND.nope(); say('Those two make no line.');
    if (!calm() && door) [[ea, ta], [eb, tb]].forEach(([e, t]) => e.animate([{ transform: t + ' scale(1)' }, { transform: t + ' scale(.35)' }, { transform: t + ' scale(1)' }], { duration: 300, easing: 'ease-in-out' }));
    else if (!calm()) { ea.animate([{ transform: ta }, { transform: tb }, { transform: ta }], { duration: 300, easing: 'ease-in-out' }); eb.animate([{ transform: tb }, { transform: ta }, { transform: tb }], { duration: 300, easing: 'ease-in-out' }); }
    await sleep(300); if (mine === epoch) { busy = false; $('play').classList.remove('moving'); $('sky').classList.remove('still'); restNudge(); if ($('menu').open) drawNow(); } return;
  }
  past = words; await playOut(st, lv, r, mine, async () => {
    door ? SND.door() : SND.swap();
    ea.style.transform = tb; eb.style.transform = ta;
    if (door) { if (++shown.got.door === 1) say('Through the door! A line at either end counts.'); linkUp(a, b); }
    if (!calm() && door) [[ea, ta, tb], [eb, tb, ta]].forEach(([e, p, q]) => e.animate([{ transform: p + ' scale(1)' }, { transform: p + ' scale(0)', offset: .48 }, { transform: q + ' scale(0)', offset: .52 }, { transform: q + ' scale(1)' }], { duration: 340, easing: 'ease-in-out' }));   // in at one door, out at the other
    else if (!calm()) { const o = { duration: 170, easing: 'ease-in-out' }; ea.animate([{ transform: ta }, { transform: tb }], o); eb.animate([{ transform: tb }, { transform: ta }], o); }
    shown.moves--; if (mark) ring({ at: mark.at, wait: Math.max(0, mark.wait - 1) }); if (shown.boss) { shown.boss.wait = Math.max(0, shown.boss.wait - 1); if (!moodT) setMood(baseMood()); } for (const q of [shown.tug, shown.build]) if (q) q.wait = Math.max(0, q.wait - 1); if (shown.tug) side.set(shown); hud(); await sleep(door ? 340 : 170);
  });
}
// After a move or a helper: save, play the steps back, then the win, the loss or the next turn
async function playOut(st, lv, r, mine, first) {
  // The result is saved before it is shown, so closing the app half way through a cascade loses nothing
  let end = null, before = null;
  if (st.over === 'won') {
    if (lv.boss && !openAfter(lv.area)) won = lv.area;
    before = S.best[lv.id] || null; due = { g: st }; for (const p in E.POWER) due[p] = st.charge[p] >= E.POWER[p].need;
    const fin = E.finale(st), stars = E.stars(lv, st.score);
    S.best[lv.id] = { score: Math.max(st.score, before?.score || 0), stars: Math.max(stars, before?.stars || 0) }; S.wins++;
    end = { fin, stars };
  }
  const save1 = S.game; if (st.over) S.game = null; save(); S.game = save1;   // on screen until it has played out
  const hp = shown?.boss ? shown.got.boss : -1;
  if (first) await first();
  if (mine !== epoch || !await play(r.steps, mine)) return;
  if (hp >= 0) { if (st.over === 'won') setMood('sleep'); else if (shown.got.boss === hp && !moodT) setMood('smug', 1100); }
  if (end) { if (side) { await allLanded(); if (mine !== epoch) return; side.won(); $('boss').classList.add('won'); SND.bottle(); } say(cheer(lv)); nook('hop'); await sleep(side || end.fin.some(s => s.t === 'power') ? 1400 : 350); if (mine !== epoch || !await play(end.fin, mine, end.fin.some(s => s.t === 'power') ? .55 : 1)) return; }   // more to see, so it goes by faster
  due = {}; sync(); hud(); drawPowers(); turnPage();
  // the card waits until everything beside the board has come to its end: what leaves has left, the last part lies where it belongs
  if (st.over && side) { await allLanded(); for (const t = performance.now(); !fast && side?.busy && performance.now() - t < 6000;) { if (mine !== epoch) return; await sleep(40); } if (mine !== epoch) return; }
  if (st.over === 'won') { while (run.t && !fast && mine === epoch) await sleep(40); await sleep(run.hit ? Math.max(run.hit + 660 - performance.now(), 0) || 400 : 400); if (mine !== epoch) return; [1, 2, 3].forEach(n => holder(n, n <= run.lit)); S.game = null; if ($('menu').open) drawNow(); return celebrate(lv, st.score, end.stars, before); }
  if (st.over === 'lost') { const list = E.left(st, lv); await sleep(350); if (mine !== epoch) return; S.game = null; if ($('menu').open) drawNow(); return lost(lv, list); }
  if (saveFailed) say('This device is not letting the game save.', false, () => saveFailed);
  else if (first && st.moves === 5) say('Five moves left.', false, () => S.game.moves === 5); else if (r.chain > 3 && !side) say('That was some wave!');
  for (const p in E.POWER) if (st.charge[p] >= E.POWER[p].need && !(told[p] >= E.POWER[p].need)) { SND.ready(); pop($('p-' + p)); if (!saveFailed) say(`${T.power[p][0]} is ready. Tap it when you like.`, false, () => S.game.charge[p] >= E.POWER[p].need); }
  told = { ...st.charge };
  busy = false; $('play').classList.remove('moving'); $('sky').classList.remove('still'); restNudge(); if ($('menu').open) drawNow();
}
function lost(lv, list) {
  nook('sad'); SND.lose();
  card({ kick: full(lv), head: 'Out of moves', scene: lv.boss ? `<div data-mood="smug" style="display:contents">${Ocean.boss(lv.area)}</div>` : `<div class="who sad">${Ocean.own(Art.nook())}</div>`, at: lv.area, goals: list.filter(g => g.left).map(g => short[g.t] ? line(g.t === 'boss' ? HEART : mark1(lv, false), short[g.t](g, lv), '') : goalLines(lv, [{ ...g, n: g.left }])).join(''),
    note: `${beside(lv) || lv.boss ? '' : 'That is what was still to do. '}Try as often as you like.`, yes: 'Try again', no: 'Map', onYes: () => begin(lv.id), onNo: () => goMap(lv.id) });
}

// ---------- level done ----------
function celebrate(lv, score, stars, before) {
  const box = $('cel'), mine = ++epoch; stopNudge();
  $('celStars').innerHTML = starRow(stars); $('celStars').setAttribute('aria-label', plural(stars, 'star'));
  $('celTitle').textContent = lv.boss ? 'Victory!' : T.done[stars - 1];   // by the stars of this run, the ones above it
  $('celPlace').textContent = lv.boss ? `You beat ${lv.name}` : `${lv.name} complete`;
  $('celSub').textContent = saveFailed ? 'This device is not letting the game save this.' : !before ? (stars < 3 ? `${num(lv.stars[stars - 1])} points earn ${stars === 1 ? 'a second' : 'the third'} star` : 'All three stars at the first go') : score > before.score ? `New best, was ${num(before.score)}` : `Your best is ${num(before.score)}`;
  const next = after(lv.id), last = !next; $('celNext').textContent = last ? 'Play again' : worldOf(next.id) !== world ? 'To the gate' : !next.label ? 'Next' : 'Next level';
  box.hidden = false; fitText($('celTitle'), 20); fitLine($('celNext'), 13); document.body.classList.add('done'); box.classList.remove('in'); void box.offsetWidth; box.classList.add('in'); bar('#000000'); SND.win();
  [...Array(stars).keys()].forEach(n => setTimeout(() => mine === epoch && SND.star(n), calm() ? 0 : 650 + n * 350));
  const t0 = performance.now(), dur = calm() ? 0 : 1300;
  const count = () => { if (mine !== epoch) return; const q = dur ? Math.min(1, (performance.now() - t0) / dur) : 1; $('celScore').textContent = num(score * (1 - (1 - q) ** 3)); if (q < 1) requestAnimationFrame(count); }; count();
  // shells and stars rain down behind the words. After ten seconds no new ones start, the last ones fall out of the screen, and then nothing is drawn any more
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), k = Math.min(2, devicePixelRatio || 1); let W = cv.width = Math.round(innerWidth * k), H = cv.height = Math.round(innerHeight * k);
  const ims = K.map((_, n) => { const im = new Image(); im.src = Art.piece({ k: n, s: 0 }); return im; }), still = RM.matches;
  let drops = Array.from({ length: fast ? 0 : still ? 14 : Math.min(60, 26 + Math.round(innerWidth / 24)) }, (_, n) => ({ x: Math.random() * W, y: still ? Math.random() * H : -Math.random() * H * 1.3, v: (1.6 + Math.random() * 2.6) * k, s: (20 + Math.random() * 24) * k, a: Math.random() * 6.3, w: (Math.random() - .5) * .06, im: ims[n % 6] }));
  if (still) { const b = box.querySelector('.box').getBoundingClientRect(); drops = drops.filter(d => { const m = d.s * .75, over = () => d.x + m > b.left * k && d.x - m < b.right * k && d.y + m > b.top * k && d.y - m < b.bottom * k; for (let n = 0; n < 40 && over(); n++) { d.x = Math.random() * W; d.y = Math.random() * H; } return !over(); }); }   // they lie still: none on the stars or the words
  // each one is drawn once at its own size, and after that only moved: as SVG the phone drew all of them again at every frame
  const cell = Math.ceil(44 * k) + 4, sheet = document.createElement('canvas'); let drawn = false; sheet.width = cell * 8; sheet.height = cell * Math.ceil(drops.length / 8);
  const draw = () => { const q = sheet.getContext('2d'); drops.forEach((d, n) => { d.cx = n % 8 * cell; d.cy = Math.floor(n / 8) * cell; q.drawImage(d.im, d.cx + 2, d.cy + 2, d.s, d.s); }); return true; };
  let prev = t0, seen = 0;   // seen: how long the rain was on the screen. With the app put away it rests, and goes on from there
  const paint = () => { g.clearRect(0, 0, W, H); if (drawn) for (const d of drops) { g.save(); g.translate(d.x, d.y); g.rotate(d.a); g.drawImage(sheet, d.cx, d.cy, cell, cell, -d.s / 2 - 2, -d.s / 2 - 2, cell, cell); g.restore(); } };
  const rain = now => { if (mine !== epoch) return; const f = Math.min(3, (now - prev) / 16.7); seen += Math.min(250, now - prev); prev = now; if (!still && seen > 1e4) drops = drops.filter(d => d.y > -d.s); drawn ||= ims.every(i => i.complete) && draw(); if (!still) for (const d of drops) { d.y += d.v * f; d.a += d.w * f; if (d.y > H + d.s) { d.y = -d.s; d.x = Math.random() * W; } } paint(); if (still) return; if (drops.length) requestAnimationFrame(rain); else cv.width = cv.height = 0; };
  // the phone is turned: the picture takes its new size, and what falls is spread over it as before
  const turn = new ResizeObserver(() => { if (mine !== epoch || !drops.length) return turn.disconnect(); const w = Math.round(cv.clientWidth * k), h = Math.round(cv.clientHeight * k); if (!w || !h || w === W && h === H) return; for (const d of drops) { d.x *= w / W; d.y *= h / H; } W = cv.width = w; H = cv.height = h; paint(); fitText($('celTitle'), 20); fitLine($('celNext'), 13); }); turn.observe(cv);
  if (drops.length) still ? Promise.all(ims.map(i => i.decode().catch(() => {}))).then(() => rain(t0)) : requestAnimationFrame(rain);
  const leave = go => () => { SND.tap(); box.hidden = true; bar(topColour()); go(); };
  $('celMap').onclick = leave(() => { const far = next && worldOf(next.id) !== world; goMap((far ? lv : next || lv).id); if (!before && next && !far) walk(next.id); });
  $('celNext').onclick = leave(async () => { if (last) return begin(lv.id); if (worldOf(next.id) !== world) { goMap(lv.id); const m = epoch; await opening?.run; return m === epoch && !document.querySelector('dialog[open]') ? travel() : undefined; } goMap(next.id); const m = epoch; if (!before && !calm()) await walk(next.id); if (m === epoch && !document.querySelector('dialog[open]')) askLevel(next.id); });
  $('celNext').focus({ preventScroll: true });
}

// ---------- touch, mouse, keys ----------
let down = null;
function askPad(e) {   // a tap on a shuttle tells how much it still needs
  const b = $('board').getBoundingClientRect(), c = b.width / S.game.W, i = E.ix(S.game, Math.floor((e.clientX - b.left) / c), Math.floor((e.clientY - b.top) / c)), p = pads.get(i); if (!p) return;
  SND.tap(); say(`Clear ${plural(E.TANK - p.n, 'more piece')} around this shuttle and it lifts off.`);
}
function cellAt(e) { const b = $('board').getBoundingClientRect(), c = b.width / S.game.W, x = Math.floor((e.clientX - b.left) / c), y = Math.floor((e.clientY - b.top) / c), i = E.ix(S.game, x, y); return i >= 0 && !S.game.c[i].h ? i : -1; }
function pick(i) { if (sel >= 0 && S.game?.c[sel]?.p) pcs.get(S.game.c[sel].p.i)?.classList.remove('sel'); sel = i; if (i >= 0) { pcs.get(S.game.c[i].p.i)?.classList.add('sel'); SND.tap(); }
  if (!doors.length || !S.game) return;
  const t = i < 0 ? -1 : E.through(S.game, i), ok = t >= 0 && E.movable(S.game.c[t]); light(ok ? [t] : []);
  if (ok) { linkUp(i, t); if (!shown.got.door) say('Now tap the piece in the other door, or slide to it.'); } else if (t >= 0) say('Frost holds the piece in the other door.');
}
$('board').addEventListener('pointerdown', e => {
  if (busy || !S.game || e.button) return;
  const i = cellAt(e); if (i < 0) { askPad(e); return; }
  restNudge(); down = { i, x: e.clientX, y: e.clientY, id: e.pointerId };
  try { $('board').setPointerCapture(e.pointerId); } catch {}
});
$('board').addEventListener('pointermove', e => {   // a slide swaps as soon as its direction is clear
  if (!down || e.pointerId !== down.id || busy || !S.game) return;
  const dx = e.clientX - down.x, dy = e.clientY - down.y, c = $('board').clientWidth / S.game.W;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < c * .36) return;
  const t = E.through(S.game, down.i);
  if (t >= 0 && E.movable(S.game.c[t]) && E.movable(S.game.c[down.i])) {   // from a door a slide can also go to the other one, so it waits: there, or where the finger is lifted
    if (!down.far) { down.far = true; if (sel !== down.i) pick(down.i); }
    const b = $('board').getBoundingClientRect(), [X, Y] = E.xy(S.game, t), a = down.i;
    if (Math.hypot(e.clientX - b.left - (X + .5) * c, e.clientY - b.top - (Y + .5) * c) < c * .7) { down = null; tryMove(a, t); }
    return;
  }
  const [x, y] = E.xy(S.game, down.i), a = down.i; down = null;
  tryMove(a, Math.abs(dx) > Math.abs(dy) ? E.ix(S.game, x + Math.sign(dx), y) : E.ix(S.game, x, y + Math.sign(dy)));
});
$('board').addEventListener('pointerup', e => {   // a tap picks a piece up; a tap on its neighbour swaps them
  if (down && e.pointerId !== down.id) return;   // another finger: it did not begin this
  if (!down || busy || !S.game) { down = null; return; }
  const i = down.i, far = down.far, dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
  if (far) { const c = $('board').clientWidth / S.game.W, [x, y] = E.xy(S.game, i); if (Math.max(Math.abs(dx), Math.abs(dy)) < c * .36) return pick(-1); return tryMove(i, Math.abs(dx) > Math.abs(dy) ? E.ix(S.game, x + Math.sign(dx), y) : E.ix(S.game, x, y + Math.sign(dy))); }
  if (sel >= 0 && (E.near(S.game, sel).includes(i) || E.through(S.game, sel) === i)) return tryMove(sel, i);
  if (sel === i) return pick(-1);
  if (!E.movable(S.game.c[i])) { pick(-1); if (S.game.c[i].net) say(T.held); else if (S.game.c[i].rock) say(T.beside); return; }
  pick(i);
});
$('board').addEventListener('pointercancel', e => { if (down && e.pointerId === down.id) down = null; });
const ARROW = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const dlg = document.querySelector('dialog[open]'), k = e.key.toLowerCase();
  if (k === 'm' && !e.repeat) return setSound(!S.sound);
  if (!$('cel').hidden) { if (e.key === 'Escape') $('celMap').click(); return; }
  if (dlg) return;
  if (e.key === '?') return openMenu('rules');
  if (screen !== 'play' || !S.game) return;
  if (e.key === 'Escape') return sel >= 0 ? pick(-1) : goMap(S.game.lv);
  if (k === 'h') return $('nook').click();
  if (k === 'd' && !e.repeat && !busy) { const a = sel >= 0 ? sel : cur, t = E.through(S.game, a); if (t >= 0) tryMove(a, t); return; }
  if ((k === '1' || k === '2') && !e.repeat) return power(k === '1' ? 'swim' : 'gold');
  if (document.activeElement !== $('board') && ARROW[e.key]) $('board').focus();
  if (document.activeElement !== $('board') || busy) return;
  if (ARROW[e.key]) {
    e.preventDefault(); restNudge();
    const [dx, dy] = ARROW[e.key]; let [x, y] = E.xy(S.game, cur);
    if (sel >= 0) { const a = sel, b = E.ix(S.game, x + dx, y + dy); tryMove(a, b >= 0 && !S.game.c[b].h ? b : -1); return; }
    for (;;) { x += dx; y += dy; const i = E.ix(S.game, x, y); if (i < 0) return; if (!S.game.c[i].h) { cur = i; break; } }
    at($('cursor'), cur);
  }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (sel === cur) pick(-1); else if (E.movable(S.game.c[cur])) pick(cur); else SND.nope(); }
});
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });   // iPhone Safari ignores user-scalable=no
document.addEventListener('contextmenu', e => e.preventDefault());

// ---------- menu ----------
function drawRules() {
const rule = (src, head, t) => `<div class="rule"><img src="${src}" alt=""><span><b>${head}</b>${t}</span></div>`;
// The specials in the order makes() looks for them, and every pair of two, the weakest first. What each does to an opponent comes from the engine
const kindFor = { p: -1, o: 0, h: 4, k: 1 }, image = s => `<img src="${Art.piece({ k: kindFor[s], s })}" alt="">`, hurts = n => `<i class="hits" role="img" aria-label="${num(n)} extra in battles"><img src="${HEART}" alt="">\u2212${num(n)}</i>`;
const up = t => t[0].toUpperCase() + t.slice(1), all = Object.keys(T.specials), pairs = all.flatMap((a, i) => all.slice(i).map(b => [b, a, E.pairHit({ k: 0, s: a }, { k: 0, s: b })])).sort((a, b) => a[2] - b[2]);
const does = { hh: 'A row and a column together.', oh: 'Three rows and three columns.', oo: 'A much bigger burst, twice.', kk: 'Eight hops.', pp: 'The whole board.' }, does2 = (a, b) => does[[a, b].sort().reverse().join('')] || (a === 'p' || b === 'p' ? 'Every piece of that kind turns into one, and they all go.' : `The ${T.short.k} carries it to three places.`);
$('rSpecials').innerHTML = all.map(s => `<div class="rule" data-s="${s}">${image(s)}<span><b>${T.specials[s][0]} <i class="hits power">strength ${num(E.HIT[s])}</i></b>${T.specials[s][1]}</span></div>`).join('') + '<p class="note">One shape makes one special. If it fits several, you get the one highest on this list. In battles, two swapped specials hit with both their strengths together.</p>';
$('rCombos').innerHTML = pairs.map(([a, b, n]) => `<div class="rule duo" data-s="${a + b}"><span class="two">${image(a) + image(b)}</span><span><b>${a === b ? `Two ${T.short[a]}s` : `${up(T.short[a])} and ${T.short[b]}`} ${hurts(n)}</b>${does2(a, b)}</span></div>`).join('');
$('rBoard').innerHTML = world ? rule(Art.hole(), 'Whirl', 'After every move it turns the pieces around it one place, clockwise.') + rule(Art.pad(5), 'Launch pad', 'Every piece you clear around it lights a lamp. With all eight on, the shuttle lifts off and clears everything above it.') + rule(Art.door(0), 'Star doors', 'Two doors that look the same are neighbours. Tap the piece in one, then the piece in the other. Sliding works too.') + rule(Art.mark(), 'Falling star', 'The number on the ring counts the moves until it falls. The piece that lies there then turns into a nova.') + rule(Art.sand(1), 'Moon dust', 'Clear the piece on it. Dark dust takes two goes.') + rule(Art.rock(1), 'Asteroid', 'Make a line right beside it, or hit it with a special. A glowing one takes two knocks.') + rule(Art.kelp(), 'Frost', 'Holds a piece still. Use that piece in a line to melt it.')
  : rule(Art.sand(1), 'Sand', 'Clear the piece on it. Dark sand takes two washes.') + rule(Art.piece({ b: 1 }), 'Bottle', 'Clear what is under it until it reaches the pale shore line.') + rule(Art.rock(1), 'Barnacle', 'Make a line right beside it, or hit it with a special. A crowded one takes two knocks.') + rule(Art.kelp(), 'Kelp', 'Holds a piece still. Use that piece in a line to tear it off.');
$('rPowers').innerHTML = Object.entries(T.power).map(([p, [a, b]]) => `<div class="rule"><span class="rp" style="--pc:${p === 'swim' ? '#6fe0ff' : '#ffd257'}">${POWPIC[world][p]}</span><span><b>${a}</b>${b[0].toUpperCase() + b.slice(1)}.</span></div>`).join('') + [['Filling them', 'Clear pieces. A power glows when it is full.'], ['Using one', 'Tap it. It changes the board at once and does not use a move.'], ['Still full when you win', 'It goes off by itself, for more points.']].map(([a, b]) => `<div class="rule txt"><b>${a}</b>${b}</div>`).join('');
const heart = [HEART, 'Every piece you clear hits it', world ? 'Only pieces on moon dust do no harm.' : 'Only pieces on sand do no harm.'], pair = [Art.piece({ k: 0, s: 'o' }), 'Two specials swapped', 'They hit extra hard: their two strengths added up.'], weak = [Art.piece({ k: 0, s: 0 }), 'Its weak spot', 'That kind of piece hurts it three times as much.'], back = [Art.rock(1), 'It strikes back', 'Every few moves. Then its weak spot changes.'];
$('rBosses').innerHTML = [heart, weak, pair, back].map(r => rule(...r)).join('');
const played = LEVELS.filter(l => l.side && AREAS[l.area].world === world); $('besideCard').hidden = !!world && !played.length;
const ruleOf = l => { const [name, words] = Stages[l.side.scene].rule; return rule(Scenes.icon(l.side.scene, true), name, words.replace(/ (\S+)$/, '\u00a0$1')); };   // no last word alone on a line
$('rBeside').innerHTML = played.filter(l => !l.area).map(ruleOf).join('') + (world ? '' : rule(Beside.chest(true), 'Tug of War', 'Every line pulls the chest to Nook, and a longer one pulls harder. Lines that fall into place pull a little. Every few moves the crab pulls it back.') + rule(Beside.castle(true), 'Castle Walls', 'Each tower is made of one kind of piece. Three of it in your line lay a floor, four or more lay two. What falls into place by itself brings points only.') + rule(Beside.wave(), 'The wave', 'It comes after every third move and washes the lowest floor out of an unfinished tower, the one nearest the sea first. A finished tower holds.')) + played.filter(l => l.area).map(ruleOf).join('');
$('rStars').innerHTML = rule(Art.star(true), 'The first star', 'Reach every goal.') + rule(Art.star(true), 'The other two', 'Score enough points. The Play tab says how many.') + rule(Art.piece({ k: 4, s: 'h' }), 'Finish early', `Each move you have left turns into a ${T.short.h} at the end, for more points.`);
}
drawRules();
const tiles = l => l.map(([a, b, of]) => `<div><dt>${a}</dt><dd>${b}${of ? ` <small>of ${of}</small>` : ''}</dd></div>`).join('');
// the level you are in, or on the map the one you left open or have before you. It follows the board, which may still be moving under the menu
function drawNow() {
  const inside = screen === 'play', g = S.game, open = !!g && (inside || g.used > 0); $('levelPart').hidden = inside && !g; if (inside && !g) return;
  const lv = open ? LV() : byId(current()), at = !open ? null : inside && shown ? shown : tally(g), best = S.best[lv.id], gate = !open && worldOf(lv.id) && !S.through;
  $('nowHead').textContent = inside ? 'This level' : open ? 'Part way through' : best ? 'Play again' : 'Up next';
  $('nowName').textContent = lv.name; $('nowSub').textContent = !lv.label ? AREAS[lv.area].name : `${lv.label}, ${AREAS[lv.area].name}`;
  $('nowStars').innerHTML = starRow(best ? best.stars : 0); $('nowStars').setAttribute('aria-label', best ? plural(best.stars, 'star') + ' so far' : 'No stars yet');
  $('nowTiles').innerHTML = tiles(at ? [[at.moves === 1 ? 'Move left' : 'Moves left', num(at.moves)], ['Score', num(at.score)], ['Best score', best ? num(best.score) : '&ndash;']] : [['Moves', num(lv.moves)], ['2-star score', num(lv.stars[0])], ['3-star score', num(lv.stars[1])]]);
  const row = (src, t, left) => `<div class="goalrow${beside(lv) ? ' wide' : ''}"><img src="${src}" alt=""><span>${t}</span>${left === undefined ? '' : `<b class="${left ? '' : 'ok'}">${left ? num(left) + ' to go' : 'Done'}</b>`}</div>`;
  $('nowGoals').innerHTML = (at ? E.left(at, lv) : E.goals(lv)).map(q => { const [src, t] = GOAL[q.t](q, lv), plain = short[q.t];   // the stage shows how far these are
    return row(src, t, at && !(plain && q.left) ? q.left : undefined); }).join('') + (at ? lv.stars.map((n, i) => row(Art.star(at.score >= n), `<span class="nw">${num(n)} points</span> <span class="nw">for ${i + 2} stars</span>`, Math.max(0, n - at.score))).join('') : '');
  $('nowPlay').hidden = inside; $('nowPlay').textContent = open ? 'Carry on' : gate ? 'To the gate' : lv.boss ? 'Battle' : !lv.label ? 'Play' : `Play level ${lv.no}`;
  $('nowPlay').onclick = () => { $('menu').close(); open ? enter() : gate ? (goMap(104), travel()) : begin(lv.id); };
  if (!inside) $('restartAsk').hidden = true; $('restart').hidden = !inside || !$('restartAsk').hidden; $('restart').disabled = $('restartYes').disabled = busy;
}
function tab(t) { document.querySelectorAll('.tab').forEach(b => { const on = b.dataset.tab === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('tab-' + b.dataset.tab).hidden = !on; }); $('tab-' + t).append($('about')); }   // the name and the version stand at the end of every tab
function openMenu(t = 'play') {
  $('restartAsk').hidden = $('resetAsk').hidden = true; $('reset').hidden = false; $('appPart').hidden = !!window.Capacitor; drawNow();   // the app does not offer itself
  const got = l => l.filter(q => S.best[q.id]).length, stars = l => l.reduce((a, q) => a + (S.best[q.id]?.stars || 0), 0), all = Object.values(S.best);
  $('statList').innerHTML = tiles([['Levels cleared', num(got(LEVELS)), LEVELS.length], ['Stars', num(stars(LEVELS)), LEVELS.length * 3], ['Levels with 3 stars', num(all.filter(b => b.stars === 3).length)], ['Best scores added up', num(all.reduce((a, b) => a + b.score, 0))], ['Levels started', num(S.tries)], ['Wins', num(S.wins)]]);
  $('placeList').innerHTML = AREAS.map((a, n) => { const l = LEVELS.filter(q => q.area === n), d = got(l); return `<div class="place"><b>${a.name}</b><span class="pst"><img src="${Art.star(true)}" alt="Stars:">${stars(l)} of ${l.length * 3}</span><i style="--p:${d / l.length}"></i><small>${d} of ${l.length} levels cleared</small></div>`; }).join('');
  tab(t); document.body.classList.add('menuopen'); if (!$('menu').open) $('menu').showModal(); bar(innerWidth > 600 ? dimmed(topColour()) : world ? '#43347f' : '#1d5a75');
}
$('menuBtn').onclick = () => { SND.tap(); openMenu(); }; $('rulesBtn').onclick = () => { SND.tap(); openMenu('rules'); };
for (const d of ['card', 'menu']) $(d).addEventListener('close', () => { if ($('cel').hidden && $('warp').hidden && !document.querySelector('dialog[open]')) bar(topColour()); });
$('menu').addEventListener('close', () => document.body.classList.remove('menuopen')); $('menuClose').onclick = () => $('menu').close(); $('menu').onclick = e => { if (e.target === $('menu')) $('menu').close(); };
document.querySelectorAll('.tab').forEach(b => { b.onclick = () => { SND.tap(); tab(b.dataset.tab); }; b.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { const l = [...document.querySelectorAll('.tab')], n = l[(l.indexOf(b) + d + 3) % 3]; tab(n.dataset.tab); n.focus(); } }; });
$('soundBtn').onclick = $('optSound').onclick = () => setSound(!S.sound);
$('optHints').onclick = () => { S.hints = !S.hints; drawSound(); save(); SND.tap(); screen === 'play' && S.hints ? restNudge() : stopNudge(); };
$('backBtn').onclick = () => { SND.tap(); goMap(S.game?.lv || S.last); };
$('restart').onclick = () => { if (!S.game.used) { $('menu').close(); return begin(S.game.lv); } $('restart').hidden = true; $('restartAsk').hidden = false; };
$('restartNo').onclick = () => { $('restart').hidden = false; $('restartAsk').hidden = true; };
$('restartYes').onclick = () => { $('menu').close(); begin(S.game.lv); };
$('reset').onclick = () => { $('reset').hidden = true; $('resetAsk').hidden = false; };
$('resetNo').onclick = () => { $('reset').hidden = false; $('resetAsk').hidden = true; };
$('resetYes').onclick = () => { won = -1; S = { ...fresh(), sound: S.sound, hints: S.hints }; $('menu').close(); goMap(1); };
showVersion($('ver'));

// ---------- the back gesture of a phone, and Back in a browser: one step, the same as the arrow ----------
// The page keeps one history entry for every step there is to go back: one in a level, one more for what is open over it.
// Back takes the top one, and the page follows. Steps taken with the arrow, Esc or a tap take their entries away again, so
// nothing is left behind and on the map Back leaves. The Android app does the same by itself (app/native.js), without entries
const over = () => document.querySelector('dialog[open]');
const steps = () => !$('cel').hidden ? 1 : (screen === 'play') + !!over(), kept = () => history.state?.step || 0;
let dropping = 0;   // entries are being taken away: the Back that does it is not the player's
function syncBack() {
  if (dropping) return;
  const want = steps(); let have = kept();
  while (have < want) history.pushState({ step: ++have }, '');
  if (have > want) { dropping = setTimeout(() => { dropping = 0; }, 1000); history.go(want - have); }
}
function stepBack() {
  const d = over();
  if (!$('cel').hidden) $('celMap').click();
  else if (d) { if (d.dispatchEvent(new Event('cancel', { cancelable: true }))) d.close(); }
  else $('backBtn').click();
}
if (!window.Capacitor?.isNativePlatform?.()) {
  addEventListener('popstate', () => {
    if (dropping) { clearTimeout(dropping); dropping = 0; } else for (let n = 0; n < 3 && steps() > kept(); n++) stepBack();
    syncBack();
  });
  const watch = new MutationObserver(syncBack);
  for (const [id, a] of [['play', 'hidden'], ['cel', 'hidden'], ['card', 'open'], ['menu', 'open']]) watch.observe($(id), { attributes: true, attributeFilter: [a] });
}

// ---------- go ----------
drawSound();
if (S.game) enter(); else goMap();
document.fonts?.ready.then(() => { fitTitle(); });
if (TEST) window.__pt = { get K() { return K; }, travel, power, walk, byId, E, LEVELS, AREAS, heard, begin, goMap, askLevel, tryMove, showMove, enter, sync, hud, celebrate, lost, pcs, get S() { return S; }, get busy() { return busy; }, get side() { return side; }, get screen() { return screen; }, get shown() { return shown; }, set shown(v) { shown = v; }, set fast(v) { fast = v; document.documentElement.classList.toggle('fast', v); }, get bits() { return bits.length; }, get ready() { return ready.size; } };
try { if ('serviceWorker' in navigator && !TEST && !window.Capacitor &&   // the Android app has every file inside already
   (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}
})();
