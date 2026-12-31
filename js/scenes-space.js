// The painted stages of space. They go by the same rules as those of the sea (js/side.js), each in its own way
(function ({ Scenes }) {
const { cl, sm, mix, out, rnd, burst, fall, rr, shade, ball, put, dot, drops, spring, near, bez, sign, lash } = Scenes.kit, INK = '#1b1838', METAL = ['#f4f6ff', '#b4bde0', '#6f78ab'], GOLD = '#ffe27a';
const image = (c, im, x, y, r, a = 1) => { if (im?.complete && im.naturalWidth) { c.globalAlpha = a; c.drawImage(im, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; } };
const halo = (c, x, y, r, col, a = 1) => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
// what falls and flies has almost no weight here
const float = (s, dt, floor) => { for (const d of s.drops) d.vy -= 190 * dt; fall(s, dt, floor); };
const ground = (c, l, r, y, col, line, wave = 3) => { const g = new Path2D(); g.moveTo(l - 8, 190); for (let x = l - 8; x <= r + 14; x += 6) g.lineTo(x, y + wave * Math.sin(x * .019 + 2) + wave * .4 * Math.sin(x * .05)); g.lineTo(r + 14, 190); put(c, g, shade(c, 0, y, 0, y + 40, ...col), line, 2.2); };
const crater = (c, x, y, w, a = 1) => { c.globalAlpha = a; c.beginPath(); c.ellipse(x, y, w, w * .26, 0, 0, 7); c.fillStyle = 'rgba(52,46,86,.42)'; c.fill(); c.beginPath(); c.ellipse(x, y + 1, w, w * .26, 0, .2, 2.9); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke(); c.globalAlpha = 1; };
const MOON = ['#d9d6ea', '#a29dc0', '#6a6590'];

// ---------- Moon Buggy: flat track leads on, a ramp leads up. The buggy drives as far as there is a way, and at the top the station lights up ----------
{
const X0 = 46, Y0 = 134, RISE = 9.5, way = seq => { let x = X0, y = Y0; return seq.map(d => { const q = { x, y, w: d === 'h' ? 22 : 17, d }; x += q.w; if (d === 'v') y -= RISE; q.to = y; return q; }); };
const height = (s, x) => { for (const q of s.way) if (x <= q.x + q.w) return x < q.x ? q.y : mix(q.y, q.to, (x - q.x) / q.w); return s.way.at(-1)?.to ?? Y0; };
function track(c, q, k) {   // k: how much of it is there already
  const x = q.x + q.w * k, y = mix(q.y, q.to, k);
  if (q.d === 'v') {   // a ramp: blocks of moon rock, and a rough plate with a grip on top of them
    const p = new Path2D(`M${q.x - .5} ${q.y - 1}L${x + .5} ${y - 1}V${y + 15}Q${mix(q.x, x, .5)} ${q.y + 13} ${q.x - .5} ${q.y + 11}Z`); put(c, p, shade(c, q.x, q.to, q.x + 4, q.y + 14, '#e9e6f6', '#a7a1c6', '#625c8c'), INK, 1.9); if (k > .7) put(c, `M${q.x + 8} ${q.y - 3}L${q.x + 6.5} ${q.y + 11}M${q.x + 7.5} ${q.y + 4}L${q.x + 16} ${q.y + 2}`, null, 'rgba(27,24,56,.4)', 1.3);
    put(c, `M${q.x - .5} ${q.y - 3.4}L${x + .5} ${y - 3.4}V${y + .6}L${q.x - .5} ${q.y + .6}Z`, '#ffc24d', INK, 1.7); for (const u of [.25, .5, .75]) if (k > u) { const a = mix(q.x, q.x + q.w, u), b = mix(q.y, q.to, u); put(c, `M${a - 1.2} ${b - 2.8}L${a + 1.2} ${b - .2}`, null, 'rgba(120,58,14,.75)', 1.6); } return;
  }
  // a flat plate of metal on two crossed struts
  if (k > .8) for (const [a, b] of [[3, q.w - 4], [q.w - 3, 4]]) { put(c, `M${q.x + a} ${q.y + 1}L${q.x + b} ${q.y + 13}`, null, INK, 3.8); put(c, `M${q.x + a} ${q.y + 1}L${q.x + b} ${q.y + 13}`, null, '#9aa3cc', 1.5); }
  put(c, `M${q.x - .5} ${q.y - 3.4}H${x + .5}V${q.y + 2.4}H${q.x - .5}Z`, '#8b94c4', INK, 1.9); c.fillStyle = '#e6eafc'; c.fillRect(q.x + .6, q.y - 2.4, Math.max(0, q.w * k - 1.2), 2.5); if (k > .9) for (const u of [.18, .82]) dot(c, q.x + q.w * u, q.y + .9, .9, '#3c4376');
}
function buggy(c, x, y, a, t, roll, joy) {
  c.save(); c.translate(x, y); c.rotate(a); const b = roll ? Math.sin(t * 21) * .5 : 0; c.translate(0, b);
  put(c, 'M-11 -15L-14 -29', null, INK, 1.8); c.save(); c.translate(-14, -30); c.rotate(-.5 + .2 * Math.sin(t * 1.2)); put(c, 'M-6 -3Q0 5 6 -3Z', shade(c, -6, -3, 6, 3, ...METAL), INK, 1.7); dot(c, 0, -5, 1.5, '#ff8f74', INK, 1); c.restore();
  put(c, 'M-2 -15Q0 -27 10 -26Q16 -25 17 -15Z', shade(c, 0, -26, 14, -14, '#e6fbff', '#9fdcf6', '#4f9fce'), INK, 2.1); put(c, 'M3 -17Q4.500 -22.500 9 -23', null, 'rgba(255,255,255,.9)', 1.7);
  put(c, 'M-18 -8Q-18 -15.500 -11 -15.500H15Q21 -15 21.500 -8Q21 -5 17 -5H-15Q-18 -5 -18 -8Z', shade(c, 0, -16, 0, -4, '#ffd98a', '#f7a23e', '#c4661e'), INK, 2.2); rr(c, -14, -12.5, 9, 4.4, 1.6); c.fillStyle = '#fff3d0'; c.fill(); c.lineWidth = 1.4; c.stroke(); dot(c, 20, -9.5, 2.2, '#fffbe0', INK, 1.3); if (joy) halo(c, 27, -8, 15, '255,244,190', .55);
  for (const d of [-11, 12]) { c.save(); c.translate(d, -5 - b); c.rotate(x * .16); dot(c, 0, 0, 6.6, ball(c, 0, 0, 7, '#7b81ac', '#464b78', '#2b2e54'), INK, 2); for (let i = 0; i < 6; i++) { c.rotate(1.047); put(c, 'M0 -4.600V-6.400', null, '#aab2d8', 1.5); } dot(c, 0, 0, 2.5, '#e8ecff', INK, 1.2); c.restore(); }
  c.restore();
}
function station(c, x, y, on, open, t, k = 1) {   // a dome with a door; x, y: the middle of its foot
  c.save(); c.translate(x, y); c.scale(k, k); if (on > .02) halo(c, 0, -20, k > 1 ? 36 : 52, '255,226,140', .5 * on); rr(c, -34, -25, 14, 25, 3); c.fillStyle = shade(c, -34, 0, -20, 0, ...METAL); c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); rr(c, -31.5, -19, 9, 19, 4); c.fillStyle = open > .4 ? '#ffe9a6' : '#454a7c'; c.fill(); c.lineWidth = 1.7; c.stroke();
  put(c, 'M-20 0V-14Q-19 -42 7 -42Q33 -42 34 -14V0Z', shade(c, -20, -40, 34, 0, '#f4fbff', '#a9cdf0', '#5e76b4'), INK, 2.5); put(c, 'M-20 -14H34M-5 -39V-14M19 -39.500V-14', null, 'rgba(27,24,56,.38)', 1.7); put(c, 'M-14 -20Q-11 -34 1 -37.500', null, 'rgba(255,255,255,.9)', 2.5);
  for (let i = 0; i < 3; i++) dot(c, -8 + i * 15, -7, 3.6, on > .1 + i * .25 ? '#ffe27a' : '#3b4274', INK, 1.7); put(c, 'M22 -39V-55', null, INK, 2); const f = Math.sin(t * 2.2) * 1.4; put(c, `M22 -56L36 ${-52 + f}L22 -47Z`, shade(c, 22, -56, 36, -48, '#ffb08c', '#e8543e'), INK, 1.7); c.restore();
}
Scenes.add('buggy', {
  box: [398, 168, 0],
  start: () => ({ seq: [], at: 0, way: [], pop: [], x: X0 - 22, on: 0, drops: [], done: false, call: 0 }),
  set(s, d) { s.seq = [...d.seq]; s.way = way(s.seq); s.at = d.at; s.pop = s.seq.map((_, i) => +(i < d.at)); s.done = d.at >= s.seq.length; s.x = s.at ? s.way[s.at - 1].x + s.way[s.at - 1].w - 15 : X0 - 22; s.on = +s.done; s.drops = []; },
  spot: (s, i = s.at) => { const q = s.way[Math.min(i, s.way.length - 1)]; return [q.x + q.w / 2, q.y - 6]; },
  act: { step(s) { if (s.at < s.way.length) s.pop[s.at++] = .001; s.done = s.at >= s.way.length; return 420; }, call(s) { s.call = 1; return 600; } },
  won(s) { s.done = true; }, fin: s => !s.roll && s.on > .97, skip(s) { if (s.done) { const e = s.way.at(-1); s.x = e.x + e.w + 12; s.on = 1; } },
  goal(c) { put(c, 'M38 80V52Q40 16 69 16T99 52V80Z', shade(c, 40, 16, 98, 80, '#f4fbff', '#a9cdf0', '#5e76b4'), INK, 4.5); put(c, 'M47 44Q51 27 64 24', null, '#ffffff', 5); for (const x of [60, 75, 90]) dot(c, x, 66, 5.5, '#ffe27a', INK, 3.5); put(c, 'M80 18V0', null, INK, 4.5); put(c, 'M80 0L100 6L80 13Z', '#ff7a5c', INK, 3.5);
    put(c, 'M12 60L9 40', null, INK, 5); dot(c, 8, 38, 5.5, '#e4e8fa', INK, 3.5); put(c, 'M22 58Q24 40 36 40Q46 41 47 58Z', '#9fe4fb', INK, 4.5); put(c, 'M2 72V61Q2 56 8 56H46Q54 57 54 66V72Z', shade(c, 0, 56, 0, 73, '#ffd98a', '#f28f2e'), INK, 4.5); for (const x of [13, 42]) { dot(c, x, 75, 10, '#565c8e', INK, 4.5); dot(c, x, 75, 3.6, '#e8ecff'); } },
  icon(c, done) { if (done) { station(c, 48.5, 80, 1, 1, .4, 1.26); return; } put(c, 'M4 92Q24 76 50 78T96 88V96H4Z', shade(c, 0, 76, 0, 96, ...MOON), INK, 2.8); c.save(); c.translate(48, 78); c.scale(2.05, 2.05); buggy(c, 0, 1, -.04, .4, false, 0); c.restore(); },
  step(s, dt) {
    s.t += dt; float(s, dt, 150); let busy = false; s.call = Math.max(0, s.call - dt / 1.3);
    s.pop = s.pop.map((v, i) => { if (v <= 0 || v >= 1) return v; const w = Math.min(1, v + dt / .4); busy = true; if (w >= 1) { const q = s.way[i]; burst(s, q.x + q.w, q.to + 8, 5, 30, '#e6e2f4', 0); } return w; });
    const free = s.pop.findIndex(v => v < 1), n = free < 0 ? s.at : free, to = s.done && free < 0 ? s.way.at(-1).x + s.way.at(-1).w + 12 : n ? s.way[n - 1].x + s.way[n - 1].w - 15 : X0 - 22; s.roll = to - s.x > .5; if (s.roll) { s.x += Math.min(to - s.x, dt * mix(24, 70, cl((to - s.x) / 26))); busy = true; if (Math.random() < dt * 9) s.drops.push({ x: s.x - 17, y: height(s, s.x - 14) - 2, vx: -18, vy: -8, r: 1.1 + Math.random() * 1.2, c: '#cfcbe4', l: .5 }); }
    if (s.done && !s.roll) { s.on = near(s.on, 1, dt, 2.6); busy = true; } return busy || s.drops.length || s.call;
  },
  draw(s, c, { l, r, top }) {
    if (!s.way.length) return; const t = s.t, e = s.way.at(-1), ex = e.x + e.w, ey = e.to, n = s.way.length;
    // home in the sky, far hills, then the ground that climbs a little below the track
    const hx = 84, hy = 34 + Math.sin(t * .4); halo(c, hx, hy, 34, '120,190,255', .35); dot(c, hx, hy, 15, ball(c, hx, hy, 16, '#c8f0ff', '#4aa6ea', '#1c4f9c'), INK, 2); c.save(); c.beginPath(); c.arc(hx, hy, 14, 0, 7); c.clip(); put(c, `M${hx - 13} ${hy - 6}Q${hx - 5} ${hy - 12} ${hx + 1} ${hy - 6}T${hx - 4} ${hy + 3}T${hx - 13} ${hy - 6}ZM${hx + 3} ${hy + 3}Q${hx + 9} ${hy} ${hx + 12} ${hy + 5}T${hx + 3} ${hy + 11}Z`, '#6fcf97'); put(c, `M${hx - 12} ${hy + 6}Q${hx - 3} ${hy + 2} ${hx + 5} ${hy - 3}`, null, 'rgba(255,255,255,.75)', 2.6); c.restore();
    put(c, `M${l - 6} 140Q${l + 40} 104 ${l + 92} 122T${l + 210} 108T${r + 8} 92V180H${l - 6}Z`, 'rgba(120,112,166,.38)');
    const P = [[l - 6, 140], [X0 - 10, Y0 + 6]]; s.way.forEach((q, i) => P.push([q.x + q.w * .5, (q.y + q.to) / 2 + 9 + 2 * rnd(i + 3)])); P.push([ex, ey + 4], [ex + 78, ey + 4], [r + 8, ey + 14], [r + 8, 180], [l - 6, 180]);
    const g = new Path2D(); g.moveTo(...P[0]); for (let i = 1; i < P.length - 5; i++) g.quadraticCurveTo(...P[i], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); P.slice(-5).forEach(p => g.lineTo(...p)); g.closePath(); put(c, g, shade(c, 40, 60, 230, 180, ...MOON), INK, 2.3); c.save(); c.clip(g); for (const [x, y, w] of [[96, 152, 17], [170, 140, 13], [226, 151, 21], [292, 128, 15], [330, 152, 18], [262, 122, 8]]) crater(c, x, y, w, .85); c.restore();
    station(c, ex + 45, ey + 4, s.on, s.done ? 1 : 0, t);
    c.setLineDash([3, 3]); s.way.forEach((q, i) => { if (i < s.at) return; const next = i === s.at, p = new Path2D(`M${q.x + 1} ${q.y - 2.5}L${q.x + q.w - 1} ${q.to - 2.5}V${q.to + 3.5}L${q.x + 1} ${q.y + 3.5}Z`); put(c, p, next ? 'rgba(255,226,122,.4)' : 'rgba(24,20,56,.3)', next ? GOLD : 'rgba(255,255,255,.75)', next ? 2.2 : 1.3); }); c.setLineDash([]);
    s.way.forEach((q, i) => { if (s.pop[i] > 0) track(c, q, s.pop[i] >= 1 ? 1 : out(s.pop[i])); });
    const a = Math.atan2(height(s, s.x + 11) - height(s, s.x - 11), 22), fade = s.done ? 1 - sm(ex + 2, ex + 11, s.x) : 1; if (fade > 0) { c.globalAlpha = fade; buggy(c, s.x, (height(s, s.x + 11) + height(s, s.x - 11)) / 2 - 3, a, t, s.roll, 1); c.globalAlpha = 1; }
    if (s.at < n) { const q = s.way[s.at], lie = q.d === 'h', w = lie ? 42 : 17, h = lie ? 17 : 42, [k, turn, dim] = sign(s, t), x = Math.max(q.x + q.w / 2 + 5, X0 + 16), y = Math.max(top + 5 + h / 2, q.to - (lie ? 36 : 24) - h / 2); c.save(); c.translate(x, y); c.scale(k, k); c.rotate(turn); halo(c, 0, 0, 36, '255,226,122', dim ? .15 : .5); rr(c, -w / 2, -h / 2, w, h, 8.5); c.fillStyle = 'rgba(24,20,60,.9)'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = dim ? '#b9c0dc' : GOLD; c.stroke(); for (const d of [-12, 0, 12]) dot(c, lie ? d : 0, lie ? 0 : d, 4.4, ball(c, lie ? d : 0, lie ? 0 : d, 4.6, ...(dim ? ['#eef1fb', '#b9c0dc', '#8489b0'] : ['#ffffff', '#ffeaa0', '#ffc94a']))); c.restore(); }
    drops(s);
  },
});
}

// ---------- Big Telescope: one of each piece melts into a lens. With every lens the picture in the round window gets sharper ----------
{
const PX = 142, PY = 82, TILT = -.42, VX = 322, VY = 62, R = 41, sx = k => 90 + k * 30, SY = 139, along = u => [PX + Math.cos(TILT) * u, PY + Math.sin(TILT) * u], lensAt = i => along([-16, 12, 42][i]);
const lens = (c, x, y, a, k, g = 1) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.beginPath(); c.ellipse(0, 0, 5.4, 14.5, 0, 0, 7); c.fillStyle = shade(c, -5, -14, 5, 14, '#ffffff', '#9ff0ff', '#3fa9da'); c.globalAlpha *= g; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); put(c, 'M-2 -9Q-3.500 0 -1.500 8', null, 'rgba(255,255,255,.95)', 1.7); c.restore(); };
function scope(c, t, s) {   // the tube, open at the side so that its three places can be seen
  for (const [a, b] of [[-26, 48], [26, 48], [2, 52]]) { put(c, `M${PX} ${PY + 8}L${PX + a} ${PY + b}`, null, INK, 7.4); put(c, `M${PX} ${PY + 8}L${PX + a} ${PY + b}`, null, '#a4acd2', 3.4); }
  c.save(); c.translate(PX, PY); c.rotate(TILT); const tube = (x, w, h, col) => { rr(c, x, -h / 2, w, h, 4); c.fillStyle = shade(c, 0, -h / 2, 0, h / 2, ...col); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); };
  tube(-64, 16, 17, ['#8a90bc', '#565c8e', '#343960']); tube(-50, 20, 27, METAL); tube(-32, 92, 40, ['#ffffff', '#c3cbea', '#767fb2']); tube(57, 15, 48, ['#ffd98a', '#f4a13c', '#b8601f']); rr(c, -26, -12, 80, 24, 7); c.fillStyle = 'rgba(26,24,66,.88)'; c.fill(); c.lineWidth = 1.8; c.stroke(); put(c, 'M-26 -16.500H50', null, 'rgba(255,255,255,.9)', 2.2); c.restore();
  dot(c, PX, PY + 9, 7, ball(c, PX, PY + 9, 7, '#ffe6a8', '#f4a13c', '#a85a1c'), INK, 2);
}
function view(c, x, y, r, clear, t) {   // what it sees: colours that run into each other at first, a world with rings at the end
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.fillStyle = shade(c, x - r, y - r, x + r, y + r, '#33206e', '#1c1548', '#0c0b28'); c.fillRect(x - r, y - r, r * 2, r * 2); const b = 1 - clear;
  halo(c, x - r * .4, y + r * .3, r * .9, '230,110,220', .5); halo(c, x + r * .5, y - r * .4, r * .8, '90,170,255', .5); for (let i = 0; i < 16; i++) { const a = x - r + rnd(i + 2) * r * 2, d = y - r + rnd(i + 33) * r * 2, q = r * (.02 + .02 * rnd(i + 5)); c.globalAlpha = clear * (.6 + .4 * Math.sin(t * 2 + i * 2)) + .12; dot(c, a, d, q + b * r * .06, '#fff'); } c.globalAlpha = 1;
  if (b > .03) for (let i = 0; i < 9; i++) { const a = i * .7, d = r * .3 * b; halo(c, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.75 + .25 * b), i % 2 ? '255,201,138' : '255,150,185', .2 + .22 * b); } c.globalAlpha = sm(.3, 1, clear);
  c.save(); c.translate(x + r * .03 * Math.sin(t * .5), y + r * .035 * Math.sin(t * .8)); c.rotate(-.34 + .03 * Math.sin(t * .6)); c.scale(r / 41, r / 41); const ring = (a, e) => { for (const [w, col] of [[8.6, INK], [5.6, '#ffe3a4'], [1.4, '#d99a5c']]) { c.beginPath(); c.ellipse(0, 0, 30, 8.5, 0, a, e); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }; ring(Math.PI, 6.2832); dot(c, 0, 0, 17, ball(c, 0, 0, 18, '#ffe9c4', '#ff9f7c', '#c04a7e'), INK, 2.2); c.save(); c.beginPath(); c.arc(0, 0, 16, 0, 7); c.clip(); put(c, 'M-18 -6Q0 0 18 -6M-18 5Q0 11 18 5', null, 'rgba(255,240,210,.5)', 3.4); c.restore(); ring(0, Math.PI); c.restore(); c.globalAlpha = 1;
  put(c, `M${x - r * .72} ${y - r * .3}Q${x - r * .6} ${y - r * .72} ${x - r * .16} ${y - r * .82}`, null, 'rgba(255,255,255,.55)', r * .09); c.restore();
}
const EAT = 1.7;
Scenes.add('scope', {
  box: [398, 168, 0],
  start: o => ({ n: o.n, at: 0, has: [], land: [0, 0, 0, 0, 0], eat: null, clear: 0, drops: [], pics: o.pics, call: 0, party: 0 }),
  set(s, d) { s.at = d.at; s.has = [...d.has]; s.land = s.land.map((_, k) => +s.has.includes(k)); s.eat = null; s.clear = d.at / s.n; s.drops = []; },
  spot: (s, i, ev) => [sx(ev?.k ?? 2), SY],
  act: { lay(s, e) { s.land[e.k] = .001; if (e.pearl) { s.eat = { t: 0, n: s.at }; s.at++; s.has = []; } else s.has.push(e.k); return 420; }, call(s) { s.call = 1; return 600; } },
  fin: s => !s.eat && s.party > 1.6, skip(s) { s.party = 0; },   // no shooting star hangs still in the sky
  won(s) { s.party = .001; for (let i = 0; i < 12; i++) s.drops.push({ x: VX + Math.cos(i / 12 * 6.3) * R, y: VY + Math.sin(i / 12 * 6.3) * R, vx: Math.cos(i / 12 * 6.3) * 40, vy: Math.sin(i / 12 * 6.3) * 40, r: 2, c: GOLD, l: 1 }); },
  goal(c) { view(c, 50, 50, 42, 1, 1); dot(c, 50, 50, 42, null, INK, 13); dot(c, 50, 50, 42, null, '#f4b14a', 6.5); },
  icon(c, done) { if (done) { view(c, 50, 50, 42, 1, 1); dot(c, 50, 50, 42, null, INK, 9); dot(c, 50, 50, 42, null, '#f4b14a', 4.5); return; } c.save(); c.translate(50, 53); c.scale(.67, .8); c.translate(-PX - 3, -PY - 5); scope(c, 0); c.restore(); },
  step(s, dt) {
    s.t += dt; float(s, dt, 170); let busy = false; s.call = Math.max(0, s.call - dt / .7); s.land = s.land.map((v, k) => { if (v <= 0 || v >= 1) return v; busy = true; return Math.min(1, v + dt / .38); });
    const e = s.eat; if (e) { const was = e.t; e.t += dt; busy = true; const past = v => was < v && e.t >= v; if (past(.62)) burst(s, sx(2), SY - 24, 12, 60, '#c8f6ff', 0); if (past(EAT - .3)) { const [x, y] = lensAt(e.n); burst(s, x, y, 8, 46, '#ffffff', 0); } if (was < .55 && e.t >= .55) s.land = s.land.map((_, k) => +s.has.includes(k)); if (e.t > EAT) s.eat = null; }
    const to = (s.at - (e && e.t < EAT - .3 ? 1 : 0)) / s.n, was = s.clear; s.clear = near(s.clear, to, dt, 2.4); if (s.party) s.party += dt; return busy || s.drops.length || s.call || Math.abs(was - s.clear) > .001 || s.party && s.party < 1.6;
  },
  draw(s, c, { l, r, sky }) {
    const t = s.t, e = s.eat; for (let i = 0; i < 34; i++) { c.globalAlpha = .2 + .6 * (.5 + .5 * Math.sin(t * (.7 + rnd(i + 9)) + i * 2.1)); dot(c, l + rnd(i) * (r - l), sky + 4 + rnd(i + 30) * (116 - sky), .7 + rnd(i + 5) * .9, '#fff3d8'); } c.globalAlpha = 1;
    // a satellite crosses slowly, and now and then a star falls: after the win many of them
    { const u = (t * .045 + .35) % 1; c.save(); c.translate(mix(l - 20, r + 20, u), 26 + 9 * Math.sin(u * 3)); c.rotate(.16 * Math.sin(t * .6) - .2); for (const d of [-1, 1]) { put(c, `M${d * 3} 0H${d * 7}`, null, INK, 2.4); rr(c, d > 0 ? 6 : -17, -3.6, 11, 7.2, 1.2); c.fillStyle = '#5a8fd8'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); } rr(c, -4, -4.5, 8, 9, 2); c.fillStyle = '#e4e8fa'; c.fill(); c.lineWidth = 1.7; c.stroke(); dot(c, 0, -6.5, 1.5, t % 1.6 < .3 ? '#ff8f74' : '#8a3a44'); c.restore(); }
    for (let i = 0, n = s.party ? 3 : 1; i < n; i++) { const p = s.party ? 1.7 : 5.3, q = t / p + i * .37, u = (q % 1) * (s.party ? 2 : 5), k = Math.floor(q) + i * 7; if (u > 1) continue; const x = l + (.15 + .7 * rnd(k)) * (r - l) + u * 62, y = 6 + 34 * rnd(k + 3) + u * 24; c.globalAlpha = Math.sin(u * Math.PI); c.lineCap = 'round'; put(c, `M${x} ${y}L${x - 22} ${y - 8.5}`, null, '#fff3c4', 2); c.globalAlpha = 1; }
    ground(c, l, r, 126, MOON, INK); for (const [x, y, w] of [[50, 139, 13], [292, 144, 20], [354, 137, 11]]) crater(c, x, y, w);
    // its look: from the tube to the round window
    { const [a, b] = along(74), g = c.createLinearGradient(a, b, VX, VY); g.addColorStop(0, `rgba(160,236,255,${.16 + .3 * s.clear + .04 * Math.sin(t * 1.3)})`); g.addColorStop(1, `rgba(160,236,255,${.05 + .1 * s.clear})`); c.fillStyle = g; c.beginPath(); c.moveTo(a - 7, b - 18); c.lineTo(VX - 14, VY - R + 2); c.lineTo(VX - 14, VY + R - 2); c.lineTo(a + 9, b + 20); c.fill(); }
    c.save(); c.translate(PX, PY); c.rotate(.013 * Math.sin(t * .8)); c.translate(-PX, -PY); scope(c, t, s); for (let i = 0; i < s.n; i++) { const [x, y] = lensAt(i); if (i < s.at && !(e && e.n === i && e.t < EAT - .3)) lens(c, x, y, TILT, .78); else { c.save(); c.translate(x, y); c.rotate(TILT); c.setLineDash([2.6, 2.6]); c.beginPath(); c.ellipse(0, 0, 4.4, 10.8, 0, 0, 7); c.lineWidth = 1.5; c.strokeStyle = 'rgba(200,240,255,.9)'; c.stroke(); c.restore(); } } c.restore();
    const k = 1 + (s.party ? .07 * Math.sin(Math.min(1, s.party / 1.4) * Math.PI * 3) * (1 - Math.min(1, s.party / 1.4)) : 0); if (s.clear > .05) halo(c, VX, VY, R + 22, '150,220,255', .4 * s.clear); view(c, VX, VY, R * k, s.clear, t); dot(c, VX, VY, R * k, null, INK, 8.5); dot(c, VX, VY, R * k, null, shade(c, VX - R, VY - R, VX + R, VY + R, '#ffe6a8', '#f4a13c', '#a85a1c'), 4.4);
    // a tray with one place for each piece
    rr(c, sx(0) - 19, SY - 15, 158, 30, 15); c.fillStyle = 'rgba(28,24,66,.82)'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    for (let q = 0; q < 5; q++) { const x = sx(q), v = s.land[q], im = s.pics[q], beg = s.call && v <= 0 ? 1 + .16 * Math.abs(Math.sin(s.call * Math.PI * 3)) * s.call : 1; if (e && e.t < .62 && v > 0) { const u = sm(.08 + q * .02, .58, e.t); image(c, im, mix(x, sx(2), u), mix(SY, SY - 24, u) - Math.sin(u * Math.PI) * 10, 12 * (1 - .7 * u), 1 - sm(.85, 1, u)); continue; } const full = v > 0; dot(c, x, SY, 12.6 * beg, full ? 'rgba(64,56,120,.95)' : 'rgba(18,16,46,.7)', full ? GOLD : 'rgba(255,255,255,.7)', full ? 2.3 : 1.5); if (full) image(c, im, x, SY - (1 - Math.min(1, v * 1.6)) * 8, 11.4 * mix(.5, 1, v >= 1 ? 1 : spring(v, 2))); else image(c, im, x, SY, 9.8 * beg, .4); }
    if (e && e.t > .55 && e.t < EAT - .3) { const u = sm(.85, EAT - .3, e.t), [x, y] = lensAt(e.n), g = spring(cl((e.t - .55) / .5), 2); halo(c, mix(sx(2), x, u), mix(SY - 26, y, u) - Math.sin(u * Math.PI) * 22, 26, '190,245,255', .7); lens(c, mix(sx(2), x, u), mix(SY - 26, y, u) - Math.sin(u * Math.PI) * 22, mix(0, TILT, u), g * mix(1.15, .78, u)); }
    drops(s);
  },
});
}

const ICE = ['#f2fbff', '#a9d4ee', '#5d8fc0'];
const ringed = (c, x, y, k, a = 1) => { c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(-.3); c.scale(k, k); const ring = (u, v) => { for (const [q, w, col] of [[44, 6, 'rgba(214,240,255,.75)'], [35, 4, 'rgba(160,200,240,.6)']]) { c.beginPath(); c.ellipse(0, 0, q, q * .24, 0, u, v); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }; ring(Math.PI, 6.2832); dot(c, 0, 0, 22, ball(c, 0, 0, 23, '#e9fbff', '#8fc6ee', '#3c67ae')); c.save(); c.beginPath(); c.arc(0, 0, 22, 0, 7); c.clip(); put(c, 'M-24 -8Q0 0 24 -8M-24 6Q0 14 24 6', null, 'rgba(255,255,255,.3)', 5); c.restore(); ring(0, Math.PI); c.restore(); };

// ---------- Runway Lights: two lights wait at a time, each for its own piece. The ship circles and comes lower with every one of them, and lands when all are lit ----------
{
const DECK = 126, at = (s, i) => 199 + (i - (s.n - 1) / 2) * (346 / s.n);
function light(c, s, i, t, here) {
  const x = here ?? at(s, i), on = s.dark ? 0 : s.glow[i], ask = s.want.find(w => w[0] === i), k = ask ? s.grow[i] : 0;
  put(c, `M${x - 9} ${DECK}L${x - 6} ${DECK - 8}H${x + 6}L${x + 9} ${DECK}Z`, shade(c, x - 8, 0, x + 8, 0, ...METAL), INK, 2); put(c, `M${x - 2} ${DECK - 8}V${DECK - 15}H${x + 2}V${DECK - 8}Z`, '#8a93c2', INK, 1.6);
  if (on > .02) halo(c, x, DECK - 21, 30 * on, '120,255,226', .85 * on);
  put(c, `M${x - 9.5} ${DECK - 14}Q${x - 9.5} ${DECK - 28} ${x} ${DECK - 28}T${x + 9.5} ${DECK - 14}Z`, on > .02 ? shade(c, 0, DECK - 28, 0, DECK - 14, '#f4fffb', '#7dffe0', '#2fc4a8') : shade(c, x - 8, DECK - 28, x + 8, DECK - 14, '#7d88b8', '#4c5589', '#30376a'), INK, 2.1); put(c, `M${x - 5.5} ${DECK - 18}Q${x - 5} ${DECK - 24.5} ${x - .5} ${DECK - 25}`, null, 'rgba(255,255,255,.75)', 1.8);
  if (k > .02) { const y = DECK - 51 - 1.4 * Math.sin(t * 2.4 + i * 2), r = 16.5 * k * (1 + .14 * Math.abs(Math.sin(s.call * 9)) * s.call); halo(c, x, y, 34 * k, '255,226,122', .5); put(c, `M${x - 4} ${y + r - 1.5}L${x} ${y + r + 6}L${x + 4} ${y + r - 1.5}Z`, GOLD); dot(c, x, y, r, 'rgba(22,24,66,.9)', GOLD, 2.5); image(c, s.pics[ask[1]], x, y, 13.4 * k); }
}
function ship(c, x, y, a, k, t, legs, fire) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); if (legs > .02) for (const [d, e] of [[-15, -20], [13, 18]]) { put(c, 'M' + d + ' 6L' + mix(d, e, legs) + ' ' + mix(7, 17, legs), null, INK, 4.4); put(c, 'M' + d + ' 6L' + mix(d, e, legs) + ' ' + mix(7, 17, legs), null, '#b4bde0', 1.8); rr(c, mix(d, e, legs) - 4.5, mix(7, 16, legs), 9, 3, 1.4); c.fillStyle = '#e4e8fa'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = INK; c.stroke(); }
  if (fire > .02) { const f = fire * (1 + .2 * Math.sin(t * 31)); put(c, 'M-31 -5Q' + (-48 - 9 * f) + ' -1 ' + (-52 - 15 * f) + ' 0Q' + (-46 - 7 * f) + ' 3 -31 5Z', '#ffb347'); put(c, 'M-31 -3Q' + (-42 - 4 * f) + ' 0 -31 3Z', '#fff3c4'); }
  put(c, 'M-18 -6L-33 -23H-22L-3 -8Z', shade(c, -30, -23, -8, -6, '#ffb08c', '#e8543e', '#a3303c'), INK, 2.2); rr(c, -34, -6.5, 9, 13, 2.5); c.fillStyle = '#5a628f'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  put(c, 'M-28 -7Q-6 -14 14 -9Q30 -5 38 3Q30 9 12 9.500H-22Q-30 8 -28 -7Z', shade(c, 0, -12, 0, 10, '#ffffff', '#cdd6f2', '#7c86bd'), INK, 2.5); put(c, 'M10 -10Q17 -17 27 -5.500Q20 -2 8 -2.500Q7 -7 10 -10Z', shade(c, 8, -14, 26, -2, '#e6fbff', '#74c6f2', '#2f79ba'), INK, 2); put(c, 'M-24 4H33', null, '#e8543e', 2.6); for (const d of [-14, -5]) dot(c, d, -2.4, 2.6, '#8fe6ff', INK, 1.4);
  put(c, 'M-12 4L-28 11.500H-15L6 6Z', shade(c, -20, 4, -10, 16, '#ffb08c', '#e8543e'), INK, 2.1); c.restore();
}
// the same ship from in front as it turns towards us, and from behind as it turns away
function head(c, x, y, k, t, behind) {
  c.save(); c.translate(x, y); c.scale(k, k); c.rotate(.12 * Math.sin(t * 1.1)); for (const d of [-1, 1]) put(c, `M${d * 7} 2L${d * 24} 10H${d * 14}L${d * 5} 8Z`, shade(c, 0, 2, 0, 11, '#ffb08c', '#e8543e'), INK, 2.1); put(c, 'M-2.500 -9L-1.500 -23H1.500L2.500 -9Z', '#e8543e', INK, 2.1);
  dot(c, 0, 0, 11.5, ball(c, 0, 0, 12, '#ffffff', '#cdd6f2', '#7c86bd'), INK, 2.5); if (behind) { dot(c, 0, 1, 6.5, '#5a628f', INK, 2); dot(c, 0, 1, 3.6 + .5 * Math.sin(t * 31), '#ffe2a0'); halo(c, 0, 1, 15, '255,180,80', .7); } else { put(c, 'M-8 -3Q-7 -9 0 -9T8 -3Q0 0 -8 -3Z', shade(c, 0, -9, 0, 0, '#e6fbff', '#74c6f2', '#2f79ba'), INK, 1.9); put(c, 'M-10.500 4H10.500', null, '#e8543e', 2.4); } c.restore();
}
// one of the crew, who waves
function pilot(c, x, y, t) { c.save(); c.translate(x, y); for (const d of [-3, 3]) put(c, `M${d} -7V-1`, null, INK, 5.6); for (const d of [-3, 3]) put(c, `M${d} -7V-1.500`, null, '#e4e8fa', 3); c.save(); c.translate(5, -15); c.rotate(.5 + .45 * Math.sin(t * 7)); put(c, 'M0 0V-9', null, INK, 5.4); put(c, 'M0 0V-9', null, '#e4e8fa', 3); c.restore(); rr(c, -6.5, -18, 13, 12, 4); c.fillStyle = shade(c, -6, 0, 6, 0, '#ffffff', '#c3cbea'); c.fill(); c.lineWidth = 1.9; c.strokeStyle = INK; c.stroke(); put(c, 'M-6 -11H6', null, '#e8543e', 2.2); dot(c, 0, -23, 7, '#ffffff', INK, 1.9); rr(c, -4.6, -26.5, 9.2, 7, 3.2); c.fillStyle = '#2f79ba'; c.fill(); c.lineWidth = 1.4; c.stroke(); dot(c, -2, -24.6, 1, '#fff'); c.restore(); }
// round and round over the field: far away it is small and flies back, near it is larger and flies ahead
const ring = (a, low) => { const z = Math.sin(a), k = mix(.5, .68, low) * (1 + .16 * z); return [199 - 150 * Math.cos(a), mix(18, 40, low) + 7 * z, k, cl(Math.sin(a) * 2.2, -1, 1)]; };
Scenes.add('runway', {
  box: [398, 168, 0],
  start: o => ({ n: o.n, at: 0, lit: [], want: [], glow: Array(o.n).fill(0), grow: Array(o.n).fill(1), low: 0, a: .6, land: 0, drops: [], pics: o.pics, call: 0 }),
  set(s, d) { s.lit = [...d.lit]; s.want = structuredClone(d.want); s.at = d.at; s.done = d.at >= s.n; s.glow = s.glow.map((_, i) => d.lit[i]); s.low = d.at / s.n; s.grow = s.grow.map(() => 1); s.land = +s.done; s.drops = []; },
  spot: (s, n, ev) => [at(s, ev?.lamp ?? s.want[0]?.[0] ?? 0), DECK - 50],
  act: {
    light(s, e) { const x = at(s, e.lamp); s.drops.push(...Array.from({ length: 12 }, (_, i) => ({ x, y: DECK - 22, vx: Math.cos(i / 12 * 6.3) * 44, vy: Math.sin(i / 12 * 6.3) * 44, r: 1.5 + i % 3 * .5, c: i % 2 ? '#c8fff2' : '#5ff0d0', l: .8 }))); if (!s.lit[e.lamp]) { s.lit[e.lamp] = 1; s.at++; } for (const w of e.want) if (!s.want.some(q => q[0] === w[0])) s.grow[w[0]] = 0; s.want = structuredClone(e.want).filter(w => !s.lit[w[0]]); s.done = s.at >= s.n; if (s.done) s.rush = Math.max(1.2, (6.2832 - (s.a % 6.2832)) / .8); return 420; },
    call(s) { s.call = 1; return 600; },
  },
  goal(c) { c.translate(50, 56); c.scale(.84, .98); c.translate(-50, -50); rr(c, -4, 72, 108, 14, 5); c.fillStyle = '#5a6399'; c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke(); for (const x of [5, 95]) { put(c, `M${x - 9} 72V63Q${x - 9} 52 ${x} 52T${x + 9} 63V72Z`, '#7dffe0', INK, 4.5); } for (const x of [22, 43, 64]) { c.fillStyle = '#8fffe0'; c.fillRect(x, 77, 13, 4); }
    ship(c, 49, 52, 0, 1.06, 0, 1, 0); },
  icon(c, done) { if (done) { c.save(); c.translate(50, 56); ship(c, 0, 0, -.08, 1.24, 0, 1, 0); c.restore(); return; } c.save(); c.translate(50, 92); c.scale(2.6, 2.6); c.translate(-50, -DECK); light(c, { n: 1, want: [], glow: [.51], dark: 1, grow: [0], pics: [] }, 0, 0, 50); c.restore(); },
  fin: s => s.land >= 1,
  won(s) { for (let i = 0; i < s.n; i++) burst(s, at(s, i), DECK - 26, 4, 60, i % 2 ? '#c8fff2' : '#5ff0d0', 0); },
  step(s, dt) {
    s.t += dt; float(s, dt, 190); if (s.land >= 1) s.glee = (s.glee || 0) + dt; s.call = Math.max(0, s.call - dt / .7); s.low = near(s.low, s.at / s.n, dt, 1.8); let on = false; s.glow = s.glow.map((v, i) => { const w = near(v, s.lit[i] || 0, dt, 4.5); on ||= w !== v; return w; }); s.grow = s.grow.map(v => { if (v < .98) on = true; return near(v, 1, dt, 6); });
    if (!s.done) s.a = (s.a + dt * .62) % 6.2832; else if (!s.land) { s.a += dt * s.rush; on = true; if (s.a >= 6.2832) { s.a = 0; s.land = .001; } }
    if (s.land && s.land < 1) { const was = s.land; s.land = Math.min(1, s.land + dt / 1.7); on = true; if (was < .9 && s.land >= .9) for (const d of [-20, 0, 20]) burst(s, 262 + d, DECK + 2, 5, 40, '#dfeaff', 0); } return on || s.drops.length || s.call;
  },
  draw(s, c, { l, r }) {
    const t = s.t; ringed(c, 344, 38, .82, .8); ground(c, l, r, 116, ICE, INK, 4); for (const [x, h, w] of [[l + 22, 30, 9], [l + 38, 19, 7], [r - 40, 26, 8], [r - 24, 38, 10]]) { put(c, `M${x - w} 122L${x - w * .7} ${122 - h * .7}L${x} ${122 - h}L${x + w * .8} ${122 - h * .6}L${x + w} 122Z`, shade(c, x - w, 0, x + w, 0, '#ffffff', '#9fdcf6', '#4a84c0'), INK, 2); put(c, `M${x} ${122 - h}L${x - 1} 121`, null, 'rgba(27,24,56,.35)', 1.3); }
    // the runway: a plate with lines that light up under the lights that are on
    c.fillStyle = shade(c, 0, DECK - 5, 0, DECK + 9, '#5c659c', '#414a80'); c.fillRect(l - 4, DECK - 5, r - l + 8, 14); c.fillStyle = shade(c, 0, DECK + 9, 0, DECK + 20, '#343b6c', '#23284f'); c.fillRect(l - 4, DECK + 9, r - l + 8, 11); s.glow.forEach((g, i) => { if (g < .02) return; c.globalAlpha = .55 * g; c.fillStyle = '#8fffe6'; c.beginPath(); c.ellipse(at(s, i), DECK + 1, 24, 4, 0, 0, 7); c.fill(); c.globalAlpha = 1; });
    for (let x = 199 - 26 * Math.ceil((219 - l) / 26); x < r + 10; x += 26) { rr(c, x, DECK + 12, 13, 2.8, 1.4); const i = s.glow.findIndex((g, i) => Math.abs(at(s, i) - x - 6) < 26 && g > .5); c.fillStyle = i >= 0 ? '#8fffe6' : 'rgba(230,236,255,.5)'; c.fill(); } c.lineWidth = 2.3; c.strokeStyle = INK; c.beginPath(); for (const y of [DECK - 5, DECK + 9, DECK + 20]) { c.moveTo(l - 4, y); c.lineTo(r + 4, y); } c.stroke();
    const [px, py, pk, turn] = ring(s.a, s.low), u = s.land * s.land * (3 - 2 * s.land), x = mix(px, 262, u), y = mix(py + 1.5 * Math.sin(t * 1.7), DECK - 13, u ** 1.5), k = mix(pk, 1.05, u), dir = s.land ? Math.min(1, s.land * 9) : turn, down = s.land > .5, glee = s.land >= 1 ? s.glee || 0 : 0;
    if (s.land > .35 && s.land < 1) for (const d of [-10, 10]) { c.globalAlpha = .4; put(c, `M${x + d - 4} ${y + 11}L${x + d} ${y + 24 + 5 * Math.sin(t * 30 + d)}L${x + d + 4} ${y + 11}Z`, '#9ff0ff'); c.globalAlpha = 1; }
    const fly = () => { if (Math.abs(dir) < .55) return head(c, x, y, k * mix(1.15, 1, Math.abs(dir) / .55), t, !s.land && Math.cos(s.a) < 0); c.save(); c.translate(x, y); c.scale(dir, 1); ship(c, 0, 0, s.land ? .13 * (1 - u) - .05 * Math.sin(u * Math.PI) : .06, k, t, sm(.1, .5, s.land), 1 - u); c.restore(); };
    if (glee) { for (let i = 0; i < s.n; i++) halo(c, at(s, i), DECK - 21, 40, '160,255,232', .9 * Math.max(0, Math.sin(glee * 4.2 - i * .7)) ** 3); }
    if (!down) fly(); for (let i = 0; i < s.n; i++) if (!s.want.some(w => w[0] === i)) light(c, s, i, t); for (const [i] of s.want) light(c, s, i, t); if (glee) pilot(c, mix(272, 323, sm(.2, 1.5, glee)), DECK + 8 - (glee < 1.5 ? Math.abs(Math.sin(glee * 11)) * 1.6 : 0), t); if (down) fly(); drops(s);
  },
});
}

// ---------- Warm Station: every piece brings warmth, dome by dome, and somebody waves from each that is warm. The gems on the roofs bring the frost back. On a warm roof a small heat lamp stands on its post instead: never both ----------
{
const BASE = 129, N = 5, px = i => 199 + (i - 2) * 76, SIZE = [30, 33, 36, 33, 30], FOLK = [['#f2c39a', '#6a3b20', '#ff8f5a'], ['#a86b44', '#2b1a18', '#5fd6c0'], ['#ffd9b4', '#e0a03c', '#8f7bf0'], ['#d99a68', '#3a2430', '#ffc64a'], ['#ffd2b8', '#b0502c', '#6fb4ff']];
function gem(c, x, y, k, live) {   // three crystals on the top of a dome
  if (live > .02) halo(c, x, y - 6, 26, '150,255,214', .8 * live); for (const [d, h, a] of [[-5, 10, -.5], [5, 11, .45], [0, 15, 0]]) { c.save(); c.translate(x + d * k, y); c.rotate(a); c.scale(k, k * (1 + .12 * live)); put(c, `M-4.200 1L-4 ${-h * .62}L0 ${-h}L4 ${-h * .6}L4.200 1Z`, shade(c, -4, 0, 4, 0, '#e8fff6', '#6be3b4', '#23866b'), INK, 1.7); put(c, `M0 ${-h}V0`, null, 'rgba(14,70,54,.4)', 1.1); c.restore(); }
}
function friend(c, x, y, k, i, t, up) {   // up: how far they have come to the window
  const [skin, hair, wool] = FOLK[i], w = Math.sin(t * 6.1 + i * 2.3) * .38 * (Math.sin(t * .8 + i * 1.9) > -.3 ? 1 : .15); c.save(); c.translate(x, y + (1 - up) * 24 * k); c.scale(k, k);
  c.save(); c.translate(6.5, 6); c.rotate(.5 + w); put(c, 'M-2 2Q-1 -8 0 -11', null, INK, 6.4); put(c, 'M-2 2Q-1 -8 0 -11', null, wool, 3.8); dot(c, 0, -12.5, 2.7, skin, INK, 1.3); c.restore();
  put(c, 'M-10 15Q-9 5 0 5T10 15Z', wool, INK, 1.8); dot(c, 0, -1.5, 7, skin, INK, 1.8); put(c, 'M-7.400 -2Q-8 -10 0 -9.800Q8 -10 7.400 -2Q4 -6 0 -5.600T-7.400 -2Z', hair, INK, 1.3); for (const d of [-2.6, 2.6]) dot(c, d, -1, 1.15, INK); put(c, 'M-2.800 1.900Q0 4.600 2.800 1.900', null, INK, 1.4); c.restore();
}
// The heat core of a warm dome, a small cousin of the planet in the sky. u: 0 inside its holder, 1 up and alight. It comes up dark and lights then, and goes the same way back. glow: brighter for a moment. bare: for the small pictures, larger
function core(c, x, T, u, t, i, glow, bare) {
  const up = sm(0, .62, u), on = sm(.5, 1, u), k = mix(.5, 1, up) * (1 + .16 * glow) * (bare ? 1.6 : 1), y = mix(T + 6, T - (bare ? 13.5 : 14.5), up), r = 5.7, open = sm(.3, .8, u);
  if (on > .02) { halo(c, x, y, (bare ? 15 : 27) + 12 * glow, '255,206,112', (bare ? .3 : .78) * on); if (!bare) halo(c, x, T + 3, 21, '255,226,150', .5 * on); }
  c.save(); c.beginPath(); c.rect(x - 44, y - 44, 88, T - 1 - y + 44); c.clip();
  if (up > .05) { put(c, `M${x} ${T + 2}V${y + 4 * k}`, null, INK, bare ? 6 : 4.8); put(c, `M${x} ${T + 2}V${y + 4 * k}`, null, '#b4bde0', bare ? 2.6 : 2); put(c, `M${x - 6 * k} ${y + 3.4 * k}Q${x} ${y + 11 * k} ${x + 6 * k} ${y + 3.4 * k}`, null, INK, 5 * k); put(c, `M${x - 6 * k} ${y + 3.4 * k}Q${x} ${y + 11 * k} ${x + 6 * k} ${y + 3.4 * k}`, null, '#b4bde0', 2 * k); }   // the post it comes up on, with a cup that carries it
  c.translate(x, y); c.scale(k, k); c.rotate(-.3 + (bare ? 0 : .05 * Math.sin(t * (.9 + .11 * i) + i)));
  const ring = (a, b) => { if (open < .05) return; c.beginPath(); c.ellipse(0, 0, 11.6 * open, 3.5 * open, 0, a, b); c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2; c.strokeStyle = `rgb(${mix(126, 214, on)},${mix(140, 244, on)},${mix(186, 255, on)})`; c.stroke(); };
  ring(Math.PI, 6.2832); dot(c, 0, 0, r, ball(c, 0, 0, r, '#aab2d6', '#6f78ab', '#464d80'), INK, 1.9); if (on > .02) { c.globalAlpha = on; dot(c, 0, 0, r - .4, ball(c, 0, 0, r, '#fffbe0', '#ffd257', '#ff9a3c')); c.globalAlpha = 1; } ring(0, Math.PI); c.restore();
}
function dome(c, x, R, w, t, i, chill, bare, im, { gem = 1, core: u = 0, glow = 0 } = {}) {   // w: 0 frozen to 1 warm. chill: frost that grows from the gem. gem, core: how much of each is to be seen
  const T = BASE - R * 1.5, on = sm(.05, .9, w), col = (a, b) => `rgb(${a.map((v, k) => Math.round(mix(v, b[k], on))).join()})`; if (w > .05 && !bare) halo(c, x, BASE - R * .5, R * 1.9, '255,190,100', .5 * w);
  const d = new Path2D(`M${x - R} ${BASE}V${BASE - R * .5}C${x - R} ${BASE - R * 1.1} ${x - R * .56} ${T} ${x} ${T}S${x + R} ${BASE - R * 1.1} ${x + R} ${BASE - R * .5}V${BASE}Z`); put(c, d, shade(c, x - R * .8, T, x + R * .8, BASE, col([226, 236, 255], [255, 250, 238]), col([158, 178, 220], [236, 214, 196]), col([92, 108, 166], [168, 122, 122])), INK, 2.6);
  c.save(); c.clip(d); put(c, `M${x - R * .5} ${BASE}C${x - R * .56} ${BASE - R * .6} ${x - R * .3} ${T + 4} ${x} ${T}M${x + R * .5} ${BASE}C${x + R * .56} ${BASE - R * .6} ${x + R * .3} ${T + 4} ${x} ${T}`, null, 'rgba(27,24,56,.2)', 1.6); put(c, `M${x - R * .8} ${BASE - R * .45}Q${x - R * .74} ${BASE - R * 1.05} ${x - R * .34} ${T + R * .15}`, null, 'rgba(255,255,255,.85)', 2.6);
  // small windows left and right, and the round one in the middle where somebody can stand
  const glass = col([44, 54, 108], [255, 214, 120]); for (const q of [-1, 1]) { rr(c, x + q * R * .77 - 3.4, BASE - R * .46, 6.8, 8.4, 3); c.fillStyle = glass; c.fill(); c.lineWidth = 1.7; c.strokeStyle = INK; c.stroke(); } c.restore();
  const W = R * .49, wy = BASE - R * .66; dot(c, x, wy, W + 2.2, shade(c, x - W, wy - W, x + W, wy + W, ...METAL), INK, 1.9); c.save(); c.beginPath(); c.arc(x, wy, W, 0, 7); c.clip(); c.fillStyle = shade(c, x, wy - W, x, wy + W, col([58, 70, 130], [255, 236, 170]), col([30, 36, 80], [255, 176, 84])); c.fillRect(x - W, wy - W, W * 2, W * 2);
  if (w > .84) friend(c, x, wy + W * .1, W / 13.5, i, t, spring(cl((w - .84) / .15), 1)); if (w < .5) { c.globalAlpha = 1 - w * 2; for (let k = 0; k < 6; k++) { c.save(); c.translate(x, wy); c.rotate(k * 1.047); put(c, `M0 0V${-W * .72}M-2.600 ${-W * .6}L0 ${-W * .38}L2.600 ${-W * .6}`, null, '#cfeaff', 1.6); c.restore(); } c.globalAlpha = 1; } c.restore(); dot(c, x, wy, W, null, INK, 1.7);
  // the holder of the core sits on the roof from the start, under snow and gem
  if (u > .001) core(c, x, T, u, t, i, glow, bare); rr(c, x - 6, T - 2.4, 12, 4.8, 2.2); c.fillStyle = shade(c, x - 6, 0, x + 6, 0, ...METAL); c.fill(); c.lineWidth = 1.9; c.strokeStyle = INK; c.stroke();
  // snow on the roof melts from the edges upwards
  const m = 1 - w; if (m > .06) { const a = Math.min(1, .35 + m * .65), hx = R * .86 * a, hy = T + R * .7 * a * a, q = new Path2D(`M${x - hx} ${hy}C${x - hx * .92} ${hy - R * .4 * a} ${x - hx * .5} ${T - 3 * m - 1} ${x} ${T - 3 * m - 1}S${x + hx * .92} ${hy - R * .4 * a} ${x + hx} ${hy}Q${x + hx * .84} ${hy + 6 * m} ${x + hx * .66} ${hy - 3}T${x + hx * .22} ${hy - R * .16}T${x - hx * .24} ${hy - R * .15}T${x - hx * .64} ${hy - 2}T${x - hx} ${hy}Z`); c.globalAlpha = cl(m * 5); put(c, q, shade(c, 0, T, 0, hy + 4, '#ffffff', '#e2f2ff', '#a9cdf0'), INK, 1.9); c.globalAlpha = 1; }
  // the frost: it starts at the gem and creeps down over the dome
  if (chill > .02) { const g = sm(0, .55, 1 - chill), a = sm(0, .35, chill); c.save(); c.clip(d); c.globalAlpha = a; for (let k = 0; k < 9; k++) { const u = (k - 4) / 4 * 1.25, len = R * 1.6 * g * (.75 + .3 * rnd(k + i * 9)), ex = x + Math.sin(u) * len, ey = T + 2 + Math.cos(u) * len; put(c, `M${x} ${T}L${ex} ${ey}`, null, 'rgba(120,180,230,.8)', 5.6 - Math.abs(u)); put(c, `M${x} ${T}L${ex} ${ey}`, null, '#ffffff', 3.4 - Math.abs(u)); for (const v of [.5, .8]) { const a = mix(x, ex, v), b = mix(T, ey, v), z = R * .16 * g; put(c, `M${a} ${b}L${a + Math.sin(u + .8) * z} ${b + Math.cos(u + .8) * z}M${a} ${b}L${a + Math.sin(u - .8) * z} ${b + Math.cos(u - .8) * z}`, null, '#ffffff', 1.9); } } c.fillStyle = `rgba(214,240,255,${.5 * g})`; c.fillRect(x - R, T, R * 2, R * 1.6); c.restore(); c.globalAlpha = 1; }
  // the gem on its top is the very piece that should be left alone
  if (im && gem > .02) { const y = T - 4 - 2.5 * m + 5 * (1 - gem); if (chill > .02) halo(c, x, y, 30, '190,255,236', .9 * chill); image(c, im, x, y, 10.5 * mix(.35, 1, gem) * (1 + .18 * Math.sin(sm(0, .5, 1 - chill) * Math.PI) * (chill > .02)), cl(gem * 1.6)); } rr(c, x - R - 3.5, BASE - 3, R * 2 + 7, 7, 2.5); c.fillStyle = shade(c, x - R, 0, x + R, 0, ...METAL); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
}
// a gem goes to work: its frost begins to grow
const bite = (s, i) => { s.chill[i] = 1; burst(s, px(i), BASE - SIZE[i] * 1.5, 7, 46, '#c8fff0', 0); };
const lit = c => { c.save(); c.translate(50, 93); c.scale(1.18, 1.18); c.translate(-50, -BASE); dome(c, 50, 34, 1, .4, 0, 0, 1, null, { core: 1 }); c.restore(); };   // a warm dome, as the pictures of the goal show it
// is dome i warm right through, and has the picture come that far
const full = (s, i) => s.at / s.n * N > i + 1 - 1e-6 && s.heat > i + .97;
Scenes.add('warm', {
  box: [398, 168, 0],
  start: o => ({ n: o.n, at: 0, pics: o.pics, heat: 0, cold: 0, chill: [0, 0, 0, 0, 0], drops: [], done: false, call: 0, gem: [1, 1, 1, 1, 1], core: [0, 0, 0, 0, 0], due: [0, 0, 0, 0, 0], fest: 0, won: false }),
  set(s, d) { s.at = d.at; s.heat = d.at / s.n * N; s.core = s.core.map((_, i) => +full(s, i)); s.gem = s.core.map(v => 1 - v); s.due = s.due.map(() => 0); s.fest = 0; s.chill = s.chill.map(() => 0); s.done = d.at >= s.n; s.drops = []; s.cold = 0; },
  spot: (s, i, ev) => { const k = Math.max(0, Math.min(N - 1, Math.floor(ev?.bad ? s.heat - .01 : s.at / s.n * N))); return [px(k), BASE - SIZE[k] * (ev?.bad ? 1.5 : .66)]; },
  act: { go(s, e) { const was = s.at; s.at = e.at; s.done = e.at >= s.n; if (e.bad) { s.cold = 1; const a = Math.floor(e.at / s.n * N), b = Math.min(N - 1, Math.floor(Math.max(0, was - .1) / s.n * N)); for (let i = Math.min(a, b); i <= b; i++) { if (s.core[i] > 0 || s.gem[i] < 1) s.due[i] = 1; else bite(s, i); } } else { const i = Math.min(N - 1, Math.floor(was / s.n * N)); burst(s, px(i), BASE - SIZE[i] * .5, 9, 56, '#ffc56e', 0); } return 420; }, call(s) { s.call = 1; return 600; } },
  won(s) { s.won = true; },   // it is celebrated when the last core is alight
  goal: c => lit(c),
  icon(c, done) { if (done === 'foe') { gem(c, 50, 83, 3.9, 0); return; } if (done) { lit(c); return; } c.save(); c.translate(50, 86); c.scale(1.26, 1.44); c.translate(-50, -BASE); dome(c, 50, 34, 0, .4, 0, 0, 1); c.restore(); },
  step(s, dt) {
    s.t += dt; float(s, dt, 190); const was = s.heat; const late = s.due.some(v => v); if (s.cold < .6 && !late) s.heat = near(s.heat, s.at / s.n * N, dt, s.cold ? 4 : 2.6); if (!late) s.cold = Math.max(0, s.cold - dt / 1.2); s.chill = s.chill.map(v => Math.max(0, v - dt / 1.7)); s.call = Math.max(0, s.call - dt / .7);
    // one after the other on every roof: the gem melts, then the core comes up. The other way round the core goes out and sinks first, and the gem is back together with the frost
    let turn = false; for (let i = 0; i < N; i++) {
      const warm = full(s, i) && !s.due[i] && !s.chill[i], g = s.gem[i], u = s.core[i];
      if (warm && g > 0) { if (g === 1) burst(s, px(i), BASE - SIZE[i] * 1.5 - 5, 7, 34, '#c8fff0', 0); s.gem[i] = Math.max(0, g - dt / .38); }
      else if (warm && u < 1) { s.core[i] = Math.min(1, u + dt / .95); if (s.core[i] === 1) burst(s, px(i), BASE - SIZE[i] * 1.5 - 15, 5, 30, '#ffe27a', 0); }
      else if (!warm && u > 0) s.core[i] = Math.max(0, u - dt / .5);
      else if (!warm && g < 1) { if (s.due[i]) { s.due[i] = 0; bite(s, i); } s.gem[i] = Math.min(1, g + dt / .3); }
      else s.due[i] = 0;
      turn ||= s.gem[i] !== g || s.core[i] !== u;
    }
    // all five alight: a warm glow runs through them from left to right, and a second time
    if (s.won && !s.fest && s.core.every(v => v === 1)) { s.won = false; s.fest = 1e-6; } if (s.fest) { const f = s.fest; s.fest += dt; for (let i = 0; i < N; i++) if (f < .2 + i * .16 && s.fest >= .2 + i * .16) burst(s, px(i), BASE - SIZE[i] * 1.5 - 15, 9, 70, i % 2 ? '#ffe27a' : '#ffb35a', 0); if (s.fest > 2.4) s.fest = 0; }
    return turn || s.won || s.fest > 0 || Math.abs(was - s.heat) > .002 || s.drops.length || s.cold || s.call || s.chill.some(v => v);
  },
  draw(s, c, { l, r, top }) {
    const t = s.t; ringed(c, 322, 36, .78, .8); put(c, `M${l - 6} 128L${l + 30} 92L${l + 62} 112L${l + 110} 84L${l + 168} 114L${l + 226} 90L${l + 280} 110L${r - 52} 78L${r + 8} 112V170H${l - 6}Z`, 'rgba(150,196,236,.34)'); ground(c, l, r, BASE + 3, ICE, INK, 1.6);
    for (let i = 0; i < 9; i++) { c.globalAlpha = .5; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(l + 20 + rnd(i) * (r - l - 40), BASE + 13 + rnd(i + 5) * 10, 12 + rnd(i + 9) * 13, 1.8, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
    // tubes from dome to dome, with a window that lights up when both ends are warm
    for (let i = 0; i < N - 1; i++) { const a = px(i) + SIZE[i] - 3, b = px(i + 1) - SIZE[i + 1] + 3, w = cl(s.heat - i - 1), m = (a + b) / 2; rr(c, a, BASE - 17, b - a, 14, 4); c.fillStyle = shade(c, 0, BASE - 17, 0, BASE - 3, ...METAL); c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); for (const x of [a + 4, b - 4]) put(c, `M${x} ${BASE - 17}V${BASE - 3}`, null, INK, 1.5); if (b - a > 12) { rr(c, m - 3.5, BASE - 13.5, 7, 6, 2.5); c.fillStyle = `rgb(${mix(48, 255, w)},${mix(58, 214, w)},${mix(110, 120, w)})`; c.fill(); c.lineWidth = 1.4; c.stroke(); } }
    // the mast of the station stands beside it and blinks
    put(c, `M${px(4) + 38} ${BASE + 3}V${BASE - 46}`, null, INK, 4.2); put(c, `M${px(4) + 38} ${BASE + 2}V${BASE - 45}`, null, '#b4bde0', 1.8); dot(c, px(4) + 38, BASE - 49, 3, t % 1.7 < .3 ? '#ff8f74' : '#8a3a44', INK, 1.5);
    for (let i = 0; i < N; i++) { const k = s.call && i === Math.min(N - 1, Math.floor(s.heat)) ? Math.sin(s.call * 28) * 1.5 * s.call : 0; dome(c, px(i) + k, SIZE[i], cl(s.heat - i), t, i, s.chill[i], 0, s.pics[2], { gem: s.gem[i], core: s.core[i], glow: s.fest ? Math.max(0, Math.sin(Math.PI * cl((s.fest - i * .16) / .6))) + .8 * Math.max(0, Math.sin(Math.PI * cl((s.fest - 1.05 - i * .16) / .6))) : 0 }); }
    // frost in the air while a gem works
    const w = Math.max(.3 * (1 - s.heat / N), s.cold); for (let i = 0; i < 26; i++) { const x = l + ((rnd(i) * (r - l) - t * (16 + rnd(i + 3) * 16 + 60 * s.cold)) % (r - l) + (r - l)) % (r - l), y = top + 8 + ((rnd(i + 40) * 136 + t * (7 + rnd(i + 8) * 9)) % 136); c.globalAlpha = w * (.4 + .5 * rnd(i + 11)); dot(c, x, y, 1 + rnd(i + 6) * 1.3, '#fff'); } c.globalAlpha = 1; drops(s);
  },
});
}

// a star close by: its edge is never still
const sun = (c, x, y, r, t, near) => { if (!near) halo(c, x, y, r * 2, '255,190,90', .5); halo(c, x, y, r * 1.45, '255,226,140', .6); for (const [far, col, v] of [[.17, 'rgba(255,150,60,.5)', 1], [.09, 'rgba(255,206,96,.75)', -1.3]]) { const f = new Path2D(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.2832, q = r * (1 + far * (.62 + .24 * Math.sin(a * 6 + t * v) + .2 * Math.sin(a * 9 - t * v * 1.4))); f.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } put(c, f, col); } const e = new Path2D(); e.arc(x, y, r, 0, 7); put(c, e, ball(c, x, y, r, '#fffbe0', '#ffd257', '#f58a2c'), '#8a3418', 2.6); c.save(); c.clip(e); for (let i = 0; i < 7; i++) { const a = rnd(i) * 6.28 + t * .05, q = r * (.25 + .6 * rnd(i + 5)); c.globalAlpha = .28; dot(c, x + Math.cos(a) * q, y + Math.sin(a) * q, r * (.1 + .12 * rnd(i + 9)), i % 2 ? '#fff6c8' : '#e8642a'); } c.globalAlpha = 1; c.restore(); };

// ---------- Sun Sail: every line fills the sail and carries the boat on. Every second move the sun draws a deep breath and pulls it back ----------
{
const SX = 40, SY = 86, R = 37, tx = v => 131 + v * 158, GX = 352, MX = SX + 24, MY = SY + 15;
// The sun: a cousin of Captain Flare without a hat. suck: its cheeks are hollow; tired: 0 to 1, how much it has given up
function face(c, t, suck, tired) {
  const asleep = tired > .97;
  const x = SX, y = SY, look = 1.6, shut = tired > .97 ? 1 : cl(.18 + tired * .62 + ((t * .31) % 1 > .97 ? 1 : 0)) * (1 - suck);
  if (suck > .02) { c.globalAlpha = .5 * suck; for (const [a, b, q] of [[-15, 12, .5], [28, 4, -.35]]) { c.beginPath(); c.ellipse(x + a, y + b, 4.8, 10.5, q, 0, 7); c.fillStyle = '#c4481e'; c.fill(); } c.globalAlpha = 1; } else for (const a of [-15, 31]) { c.globalAlpha = .45; dot(c, x + a, y + 10, 5.2, '#ff7a4c'); c.globalAlpha = 1; }
  for (const [a, r] of [[-3, 8.6], [19, 7.8]]) { const ex = x + a, ey = y - 6; dot(c, ex, ey, r, '#fff', '#8a3418', 2.1); dot(c, ex + look + suck, ey + mix(1, 2.4, suck), r * .5, '#3a140c'); dot(c, ex + look - 1.4 + suck, ey - 1, r * .18, '#fff'); if (asleep) { dot(c, ex, ey, r + 1, '#ffc04c'); put(c, `M${ex - r} ${ey}Q${ex} ${ey + r * .9} ${ex + r} ${ey}`, null, '#8a3418', 3); } else if (shut > .02) { c.save(); c.beginPath(); c.arc(ex, ey, r, 0, 7); c.clip(); c.fillStyle = '#ffb347'; c.fillRect(ex - r, ey - r, r * 2, r * 2 * shut); put(c, `M${ex - r} ${ey - r + r * 2 * shut}H${ex + r}`, null, '#8a3418', 2); c.restore(); dot(c, ex, ey, r, null, '#8a3418', 2.1); } }
  const b = mix(3.4, -3.6, tired); put(c, `M${x - 12} ${y - 19 - b * .2}Q${x - 5} ${y - 21} ${x + 4} ${y - 17 + b}M${x + 13} ${y - 16 + b}Q${x + 20} ${y - 20} ${x + 27} ${y - 18 - b * .2}`, null, '#8a3418', 3.4);
  if (suck > .1) { dot(c, MX - 8, MY + 1, 3.4 + 2.4 * suck, '#5e140a', '#8a3418', 2.2); put(c, `M${MX - 17} ${MY - 3}Q${MX - 14.5} ${MY + 1} ${MX - 17} ${MY + 5}M${MX + 1} ${MY - 3}Q${MX - 1.5} ${MY + 1} ${MX + 1} ${MY + 5}`, null, '#8a3418', 1.9); }
  else if (tired > .55) { c.beginPath(); c.ellipse(MX - 9, MY + 2, 5.6, mix(3, 5.4, .5 + .5 * Math.sin(t * 1.3)), 0, 0, 7); c.fillStyle = '#5e140a'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#8a3418'; c.stroke(); } else put(c, `M${MX - 18} ${MY - 1}Q${MX - 8} ${MY + 6} ${MX + 1} ${MY - 4}`, null, '#8a3418', 2.8);
  if (tired > .97) for (let i = 0; i < 3; i++) { const u = (t * .33 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(u * Math.PI); c.translate(x + 30 + u * 20, y - 34 - u * 24); c.scale(.6 + u * .7, .6 + u * .7); put(c, 'M-5 -5H5L-5 5H5', null, INK, 5.4); put(c, 'M-5 -5H5L-5 5H5', null, '#fff6d8', 2.4); c.restore(); }
}
function boat(c, x, y, t, full, k = 1, im, flip = 1, pulse = 0) {   // full: 1 a round sail, 0 a slack one, -1 drawn back
  c.save(); c.translate(x, y); c.scale(k, k); c.rotate(.04 * Math.sin(t * 1.1) - (full < 0 ? full * .1 : 0)); const b = 21 * full + 1.4 * Math.sin(t * 2.1);
  put(c, 'M-1 24V-53', null, INK, 6); put(c, 'M-1 24V-52', null, '#c98a52', 2.8); const f = Math.sin(t * 5) * 1.6, w = 20 * cl(full * 4, -1, 1); put(c, `M0 -53Q${w * .5} ${-55 + f} ${w} ${-50 + f}Q${w * .5} ${-47 - f} 0 -44Z`, '#ff8f74', INK, 1.7);   // the flag blows where the sail does
  put(c, 'M-24 10L-30 24M27 10L31 24', null, INK, 1.8);
  const d = new Path2D(`M-21 -43Q3 -48 24 -43Q${27 + b} -17 28 11Q3 6 -25 11Q${-24 + b} -17 -21 -43Z`); put(c, d, shade(c, -22, -40, 34, 14, '#fffdf2', '#ffe9b4', '#f0b060')); c.save(); c.clip(d); for (const q of [-19, 0, 19]) put(c, `M${q - 1} -48Q${q + b * .9} -17 ${q * 1.15} 14`, null, 'rgba(214,110,50,.2)', 2); put(c, `M-17 -39Q${-19 + b * .85} -17 -20 6`, null, 'rgba(255,255,255,.9)', 2.6); c.restore(); put(c, d, null, INK, 2.5);
  for (const [a, w, q] of [[-43, 24, 0], [11, 28, 1]]) { put(c, `M${-w} ${a}H${w + 3}`, null, INK, 5.6); put(c, `M${-w} ${a}H${w + 3}`, null, '#d99a5e', 2.6); }
  // the piece on the sail
  if (im) { c.save(); c.translate(2 + b * .62, -16.5); c.scale((1 + .2 * pulse) * Math.max(.05, flip), 1 + .2 * pulse); if (pulse) halo(c, 0, 0, 30, '255,214,90', .8 * pulse); dot(c, 0, 0, 16.6, 'rgba(94,44,96,.9)', GOLD, 2.4); image(c, im, 0, 0, 14); c.restore(); }
  put(c, 'M37 22H-36Q-41 22 -39 27Q-29 45 0 45Q27 45 37 22Z', shade(c, 0, 22, 0, 45, '#ffffff', '#cfd6f2', '#7078ac'), INK, 2.5); put(c, 'M34 28.500H-37', null, '#e8543e', 4); put(c, 'M-27 25H-6', null, 'rgba(255,255,255,.95)', 2); for (const q of [-14, 1, 16]) dot(c, q, 36, 3.3, '#ffe27a', INK, 1.6); put(c, 'M33 22L45 12L37 23', '#e8543e', INK, 2); c.restore();
}
const gate = (c, x, y, on, t, front) => { const n = 12; if (!front && on > .02) halo(c, x, y, 58, '140,255,226', .5 * on); const a0 = front ? -Math.PI / 2 : Math.PI / 2; for (const [w, col] of [[14, INK], [9.5, '#8d95c6'], [3, 'rgba(255,255,255,.6)']]) { c.beginPath(); c.ellipse(x - (w === 3 ? 2 : 0), y, 16, 41, 0, a0, a0 + Math.PI); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } for (let i = 0; i < n; i++) { const a = (i + .5) / n * 6.2832; if ((Math.cos(a) > 0) !== front) continue; dot(c, x + Math.cos(a) * 16, y + Math.sin(a) * 41, 3.1, on > .3 || (t * 1.5 + i * .5) % 6 < 1 ? '#8fffe0' : '#3f5a7c', INK, 1.3); } };
Scenes.add('sail', {
  box: [398, 168, 0],
  start: o => ({ n: o.n, pics: o.pics, seq: [], turn: 0, was: 0, flip: 1, hot: 0, at: 0, x: 0, pull: 0, gust: 0, full: .2, drops: [], done: false, go: 0, open: 0, tired: 0, call: 0 }),
  set(s, d) { s.seq = [...d.seq]; s.turn = s.was = d.turn; s.flip = 1; s.hot = 0; s.at = d.at; s.x = d.at / s.n; s.pull = s.gust = 0; s.full = .2; s.drops = []; s.done = d.at >= s.n; s.go = s.open = +s.done; s.tired = s.done ? 1 : sm(.5, 1, s.x) * .6; },
  spot: s => [tx(s.x) + 4, SY - 15],
  act: {
    gust(s, e) { s.at = e.at; s.done = e.at >= s.n; s.gust = 1; s.hot = e.hot ? 1 : 0; const x = tx(s.x) + 4; for (let i = 0, n = e.hot ? 20 : 9; i < n; i++) s.drops.push({ x: x + (rnd(i + s.t) - .5) * 30, y: SY - 15 + (rnd(i * 3 + s.t) - .5) * 40, vx: -26 - 40 * rnd(i + 8), vy: (rnd(i + 5) - .5) * 40, r: 1.2 + 1.7 * rnd(i + 2), c: i % 2 ? '#fff6d0' : GOLD, l: .9 }); return 420; },
    pull(s, e) { s.at = e.at; s.pull = 1; s.was = s.turn; s.turn = e.turn; s.flip = 0; return 700; }, call(s) { s.call = 1; return 600; },
  },
  won(s) { s.done = true; }, fin: s => s.go >= 1,
  goal(c) { const o = (w, col) => { c.beginPath(); c.ellipse(24, 50, 15, 41, 0, 0, 7); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }; o(17, INK); o(8.5, '#a9b2e0'); for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * 6.2832; dot(c, 24 + Math.cos(a) * 15, 50 + Math.sin(a) * 41, 4.6, '#8fffe0'); }
    put(c, 'M66 14V74', null, INK, 6); put(c, 'M46 20Q58 14 68 17Q100 24 97 62Q74 70 48 62Q58 40 46 20Z', shade(c, 46, 0, 98, 0, '#fff8e0', '#ffdf96', '#eeb45c'), INK, 5); put(c, 'M34 71H100Q98 92 82 92H54Q38 90 34 71Z', shade(c, 0, 71, 0, 92, '#ffffff', '#b7c0ea'), INK, 5); put(c, 'M40 79H95', null, '#e8543e', 5); },
  icon(c, done) { if (done === 'foe') { c.save(); c.translate(50, 50); c.scale(.96, .96); c.translate(-SX, -SY); sun(c, SX, SY, 36, .4, true); face(c, .4, 0, 0); c.restore(); return; } c.save(); c.translate(50, 54); c.scale(.94, .94); boat(c, 0, 0, .3, done ? .8 : .1); c.restore(); if (done) for (const [x, y] of [[88, 20], [13, 32]]) put(c, star5(x, y, 9), GOLD, INK, 2.2); },
  step(s, dt) {
    s.t += dt; float(s, dt, 190); if (s.go >= 1) s.far = (s.far || 0) + dt; const was = s.x, to = s.at / s.n; if (!(s.gust > .82 || s.pull > .74)) s.x = near(s.x, to, dt, s.pull ? 3.4 : 2.8); s.open = near(s.open, +(s.done && s.x > .955), dt, 7); s.gust = Math.max(0, s.gust - dt / 1.2); s.pull = Math.max(0, s.pull - dt / 1.35); s.full = near(s.full, s.pull > .2 ? -.85 : s.done || s.gust > .12 ? 1 : .2, dt, s.pull ? 7 : 5); s.call = Math.max(0, s.call - dt / .7); s.hot = Math.max(0, s.hot - dt / 1.1); if (s.flip < 1 && s.pull < .3) s.flip = Math.min(1, s.flip + dt / .5); s.tired = near(s.tired, s.done ? 1 : sm(.5, 1, s.x) * .6, dt, 1.8);
    if (s.done && s.x > .985 && s.go < 1) { const g = s.go; s.go = Math.min(1, s.go + dt / 1.5); if (g < .8 && s.go >= .8) for (let i = 0; i < 16; i++) s.drops.push({ x: GX, y: SY, vx: Math.cos(i * .393) * 60, vy: Math.sin(i * .393) * 74, r: 1.8, c: i % 2 ? '#c8fff2' : '#ffe27a', l: .9 }); }
    return Math.abs(was - s.x) > .0004 || s.gust || s.pull || s.drops.length || s.call || s.hot || s.flip < 1 || s.done && s.go < 1;
  },
  draw(s, c, { l, r, sky }) {
    const t = s.t, f = s.go * s.go * (3 - 2 * s.go), x = tx(s.x) + f * (GX - tx(1)), y = SY + 3 * Math.sin(t * 1.2), gone = sm(.6, 1, s.go), k = mix(.98, .62, sm(0, .6, s.go)) * (1 - .9 * gone), p = 1 - s.pull, suck = s.pull ? sm(0, .16, p) * (1 - sm(.8, 1, p)) : 0;
    for (let i = 0; i < 26; i++) { c.globalAlpha = .3 + .5 * (.5 + .5 * Math.sin(t * (.7 + rnd(i + 9)) + i * 2)); dot(c, l + rnd(i) * (r - l), 4 + rnd(i + 30) * 156, .7 + rnd(i + 5) * .9, '#fff3d8'); } c.globalAlpha = 1;
    // once it is through, it comes by again far behind, over the sun and on among the stars
    if (s.go >= 1) { const u = (s.far || 0) % 11 / 11; boat(c, mix(l - 24, r + 30, u), 21 - 7 * Math.sin(u * 3) + 1.5 * Math.sin(t * 1.3), t, 1, .3); }
    c.save(); c.translate(SX, SY); const z = 1 + .05 * suck * Math.sin(p * 40) * .3 - .05 * suck; c.scale(z, 2 - z); c.translate(-SX, -SY); sun(c, SX, SY, R, t); face(c, t, suck, s.tired); c.restore();
    for (let q = 0; q < 14; q++) { const a = GX - 28 - q * 15; if (a < x + 52) break; c.globalAlpha = .5; dot(c, a, SY + 2 * Math.sin(t * 1.6 + q), 1.9, '#ffe9b8'); } c.globalAlpha = 1; gate(c, GX, SY, s.open, t, false);
    // bows of light run from the boat into its mouth, narrower and narrower
    const bows = front => { if (suck < .02) return; const far = x - MX + 30; for (let i = 0; i < 7; i++) { const u = (p * 2.6 + i / 7) % 1, d = mix(far, 6, u), a = mix(.3, .62, u) * Math.min(1, 34 / Math.max(20, d * .3)); if ((d > far - 34) !== front) continue; c.lineCap = 'round'; c.globalAlpha = suck * Math.sin(Math.min(1, u * 1.15) * Math.PI) * .95; for (const [w, col] of [[7, 'rgba(255,150,60,.45)'], [3, '#fff0b0']]) { c.beginPath(); c.arc(MX - 6, MY, d, -a - .12, a - .12); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } } c.globalAlpha = 1; };
    bows(false); c.globalAlpha = 1 - sm(.9, 1, s.go); const u = s.flip, im = s.pics[s.seq[u < .5 ? s.was : s.turn]], tilt = suck ? Math.sin(t * 38) * .8 * suck : 0; boat(c, x + tilt + (s.call ? 2 * Math.sin(s.call * 25) * s.call : 0), y, t, s.full, k, im, u < .5 ? 1 - u * 2 : out((u - .5) * 2), Math.max(Math.sin(Math.min(1, s.hot * 1.5) * Math.PI), .6 * s.call * Math.abs(Math.sin(s.call * 9)))); c.globalAlpha = 1; if (gone && gone < 1) halo(c, GX, SY, 46, '200,255,242', .8 * Math.sin(gone * Math.PI)); bows(true); gate(c, GX, SY, s.open, t, true); drops(s);
  },
});
}

// ---------- Two Tanks: the left of the board fills the left tank, the right the right one. A tank that is too far ahead spills over ----------
{
const CX = 199, PAD = 133, TW = 50, TH = 92, tk = sd => sd * 66, level = v => -9 - v * (TH - 19);
function tank(c, sd, v, t, sway, shut, back = 0) {   // shut: its valve is closed. back: how far its pipe has swung away from the rocket
    // v: how full, 0 to 1; the foot of the pad is y = 0
  const x = tk(sd), a = x - TW / 2; c.save(); rr(c, a, -TH - 4, TW, TH, 13); c.fillStyle = shade(c, a, 0, a + TW, 0, '#4d3a68', '#2e2450', '#1c1638'); c.fill(); c.save(); c.clip();
  if (v > .004) { const y = level(v), q = new Path2D(); q.moveTo(a - 2, 4); for (let i = 0; i <= 10; i++) { const u = i / 10; q.lineTo(a + u * TW, y + (1.5 * Math.sin(u * 7 + t * 3 + sd) + (u - .5) * sway * 26)); } q.lineTo(a + TW + 2, 4); q.closePath(); put(c, q, shade(c, 0, y, 0, 0, '#ffe27a', '#ff9f3c', '#e0503c')); const e = new Path2D(); for (let i = 0; i <= 10; i++) { const u = i / 10; e.lineTo(a + u * TW, y + (1.5 * Math.sin(u * 7 + t * 3 + sd) + (u - .5) * sway * 26)); } put(c, e, null, '#fff8d8', 2.4); for (let i = 0; i < 5; i++) { const p = (t * (.22 + .1 * rnd(i)) + rnd(i + 4)) % 1, by = mix(-8, y + 6, p); if (by > y + 3) { c.globalAlpha = .55; dot(c, a + 9 + rnd(i + 8) * (TW - 18) + 2 * Math.sin(t * 3 + i), by, 1.4 + rnd(i) * 1.6, '#fff3c4'); } } c.globalAlpha = 1; }
  c.restore(); c.lineWidth = 1.5; for (let i = 1; i < 12; i++) { const y = level(i / 12); c.strokeStyle = i % 3 ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(a + (sd < 0 ? 4 : TW - 4), y); c.lineTo(a + (sd < 0 ? (i % 3 ? 9 : 14) : TW - (i % 3 ? 9 : 14)), y); c.stroke(); }
  put(c, 'M' + (a + 8) + ' ' + (-TH + 9) + 'V-18', null, 'rgba(255,255,255,.4)', 3.4); rr(c, a, -TH - 4, TW, TH, 13); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); const ring = y => { rr(c, a - 3, y, TW + 6, 7, 3); c.fillStyle = shade(c, a, 0, a + TW, 0, ...METAL); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }; ring(-13); ring(-TH + 6);
  rr(c, x - 9, -TH - 14, 18, 11, 3); c.fillStyle = shade(c, x - 9, 0, x + 9, 0, ...METAL); c.fill(); c.lineWidth = 2.1; c.strokeStyle = INK; c.stroke(); if (shut > .02) { c.save(); c.translate(x, -TH - 14); c.scale(mix(.2, 1, shut), 1); rr(c, -14, -6, 28, 7.5, 3); c.fillStyle = shade(c, 0, -6, 0, 1, '#ff9a86', '#e0382e'); c.fill(); c.lineWidth = 2.2; c.stroke(); c.restore(); } dot(c, x + sd * 17, -TH - 8, 3.9, shut > .5 ? '#ff5a4a' : '#7df0b0', INK, 1.6); c.translate(x - sd * 25, -24); c.rotate(sd * 1.22 * back); c.scale(-sd, 1); put(c, 'M0 0H20', null, INK, 9); put(c, 'M0 0H20', null, v > .02 && !back ? '#ffb34d' : '#5a628f', 4.6); dot(c, 0, 0, 5.4, '#b4bde0', INK, 2); rr(c, 17, -7, 6.5, 14, 2.4); c.fillStyle = shade(c, 0, -7, 0, 7, ...METAL); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); if (back > .3) { rr(c, 23, -4.5, 3.6, 9, 1.8); c.fillStyle = '#e8543e'; c.fill(); c.lineWidth = 1.8; c.stroke(); } c.restore();   // it ends in a flange that lies on the rocket, and a cap shuts it afterwards
}
function rocket(c, t, happy) {
  for (const d of [-1, 1]) put(c, 'M' + d * 13 + ' -34Q' + d * 31 + ' -22 ' + d * 30 + ' -1L' + d * 13 + ' -9Z', shade(c, -28, -30, 28, 0, '#ff9f84', '#e8543e', '#9c2f3a'), INK, 2.4);
  put(c, 'M-9 -9L-13 -1H13L9 -9Z', '#5a628f', INK, 2.2); put(c, 'M0 -114C21 -94 25 -48 16 -8H-16C-25 -48 -21 -94 0 -114Z', shade(c, -20, 0, 20, 0, '#ffffff', '#d2daf5', '#7c86bd'), INK, 2.7); put(c, 'M0 -114C11 -103.500 17 -91 19 -78H-19C-17 -91 -11 -103.500 0 -114Z', shade(c, -18, 0, 18, 0, '#ff9f84', '#e8543e', '#9c2f3a'), INK, 2.5);
  dot(c, 0, -58, 10.5, '#ffd98a', INK, 2.3); dot(c, 0, -58, 7.2, ball(c, 0, -58, 7.5, '#e6fbff', '#74c6f2', '#2a6ca8'), INK, 1.8); dot(c, -2.4, -60.6, 1.9, '#fff'); put(c, 'M-18.500 -30H18.500', null, '#e8543e', 4.4); put(c, 'M-12 -72Q-16 -48 -11 -16', null, 'rgba(255,255,255,.85)', 3);
}
// the way up after the win: it goes on until the rocket and its flame have left the screen at the top (sky)
const flight = (s, sky) => [s.lift && s.lift < .5 ? Math.sin(s.t * 70) * 1.1 : 0, -(PAD - sky + 60) * sm(.18, 1.35, s.lift) ** 1.7 / sm(.18, 1.35, 1) ** 1.7];
const fire = (c, s) => { const h = (24 + 14 * sm(.3, .6, s.lift)) * (1 + .22 * Math.sin(s.t * 40)) * sm(.02, .16, s.lift); put(c, `M-11 -2Q-15 ${h * .6} 0 ${h}Q15 ${h * .6} 11 -2Z`, '#ffa53c'); put(c, `M-6 -2Q-8 ${h * .35} 0 ${h * .6}Q8 ${h * .35} 6 -2Z`, '#fff6d0'); };
// what stands in the middle: a gauge. Past the red mark the fuller tank shuts
function gauge(c, x, y, v, t) {   // v: -1 all on the left to 1
  c.save(); c.translate(x, y); put(c, 'M-29 7V0A29 29 0 0 1 29 0V7Q29 10 26 10H-26Q-29 10 -29 7Z', shade(c, -29, -29, 29, 10, ...METAL), INK, 2.5); put(c, 'M-24 3V0A24 24 0 0 1 24 0V3Z', '#fff8e6', INK, 1.7);
  for (const [a, b, col] of [[-2.94, -2.25, '#e8463c'], [-2.25, -.89, '#58cf98'], [-.89, -.2, '#e8463c']]) { c.beginPath(); c.arc(0, 0, 19.5, a, b); c.lineWidth = 6.5; c.strokeStyle = col; c.stroke(); } for (const a of [-2.25, -.89]) put(c, `M${Math.cos(a) * 15.5} ${Math.sin(a) * 15.5}L${Math.cos(a) * 23.5} ${Math.sin(a) * 23.5}`, null, INK, 1.8);
  c.rotate(cl(v, -1.2, 1.2) * .98 + .02 * Math.sin(t * 5)); put(c, 'M-3 2L0 -21L3 2Z', INK, INK, 1.4); c.restore(); dot(c, x, y + 1, 4.6, '#ffc64a', INK, 1.8);
}
Scenes.add('tanks', {
  box: [398, 168, 0],
  start: o => ({ n: o.n, tip: o.tip, l: 0, r: 0, L: 0, R: 0, sl: 0, sr: 0, ang: 0, va: 0, jets: [], spill: 0, lift: 0, off: false, drops: [], call: 0 }),
  set(s, d) { s.l = d.l; s.r = d.r; s.L = d.l; s.R = d.r; s.ang = (s.r - s.l) * .022; s.va = 0; s.sl = +(s.l - s.r >= s.tip && s.l < s.n); s.sr = +(s.r - s.l >= s.tip && s.r < s.n); s.jets = []; s.drops = []; s.off = s.l + s.r >= s.n * 2; s.lift = 0; },
  spot: (s, i, ev) => [CX + tk(ev?.side === 'l' ? -1 : 1), 24],
  act: { load(s, e) { const sd = e.side === 'l' ? -1 : 1; s.jets.push({ sd, ok: e.ok, t: 0 }); if (e.ok) s[e.side]++; return 420; }, call(s) { s.va += .4; return 600; } },
  won(s) { s.off = true; s.lift = .001; }, fin: s => s.lift >= 1, skip(s) { if (s.lift) s.lift = 1; },   // with reduced motion it has left
  goal(c) { c.translate(40, 72); c.rotate(.42); c.scale(.68, .68); put(c, 'M-13 -6Q-19 20 0 42Q19 20 13 -6Z', '#ffa53c', INK, 5); put(c, 'M-6.500 -4Q-9 12 0 25Q9 12 6.500 -4Z', '#fff6d0'); rocket(c, 0); },
  icon(c, done) {
    if (done === 'foe') { c.save(); c.translate(50, 98); c.scale(1, .86); c.rotate(-.16); c.translate(66 + 4, 0); c.restore(); c.save(); c.translate(50, 64); c.scale(1.62, 1.62); gauge(c, 0, 0, -1.05, 0); c.restore(); return; }
    c.save(); c.translate(50, 95); c.scale(.505, .78); tank(c, -1, done ? 1 : .22, .5, 0); tank(c, 1, done ? 1 : .22, .8, 0); c.restore(); c.save(); c.translate(50, 95); c.scale(.8, .8); rocket(c, 0); c.restore();
  },
  step(s, dt) {
    s.t += dt; float(s, dt, 190); for (const d of s.drops) if (d.g) d.vy += 170 * dt; const wait = sd => s.jets.filter(j => j.ok && j.sd === sd && j.t < .3).length, L = s.l - wait(-1), R = s.r - wait(1); s.L = near(s.L, L, dt, 7); s.R = near(s.R, R, dt, 7); s.sl = near(s.sl, +(L - R >= s.tip && L < s.n), dt, 9); s.sr = near(s.sr, +(R - L >= s.tip && R < s.n), dt, 9); for (let i = 0; i < 2; i++) { const h = dt / 2; s.va += ((R - L) * .022 - s.ang) * 60 * h - s.va * 5 * h; s.ang += s.va * h; }
    for (const j of s.jets) { const was = j.t; j.t += dt; if (was < .3 && j.t >= .3) s.va += j.sd * (j.ok ? .07 : .2); if (!j.ok && j.t > .3 && j.t < .95) for (let i = 0; i < 2; i++) s.drops.push({ x: CX + tk(j.sd) + (Math.random() - .5) * 22, y: 20, vx: (Math.random() - .5) * 110, vy: -30 - Math.random() * 50, r: 1.6 + Math.random() * 2.4, c: Math.random() < .5 ? '#ffe27a' : '#ff9f3c', l: 1.1, g: 1 }); } s.jets = s.jets.filter(j => j.t < 1);
    if (s.lift >= 1) { s.orbit = (s.orbit || 0) + dt; if (Math.random() < dt * 5) s.drops.push({ x: CX + (Math.random() - .5) * 30, y: PAD - 6, vx: (Math.random() - .5) * 14, vy: -14, r: 2 + Math.random() * 3, c: 'rgba(255,240,226,.4)', l: 1 }); }
    if (s.lift && s.lift < 1) { s.lift = Math.min(1, s.lift + dt / 2.1); for (let i = 0; i < 2; i++) { const a = (Math.random() - .5) * 2; s.drops.push({ x: CX + a * 14, y: PAD - 4, vx: a * 90, vy: -12 - Math.random() * 20, r: 3 + Math.random() * 5, c: Math.random() < .5 ? 'rgba(255,240,220,.75)' : 'rgba(255,196,150,.7)', l: .8 }); } }
    return s.jets.length || s.drops.length || Math.abs(s.va) > .02 || Math.abs(s.L - L) > .01 || Math.abs(s.R - R) > .01 || s.lift && s.lift < 1;
  },
  front(s, c, { sky }) { const [x, y] = flight(s, sky); if (s.lift && s.lift < 1) { c.save(); c.translate(CX, PAD); c.rotate(s.ang); c.translate(x, y); fire(c, s); rocket(c, s.t); c.restore(); } },
  draw(s, c, { l, r, sky }) {
    const t = s.t, u = s.lift, [shake, high] = flight(s, sky); sun(c, r - 34, 34, 21, t);
    // it is up: small and far away it flies round the planet
    if (u >= 1) { const v = (s.orbit || 0) % 9 / 9, a = [mix(l - 20, r + 20, v), 52 - 30 * Math.sin(v * Math.PI)], b = Math.atan2(-30 * Math.cos(v * Math.PI) * Math.PI, r - l + 40); c.save(); c.translate(...a); c.rotate(b + Math.PI / 2); c.scale(.2, .2); put(c, `M-9 0Q-12 60 0 ${110 + 12 * Math.sin(t * 30)}Q12 60 9 0Z`, 'rgba(255,196,110,.85)'); rocket(c, t); c.restore(); }
    put(c, 'M' + (l - 6) + ' 130Q' + (l + 50) + ' 98 ' + (l + 106) + ' 118T' + (l + 216) + ' 106T' + (r + 8) + ' 114V170H' + (l - 6) + 'Z', 'rgba(120,40,44,.42)'); ground(c, l, r, PAD + 6, ['#e08a58', '#a84f3c', '#6c2c3c'], INK, 1.4);
    // the pad stands on a spring in the middle and leans to the heavy side
    put(c, 'M' + (CX - 26) + ' ' + (PAD + 17) + 'L' + (CX - 13) + ' ' + (PAD + 3) + 'H' + (CX + 13) + 'L' + (CX + 26) + ' ' + (PAD + 17) + 'Z', shade(c, CX - 20, 0, CX + 20, 0, ...METAL), INK, 2.4); c.save(); c.translate(CX, PAD); c.rotate(s.ang); if (u) { if (u < 1) { c.save(); c.translate(shake, high); fire(c, s); rocket(c, t); c.restore(); } } else rocket(c, t);
    tank(c, -1, s.L / s.n * (1 - sm(.05, .5, u)), t, -s.ang * 2, s.sl, sm(.02, .17, u)); tank(c, 1, s.R / s.n * (1 - sm(.05, .5, u)), t, -s.ang * 2, s.sr, sm(.02, .17, u)); rr(c, -108, -4, 216, 9, 4); c.fillStyle = shade(c, 0, -4, 0, 5, ...METAL); c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); for (let i = -6; i <= 6; i++) dot(c, i * 16, .5, 1.5, '#4d568a');
    for (const j of s.jets) if (j.t < .4) { const p = cl(j.t / .3), y = mix(-128, -TH - 8, p * p); c.globalAlpha = 1 - sm(.3, .4, j.t); put(c, 'M' + tk(j.sd) + ' ' + (y - 11) + 'Q' + (tk(j.sd) + 8) + ' ' + y + ' ' + tk(j.sd) + ' ' + (y + 6) + 'Q' + (tk(j.sd) - 8) + ' ' + y + ' ' + tk(j.sd) + ' ' + (y - 11) + 'Z', shade(c, 0, y - 10, 0, y + 6, '#fff3b0', '#ff9f3c'), INK, 1.9); c.globalAlpha = 1; } c.restore(); gauge(c, CX, PAD + 12, (s.R - s.L) / s.tip, t); drops(s);
  },
});
}

const HOLE = (c, x, y, k, t) => { halo(c, x, y, 40 * k, '190,120,255', .45); c.save(); c.translate(x, y); c.rotate(-.35); c.scale(k, k); const arm = (u, v) => { for (const [q, w, col] of [[30, 7, 'rgba(255,150,120,.55)'], [25, 4, '#ffd08a'], [21, 2.2, '#fff4d2']]) { c.beginPath(); c.ellipse(0, 0, q, q * .28, 0, u, v); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }; arm(Math.PI, 6.2832); dot(c, 0, 0, 13, '#0b0820', '#ffb98a', 1.8); arm(0, Math.PI); c.rotate(t * .9); c.restore(); };
const star5 = (x, y, r, a = 0, q = .46) => { const p = new Path2D(); for (let i = 0; i < 10; i++) { const u = i * .62832 - 1.5708 + a, d = i % 2 ? r * q : r; p.lineTo(x + Math.cos(u) * d, y + Math.sin(u) * d); } p.closePath(); return p; };

// ---------- Star Picture: every four or more light one star. Lines join them, and at the end it is Nook who looks down from the sky ----------
{
// the shell from left to right, the claws, the chin, and the eyes last of all
const P = [[143, 97], [155, 50], [199, 24], [243, 50], [255, 97], [103, 104], [295, 104], [199, 137], [183, 101], [215, 101]], E = [[0, 1, 142, 70], [1, 2, 172, 26], [2, 3, 226, 26], [3, 4, 256, 70], [0, 5, 122, 112], [4, 6, 276, 112], [0, 7, 152, 134], [4, 7, 246, 134]];
const curve = ([a, b, cx, cy], u) => { const [x0, y0] = P[a], [x1, y1] = P[b]; return [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * cx + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * cy + u * u * y1]; }, line = (e, to = 1) => { const p = new Path2D(); for (let i = 0; i <= 16; i++) p.lineTo(...curve(e, to * i / 16)); return p; };
const shell = 'M143 97Q142 70 155 50Q172 26 199 24Q226 26 243 50Q256 70 255 97Q199 78 143 97Z', head = 'M143 97Q199 78 255 97Q246 134 199 137Q152 134 143 97Z';
const claw = (c, d, open, fill, line, w) => { c.save(); c.translate(199 + d * 98, 96); c.scale(d * 1.55, 1.55); c.rotate(-.35); put(c, `M-6 10C-14 2 -12 -14 0 -20C-1 -13 1 -9 4 -6C6 -12 12 -17 ${18 - open * 2} ${-16 + open * 5}C22 -6 14 10 2 13Z`, fill, line, w); c.restore(); };
function nook(c, t, f, line, bare) {   // f: how much of him there is to see. bare: without arms, for the small picture
  c.globalAlpha = f; put(c, shell, shade(c, 160, 26, 236, 96, '#e2c4ff', '#a46bff', '#6a3fc0')); c.lineCap = 'round'; put(c, 'M199 26Q172 50 166 88M199 26Q226 50 232 88M199 26V85', null, 'rgba(60,30,120,.5)', 3); put(c, 'M157 66Q164 44 184 35', null, 'rgba(255,255,255,.75)', 4.5);
  put(c, head, shade(c, 160, 88, 236, 136, '#ffc08a', '#ff914d', '#d8592a')); if (!bare) for (const d of [-1, 1]) put(c, `M${199 + d * 52} 108Q${199 + d * 76} 116 ${199 + d * 97} 104`, null, '#f27a3a', 9); if (!bare) for (const d of [-1, 1]) claw(c, d, .5 + .5 * Math.sin(t * 2 + d), shade(c, -10, -18, 14, 12, '#ffb27a', '#f27a3a', '#c24a24'), line || 'rgba(107,58,28,.9)', 2.4);
  const shut = (t * .27) % 1 > .97; for (const d of [-16, 16]) { c.save(); c.translate(199 + d, 101); if (shut) lash(c, 0, 0, 9.5, INK, 2.8); else { dot(c, 0, 0, 10.5, '#fff', INK, 2.2); dot(c, 0, .6, 5, INK); dot(c, -1.8, -1.6, 1.8, '#fff'); } c.restore(); } put(c, 'M190 119Q199 127 208 119', null, INK, 2.8); c.globalAlpha = 1;
}
Scenes.add('stars', {
  box: [398, 168, 0],
  start: () => ({ at: 0, glow: Array(10).fill(0), draw: E.map(() => 0), fill: 0, done: false, drops: [], call: 0 }),
  set(s, d) { s.at = d.at; s.glow = s.glow.map((_, i) => +(i < d.at)); s.draw = E.map(([a, b]) => +(Math.max(a, b) < d.at)); s.done = d.at >= 10; s.fill = +s.done; s.drops = []; },
  spot: (s, n = 0) => P[Math.min(9, s.at + n)],
  act: { star(s) { if (s.at > 9) return 0; const [x, y] = P[s.at]; s.drops.push(...Array.from({ length: 12 }, (_, i) => ({ x, y, vx: Math.cos(i * .524) * 50, vy: Math.sin(i * .524) * 50, r: 1.3 + i % 3 * .6, c: i % 2 ? '#fff6d0' : GOLD, l: .8 }))); s.glow[s.at++] = .001; s.done = s.at > 9; return 420; }, call(s) { s.call = 1; return 600; } },
  won(s) { s.done = true; }, fin: s => s.fill >= 1,
  goal(c) { c.translate(4, 8); c.scale(.92, .92); const at = [[13, 66], [37, 33], [62, 58], [87, 20]], way = 'M' + at.map(p => p.join(' ')).join('L'); put(c, way, null, INK, 8.5); put(c, way, null, '#fff1b8', 4.5); at.forEach(([x, y], i) => put(c, star5(x, y, [17, 19, 17, 22][i], 0, .5), GOLD, INK, 4)); },   // it does not tell what the stars become
  icon(c, done) {   // as small as a stone on the map: only his shell and face with three large stars, and before that the stars of his shell
    c.translate(50, 56); c.scale(.62, .62); c.translate(-199, -84); c.lineCap = 'round';
    if (done) { for (const p of [shell, head]) put(c, p, null, INK, 10); nook(c, .4, 1, INK, true); } else for (const [w, col] of [[15, INK], [7.5, '#d6ccff']]) for (const e of [E[0], E[1], E[2], E[3]]) put(c, line(e), null, col, w);
    for (const [k, r] of done ? [[0, 17], [4, 17], [2, 21]] : [[0, 19], [1, 19], [3, 19], [4, 19], [2, 22]]) put(c, star5(P[k][0], P[k][1] + (done && k !== 2 ? 24 : 0), r, 0, .5), done ? '#ffe27a' : '#efeaff', INK, 4.6);
  },
  step(s, dt) { s.t += dt; float(s, dt, 190); let busy = false; s.call = Math.max(0, s.call - dt / .7); s.glow = s.glow.map(v => { if (v <= 0 || v >= 1) return v; busy = true; return Math.min(1, v + dt / .5); }); s.draw = s.draw.map((v, i) => { if (v >= 1 || !(s.glow[E[i][0]] > .35 && s.glow[E[i][1]] > .35)) return v; busy = true; return Math.min(1, v + dt / .5); }); if (s.done && s.glow.every(v => v >= 1) && s.fill < 1) { s.fill = Math.min(1, s.fill + dt / 1.1); busy = true; } return busy || s.drops.length || s.call; },
  draw(s, c, { l, r, sky }) {
    const t = s.t, f = s.fill * s.fill * (3 - 2 * s.fill), bob = f * 2.4 * Math.sin(t * 1.2); HOLE(c, 356, 30, .8, t); for (let i = 0; i < 60; i++) { c.globalAlpha = .2 + .45 * (.5 + .5 * Math.sin(t * (.6 + rnd(i + 9)) + i * 2)); dot(c, l + rnd(i) * (r - l), sky + 4 + rnd(i + 50) * (160 - sky), .6 + rnd(i + 5) * .9, i % 4 ? '#fff' : '#d9b8ff'); } c.globalAlpha = 1; c.save(); c.translate(0, bob); c.lineCap = 'round';
    if (f > .01) { halo(c, 199, 82, 84, '255,214,130', .32 * f); nook(c, t, f * .93); }
    c.setLineDash([2, 6]); E.forEach((e, i) => { if (s.draw[i] < 1) put(c, line(e), null, 'rgba(214,200,255,.55)', 1.7); }); c.setLineDash([]);
    E.forEach((e, i) => { const v = s.draw[i]; if (v <= 0) return; const p = line(e, v * v * (3 - 2 * v)); put(c, p, null, 'rgba(255,214,120,.35)', 7); put(c, p, null, '#fff0b8', 2.5); });
    P.forEach(([x, y], i) => { const v = s.glow[i], next = i === s.at; if (i > 7) c.globalAlpha = 1 - f; if (v <= 0) { const k = next ? 1 + .12 * Math.sin(t * 3.4) + .3 * Math.abs(Math.sin(s.call * 9)) * s.call : 1; if (next) halo(c, x, y, 24, '255,226,122', .55); put(c, star5(x, y, (next ? 11 : 7.8) * k), next ? 'rgba(90,76,150,.95)' : 'rgba(62,52,118,.9)', next ? GOLD : 'rgba(206,194,255,.85)', next ? 2.3 : 1.6); return; } const k = v >= 1 ? 1 : spring(v, 2), tw = 1 + .06 * Math.sin(t * 2.6 + i * 1.7); if (i < 8 || f < .5) halo(c, x, y, 24 * k, '255,220,120', .75); put(c, star5(x, y, 11.5 * k * tw, (1 - k) * 2), ball(c, x, y, 11, '#fffdf0', '#ffe27a', '#f5a83c'), '#6b3a1c', 2.1); c.globalAlpha = 1; }); c.globalAlpha = 1; c.restore(); drops(s);
  },
});
}

// ---------- Last Beacon: three of a kind lay a block, four a room, five or a corner bring the light. After every third move the black hole draws in the lowest
// floor of the unfinished tower that is nearest to it, and what stands on it comes down. What is finished holds ----------
{
const FOOT = 137, HX = 350, HY = 60, TOWER = [{ x: 256, w: 46, h: 15 }, { x: 170, w: 42, h: 17 }, { x: 82, w: 48, h: 52 }], PULL = 1.75;
const floorAt = (k, i) => [TOWER[k].x, FOOT - TOWER[k].h * (i + .5) - (k === 2 ? 26 : 0)];
function part(c, k, x, y, on, t, i = 0) {
  const { w, h } = TOWER[k];
  if (k === 0) { rr(c, x - w / 2, y - h / 2, w, h, 3); c.fillStyle = shade(c, x - w / 2, y - h / 2, x + w / 2, y + h / 2, '#c3cbf0', '#838cc2', '#4c5490'); c.fill(); c.lineWidth = 2.3; c.strokeStyle = INK; c.stroke(); put(c, `M${x - w / 2 + 4} ${y - h / 2 + 3}H${x + w / 2 - 4}`, null, 'rgba(255,255,255,.75)', 1.6); put(c, `M${x - 7} ${y - h / 2 + 1}V${y + h / 2 - 1}M${x + 7} ${y - h / 2 + 1}V${y + h / 2 - 1}`, null, 'rgba(27,24,56,.45)', 1.5); for (const d of [-1, 1]) dot(c, x + d * (w / 2 - 6), y + 2, 1.6, '#343b6c'); return; }
  if (k === 1) { rr(c, x - w / 2, y - h / 2, w, h, 5.5); c.fillStyle = shade(c, x - w / 2, y - h / 2, x + w / 2, y + h / 2, '#ffffff', '#d5dbf4', '#8089c0'); c.fill(); c.lineWidth = 2.3; c.strokeStyle = INK; c.stroke(); for (const d of [-11, 0, 11]) { rr(c, x + d - 3.6, y - 3.8, 7.2, 7.6, 2.6); c.fillStyle = on > .2 || (i * 3 + d) % 4 === 0 ? '#ffe27a' : '#3a4c8c'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); } put(c, `M${x - w / 2 + 5} ${y - h / 2 + 2.6}H${x + w / 2 - 6}`, null, 'rgba(255,255,255,.95)', 1.5); return; }
  // the light: glass between two rings, with a red roof
  const b = y + h / 2; if (on > .02) halo(c, x, b - 20, 40, '255,232,150', .8 * on); rr(c, x - 24, b - 7, 48, 7, 2.5); c.fillStyle = shade(c, x - 24, 0, x + 24, 0, ...METAL); c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); rr(c, x - 16, b - 30, 32, 23, 4); c.fillStyle = on > .02 ? `rgb(255,${mix(150, 240, on)},${mix(110, 170, on)})` : shade(c, x - 16, b - 30, x + 16, b - 7, '#a6e2f6', '#4a8cc0', '#28507f'); c.fill(); c.stroke();
  dot(c, x, b - 18, 6.2, on > .1 ? '#fffbe6' : '#ffd98a', INK, 1.6); put(c, `M${x - 11} ${b - 26}V${b - 14}`, null, 'rgba(255,255,255,.85)', 2.2); put(c, `M${x - 21} ${b - 29}Q${x - 15} ${b - 43} ${x} ${b - 45}Q${x + 15} ${b - 43} ${x + 21} ${b - 29}Z`, shade(c, x - 20, b - 45, x + 20, b - 29, '#ffae92', '#e8543e', '#9c2f3a'), INK, 2.3); put(c, `M${x} ${b - 45}v-6`, null, INK, 2.2); dot(c, x, b - 52, 2.8, on > .1 ? '#8fffe0' : '#ffe27a', INK, 1.5);
}
const empty = (c, k, i, next) => { const { w, h } = TOWER[k], [x, y] = floorAt(k, i); c.setLineDash([3.5, 3.5]); const p = new Path2D(); if (k === 2) p.addPath(new Path2D(`M${x - 24} ${y + h / 2}V${y + h / 2 - 7}H${x - 16}V${y - 3}H${x - 21}Q${x - 15} ${y - 17} ${x} ${y - 19}Q${x + 15} ${y - 17} ${x + 21} ${y - 3}H${x + 16}V${y + h / 2 - 7}H${x + 24}V${y + h / 2}Z`)); else p.roundRect(x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, 4); put(c, p, next ? 'rgba(255,226,122,.2)' : 'rgba(24,20,60,.28)', next ? GOLD : 'rgba(255,255,255,.55)', next ? 1.9 : 1.3); c.setLineDash([]); };
const SIGN = [[[-9, 0], [0, 0], [9, 0]], [[-13.5, 0], [-4.5, 0], [4.5, 0], [13.5, 0]], [[-9, 8], [-9, 0], [-9, -8], [0, 8], [9, 8]]], sign = (c, k, x, y, done, q) => { const w = k === 1 ? 45 : 35, h = k === 2 ? 28 : 16; c.save(); c.translate(x, y); c.scale(q, q); rr(c, -w / 2, -h / 2, w, h, 8); c.fillStyle = done ? '#1c6b4a' : 'rgba(24,20,60,.92)'; c.fill(); c.lineWidth = 2; c.strokeStyle = done ? '#8ff0b8' : GOLD; c.stroke(); if (done) put(c, 'M-6 0L-1.500 4.500L7 -4.500', null, '#d8ffe8', 3.2); else for (const [a, b] of SIGN[k]) dot(c, a, b, 3.6, ball(c, a, b, 4, '#fff', '#ffeaa0', '#ffc94a')); c.restore(); };
const prey = s => s.has.findIndex((n, k) => n > 0 && n < s.of[k]);
Scenes.add('beacon', {
  box: [398, 168, 0], still: 1,
  start: o => ({ of: o.of, has: [0, 0, 0], wait: 3, fly: [], pull: null, sink: 0, on: 0, turn: 0, up: [0, 0], done: false, drops: [], call: 0 }),
  set(s, d) { s.has = [...d.has]; s.wait = d.wait; s.fly = []; s.pull = null; s.done = s.has.every((n, k) => n >= s.of[k]); s.up = [0, 1].map(k => +(s.has[k] >= s.of[k])); s.on = s.done ? Math.max(s.on, .01) : 0; if (!s.t) s.on = +s.done; },
  spot: (s, i, ev) => floorAt(ev?.k ?? 0, ev?.i ?? 0),
  act: { part(s, e) { s.has[e.k]++; s.fly.push({ k: e.k, i: e.i, t: 0 }); return 420; }, call(s) { s.call = 1; return 600; }, pull(s, e) { s.pull = { k: e.k, t: 0 }; if (e.k >= 0) s.has[e.k]--; return PULL * 1000; } },
  won(s) { s.done = true; }, fin: s => s.on > .97,
  goal(c) { for (const d of [-1, 1]) put(c, `M${50 + d * 18} 42L${50 + d * 48} 27V57Z`, '#ffeb9e'); put(c, 'M50 16V8', null, INK, 5); dot(c, 50, 7, 5, '#8fffe0', INK, 3.5); put(c, 'M36 62H64L71 95H29Z', '#ffffff', INK, 5); put(c, 'M34.500 71H65.500L68 83H32Z', '#e8543e'); rr(c, 33, 30, 34, 26, 4); c.fillStyle = '#ffe89a'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); dot(c, 50, 43, 7.5, '#ffffff', INK, 4); put(c, 'M29 31Q34 14 50 14T71 31Z', '#e8543e', INK, 5); rr(c, 27, 55, 46, 9, 4); c.fillStyle = '#9aa4dc'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); },
  icon(c, done) { if (done === 'foe') { HOLE(c, 50, 50, 1.4, 0); return; } c.save(); c.translate(50, 95); c.scale(1.12, 1.12); c.translate(-TOWER[2].x, -FOOT); if (done) { c.fillStyle = 'rgba(255,238,170,.8)'; const y = FOOT - 46; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(82 + d * 10, y); c.lineTo(82 + d * 42.5, y - 12); c.lineTo(82 + d * 42.5, y + 12); c.fill(); } } foot(c, 82); part(c, 2, ...floorAt(2, 0), +!!done, 0); c.restore(); },
  step(s, dt) {
    s.t += dt; float(s, dt, 190); s.call = Math.max(0, s.call - dt / .7); for (const f of s.fly) { const was = f.t; f.t += dt; if (was < .3 && f.t >= .3) { const [x, y] = floorAt(f.k, f.i), { w, h } = TOWER[f.k]; for (const d of [-1, 1]) burst(s, x + d * w / 2, y + h / 2, 4, 40, '#fff0b8', 0); } } let n = s.fly.length; s.fly = s.fly.filter(f => f.t < .5); s.up = s.up.map((v, k) => { const to = +(s.has[k] >= s.of[k] && !s.fly.some(f => f.k === k)), w = near(v, to, dt, 8); if (w !== v) n = 1; return w; });
    if (s.pull) { const p = s.pull; const was = p.t; p.t += dt; if (p.k >= 0 && p.t > .35 && p.t < .8 && Math.random() < dt * 40) { const [x, y] = floorAt(p.k, 0); s.drops.push({ x: x + (Math.random() - .5) * 40, y: y + 6, vx: 30 + Math.random() * 50, vy: -20 - Math.random() * 40, r: 1.2 + Math.random() * 1.6, c: '#d9ccf4', l: .8 }); } if (was < 1.4 && p.t >= 1.4 && p.k >= 0) s.sink = 1; if (p.t >= PULL) s.pull = null; } s.sink = Math.max(0, s.sink - dt / .5);
    if (s.done && !s.fly.length) { s.on = near(s.on, 1, dt, 2.6); s.turn += dt; return true; } return n || s.drops.length || s.call || s.pull || s.sink;
  },
  draw(s, c, { l, r, sky }) {
    const t = s.t, P = s.pull, reach = P ? sm(0, .25, P.t) * (1 - sm(1.45, PULL, P.t)) : 0, warn = !s.done && !P && s.wait === 1 ? prey(s) : -1; for (let i = 0; i < 50; i++) { c.globalAlpha = .2 + .5 * (.5 + .5 * Math.sin(t * (.6 + rnd(i + 9)) + i * 2)); dot(c, l + rnd(i) * (r - l), sky + 4 + rnd(i + 50) * (128 - sky), .6 + rnd(i + 5) * .9, '#fff'); } c.globalAlpha = 1;
    // what is near the hole runs into it on curves: more of it when it pulls, a little when it is about to
    { const a = Math.max(reach, warn >= 0 ? .4 : .12); for (let i = 0; i < 16; i++) { const u = (t * (.35 + .5 * a) + rnd(i)) % 1, d = mix(96, 12, u), q = 2.2 + rnd(i + 3) * 2.1 + u * 1.5, e = q + .3; c.globalAlpha = a * Math.sin(u * Math.PI); put(c, `M${HX + Math.cos(q) * d} ${HY + Math.sin(q) * d * .8}Q${HX + Math.cos(q + .15) * d * .95} ${HY + Math.sin(q + .15) * d * .76} ${HX + Math.cos(e) * d * .86} ${HY + Math.sin(e) * d * .69}`, null, i % 2 ? '#ffd9a8' : '#d9b8ff', 1.8); } c.globalAlpha = 1; }
    if (s.on > .02) { const x = TOWER[2].x, y = FOOT - 45, a = .16 * Math.sin(s.turn * .8) - .06; c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 4, x, y, 330); g.addColorStop(0, `rgba(255,236,160,${.5 * s.on})`); g.addColorStop(1, 'rgba(255,236,160,0)'); c.fillStyle = g; for (const d of [0, Math.PI]) for (const w of [.19, .12, .06]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a + d - w) * 340, y + Math.sin(a + d - w) * 340); c.lineTo(x + Math.cos(a + d + w) * 340, y + Math.sin(a + d + w) * 340); c.fill(); } c.globalCompositeOperation = 'source-over'; halo(c, x, y, 54, '255,230,150', .7 * s.on); }
    HOLE(c, HX, HY, 1.08 + .16 * reach + .2 * Math.sin(s.sink * Math.PI) + .015 * Math.sin(t * 2), t);   // before the light: it swallows what falls on it
    ground(c, l, r, FOOT, ['#b9a6d8', '#7a6aa8', '#443a70'], INK, 1.2); for (const [x, y, w] of [[l + 14, 152, 12], [126, 157, 12], [213, 160, 11], [306, 151, 17], [r - 20, 160, 12]]) crater(c, x, y, w, .8);
    foot(c, TOWER[2].x);
    for (let k = 0; k < 3; k++) {
      const { x, w, h } = TOWER[k], full = s.has[k] >= s.of[k], pulled = P && P.k === k, drop = pulled ? h * (1 - sm(.55, .85, P.t) ** 1.6) : 0, hop = pulled ? 2.4 * Math.sin(cl((P.t - .85) / .25) * Math.PI) : 0; if (!s.done) for (let i = s.has[k] + (pulled && P.t < .55 ? 1 : 0); i < s.of[k]; i++) empty(c, k, i, i === s.has[k]);
      for (let i = 0; i < s.has[k]; i++) { if (s.fly.some(f => f.k === k && f.i === i)) continue; const [a, b] = floorAt(k, i), low = i === 0 && k === warn, j = low ? Math.sin(t * 17) * .9 * (Math.sin(t * 2.6) > -.2 ? 1 : .2) : pulled && P.t < .55 ? Math.sin(t * 40 + i) * .7 : 0; part(c, k, a + j, b - drop - hop, s.on, t, i); if (low) { rr(c, a - w / 2 - 2 + j, b - h / 2 - 2, w + 4, h + 4, 6); c.lineWidth = 2.6; c.strokeStyle = `rgba(255,120,108,${.6 + .35 * Math.sin(t * 7)})`; c.stroke(); } }
      if (full && k < 2 && s.up[k] > .02) { const v = s.up[k], y = FOOT - h * s.of[k] + 17 * (1 - v); c.save(); c.beginPath(); c.rect(x - 20, y - 60, 60, 60 - 17 * (1 - v)); c.clip(); put(c, `M${x} ${y}V${y - 17}`, null, INK, 2); const f = Math.sin(t * 3 + k); put(c, `M${x + 1} ${y - 17}Q${x + 8} ${y - 15 + f} ${x + 16} ${y - 11 + f}L${x + 1} ${y - 6}Z`, k ? '#5fd6c0' : '#ffc64a', INK, 1.6); c.restore(); }   // it goes up once the last floor lies
      sign(c, k, x, 151, full, (k === 2 ? .84 : 1) + .16 * Math.sin(s.call * Math.PI * 3) * s.call * !full);
    }
    // the floor it takes: it slides out, gets longer the nearer it comes, and is gone
    if (P && P.k >= 0 && P.t < 1.45) { const { w, h } = TOWER[P.k], [x, y] = floorAt(P.k, 0), u = sm(.3, 1.45, P.t) ** 1.5, B = v => bez([x, y], [x + (P.k ? 40 : 58), y + 4], [HX + 14, HY + 66], [HX, HY], v), [a, b] = B(u), [a2, b2] = B(Math.min(1, u + .03)), turn = u > .01 ? Math.atan2(b2 - b, a2 - a) : 0, k = 1 - .9 * sm(.45, 1, u), long = 1 + .75 * Math.sin(sm(.1, 1, u) * Math.PI); c.save(); c.translate(a + (P.t < .4 ? Math.sin(t * 46) * 1.4 : 0), b); c.rotate(turn * sm(0, .3, u)); c.scale(k * long, k / Math.sqrt(long)); part(c, P.k, 0, 0, 0, t); c.restore(); }
    for (const f of s.fly) { const [x, y] = floorAt(f.k, f.i), u = cl(f.t / .3), z = f.t < .3 ? 1 : 1 + .08 * Math.sin((f.t - .3) / .2 * Math.PI); c.save(); c.globalAlpha = cl(u * 4); c.translate(x, y - (1 - u * u) * 34); c.scale(z, 2 - z); part(c, f.k, 0, 0, 0, t, f.i); c.restore(); } drops(s);
  },
});
function foot(c, x) { put(c, `M${x - 22} ${FOOT + 1}L${x - 15} ${FOOT - 25}H${x + 15}L${x + 22} ${FOOT + 1}Z`, shade(c, x - 20, 0, x + 20, 0, '#ffffff', '#cfd6f2', '#7078ac'), INK, 2.4); put(c, `M${x - 18.500} ${FOOT - 11}L${x - 16.500} ${FOOT - 18}H${x + 16.500}L${x + 18.500} ${FOOT - 11}Z`, '#e8543e', INK, 1.6); rr(c, x - 18, FOOT - 29, 36, 5, 2); c.fillStyle = '#8b94c4'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
}
})(typeof module !== 'undefined' && module.exports ? module.exports : globalThis);
