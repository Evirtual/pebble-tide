// The painted stages of the sea besides the castle (which is in scenes.js, with how a scene works). Every one is played on a board with nothing on it but pieces
(function ({ Scenes }) {
const { cl, sm, mix, out, rnd, burst, fall, rr, shade, ball, put, dot, drops, spring, near, sea } = Scenes.kit, WOOD = '#4a2412', IRON = '#1c2b38';
const image = (c, im, x, y, r, a = 1) => { if (im?.complete && im.naturalWidth) { c.globalAlpha = a; c.drawImage(im, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; } };

// ---------- Pier Lights: every lamp waits for one kind of piece. Light by light the evening gets brighter ----------
{
const DECK = 124, HEAD = 62, at = (s, i) => 199 + (i - (s.n - 1) / 2) * (354 / s.n);
function lamp(c, s, i, t, here) {
  const x = here ?? at(s, i), on = s.glow[i], next = i === s.at && !s.done, size = next ? s.grow : 0;
  // the post stands on a foot, the light comes from the upper left
  put(c, `M${x - 7} ${DECK}Q${x - 6} ${DECK - 7} ${x - 2.6} ${DECK - 9}V${HEAD + 14}H${x + 2.6}V${DECK - 9}Q${x + 6} ${DECK - 7} ${x + 7} ${DECK}Z`, shade(c, x - 4, 0, x + 4, 0, '#8fa9ba', '#4b6272', '#24353f'), IRON, 2);
  rr(c, x - 4.5, 96, 9, 4.5, 2); c.fillStyle = '#6d8797'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = IRON; c.stroke();
  c.save(); c.translate(x, HEAD + 13); c.rotate(.035 * Math.sin(t * 1.3 + i * 1.9) * (1 - size)); const k = 1 + size * .26; c.scale(k, k);
  // the glass: dark and cool without light, warm with it
  const glass = `M-12 -27H12L8.500 0H-8.500Z`; put(c, glass, on > .01 ? shade(c, 0, -28, 0, 0, `rgb(${mix(74, 226, on)},${mix(108, 128, on)},${mix(128, 40, on)})`, `rgb(${mix(38, 255, on)},${mix(62, 186, on)},${mix(78, 66, on)})`) : shade(c, -10, -27, 8, 0, '#5c7f93', '#2b4657'), IRON, 2.4);
  if (on > .02) { const f = on * (1 + .07 * Math.sin(t * 9 + i * 2) + .05 * Math.sin(t * 14 + i)), b = Math.sin(t * 6 + i) * .9; put(c, `M0 -2C${-6 * f} -4 ${-5 * f} ${-9 * f} ${-1 + b} ${-19 * f}C${2 + b} ${-13 * f} ${6 * f} ${-8 * f} 0 -2Z`,  '#ffe07a'); put(c, `M0 -3C${-3.4 * f} -5 ${-3 * f} ${-8 * f} ${b * .6} ${-13 * f}C${1 + b * .5} ${-9 * f} ${3.4 * f} ${-6 * f} 0 -3Z`, '#fffbe6'); }
  else image(c, s.pics[s.seq[i]], 0, -13.5, next ? 11.6 : 8.4, next ? 1 : .62);
  put(c, 'M-8.500 -26L-6.400 -2', null, `rgba(255,255,255,${.35 + on * .3})`, 2);
  put(c, 'M-15 -26Q-9 -30 -6.500 -36H6.500Q9 -30 15 -26Z', shade(c, -14, -36, 14, -26, '#7f99a9', '#3e5564', '#243540'), IRON, 2.2); dot(c, 0, -38.500, 2.8, '#8fa9ba', IRON, 1.8); rr(c, -10.5, -1, 21, 4.6, 2); c.fillStyle = '#3e5564'; c.fill(); c.lineWidth = 2; c.strokeStyle = IRON; c.stroke();
  if (size > .02) { c.globalAlpha = size; put(c, 'M-12.500 -27.500H12.500L9 .5H-9Z', null, '#ffe27a', 2.6 + .7 * Math.sin(t * 4)); c.globalAlpha = 1; }
  c.restore();
}
Scenes.add('pier', {
  box: [398, 168, 0],
  start: o => ({ n: o.n, seq: o.seq, at: 0, glow: Array(o.n).fill(0), day: 0, grow: 1, pops: [], drops: [], pics: o.pics }),
  set(s, d) { s.seq = [...d.seq]; s.at = d.at; s.done = d.at >= s.n; s.glow = s.glow.map((_, i) => +(i < d.at)); s.day = d.at / s.n; s.grow = 1; s.drops = []; },
  spot: (s, i = s.at) => [at(s, Math.min(i, s.n - 1)), HEAD - 4],
  act: { light(s) { s.drops.push(...Array.from({ length: 12 }, (_, i) => ({ x: at(s, s.at), y: HEAD - 4, vx: Math.cos(i / 12 * 6.3) * 46, vy: Math.sin(i / 12 * 6.3) * 46 - 34, r: 1.5 + i % 3 * .5, c: i % 2 ? '#ffe27a' : '#ffb347', l: .8 }))); s.at++; s.grow = 0; s.done = s.at >= s.n; return 420; }, call(s) { s.grow = .2; return 600; } },
  icon(c, done) { if (done) { const g = c.createRadialGradient(50, 52, 4, 50, 52, 50); g.addColorStop(0, 'rgba(255,214,120,.95)'); g.addColorStop(.5, 'rgba(255,170,70,.4)'); g.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 100, 100); } c.translate(50, 91); c.scale(1.88, 1.88); c.translate(-50, -75); lamp(c, { n: 1, seq: [0], at: 1, glow: [+done], grow: 0, pics: [] }, 0, .3, 50); },
  won(s) { for (let i = 0; i < s.n; i++) burst(s, at(s, i), HEAD - 16, 5, 74, i % 2 ? '#ffe27a' : '#ffb347', 0); },
  step(s, dt) {
    s.t += dt; fall(s, dt, DECK); s.grow = near(s.grow, 1, dt, 5); s.day = near(s.day, s.at / s.n, dt, 2.4); let on = false; s.glow = s.glow.map((v, i) => { const w = near(v, +(i < s.at), dt, 4.5); on ||= w !== v; return w; });
    return on || s.drops.length || s.grow < .98;
  },
  draw(s, c, { l, r, top }) {
    const t = s.t, lit = s.day, dark = mix(.8, .5, lit);
    // evening: dark at first, and warmer with every lamp
    { const g = c.createLinearGradient(0, top, 0, top + 34); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `rgba(7,16,48,${dark * sm(0, 6, i)})`); c.fillStyle = g; c.fillRect(l, top, r - l, 34); }
    c.fillStyle = shade(c, 0, top + 34, 0, 170, `rgba(7,16,48,${dark})`, `rgba(20,30,74,${dark * .9})`, `rgba(${mix(34, 190, lit)},${mix(44, 96, lit)},${mix(92, 96, lit)},${dark * .82})`); c.fillRect(l, top + 34, r - l, 220);
    for (let i = 0; i < 17; i++) { const x = l + 14 + rnd(i) * (r - l - 28), y = top + 13 + rnd(i + 30) * 44; c.globalAlpha = (.25 + .6 * (.5 + .5 * Math.sin(t * (.7 + rnd(i + 9)) + i * 2.1))) * (1 - lit * .45); dot(c, x, y, .8 + rnd(i + 5) * .9, '#fff8dc'); } c.globalAlpha = 1;
    // the water behind the pier, and what the lamps do to it
    sea(c, 103, t, l, r, 172, .55, [`rgb(${mix(34, 92, lit)},${mix(82, 116, lit)},${mix(138, 158, lit)})`, `rgb(${mix(10, 20, lit)},${mix(40, 62, lit)},${mix(88, 118, lit)})`], `rgba(${mix(120, 255, lit)},${mix(170, 214, lit)},${mix(214, 170, lit)},.55)`);
    for (let i = 0; i < 16; i++) { const y = 107 + rnd(i + 2) * 8, x = l + ((rnd(i) * (r - l) + t * (2 + rnd(i + 7) * 3)) % (r - l)); c.globalAlpha = .28; c.fillStyle = '#d8f0ff'; rr(c, x, y, 7 + rnd(i + 4) * 11, 1.1, .5); c.fill(); } c.globalAlpha = 1;
    s.glow.forEach((g, i) => { if (g < .02) return; const x = at(s, i); for (let k = 0; k < 9; k++) { const q = k / 8, y = 141 + k * 3.2, w = (3.5 + 11 * (1 - q)) * (.62 + .38 * Math.sin(t * 2.3 + k * 2.3 + i * 1.3)), d = (1 + q * 5) * Math.sin(t * 1.6 + k * 1.9 + i); c.globalAlpha = g * (.62 - q * .42) * (.72 + .28 * Math.sin(t * 3.7 + k * 3 + i)); c.fillStyle = k % 3 ? '#ffc65e' : '#ffedb8'; c.beginPath(); c.ellipse(x + d, y, w, 1.25, 0, 0, 7); c.fill(); } c.globalAlpha = 1; });
    // light in the air
    c.globalCompositeOperation = 'lighter'; s.glow.forEach((g, i) => { if (g < .02) return; const x = at(s, i), R = (62 + 3 * Math.sin(t * 3.1 + i * 1.7)) * g, q = c.createRadialGradient(x, HEAD - 2, 3, x, HEAD - 2, R); q.addColorStop(0, 'rgba(255,206,110,.7)'); q.addColorStop(.4, 'rgba(255,160,60,.24)'); q.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = q; c.fillRect(x - R, HEAD - R, R * 2, R * 2); }); c.globalCompositeOperation = 'source-over';
    // the pier: posts in the water, the edge of the deck, the boards on it
    for (let x = 199 - 60 * 5 - 30; x < r + 10; x += 60) { if (x < l - 10) continue; put(c, `M${x - 5} 134V161Q${x} 164 ${x + 5} 161V134Z`, shade(c, x - 5, 0, x + 5, 0, '#a8683a', '#7a4522', '#4a2812'), WOOD, 2.2); c.lineWidth = 1.6; c.strokeStyle = 'rgba(216,243,255,.75)'; c.beginPath(); c.ellipse(x, 160.5, 8.5 + Math.sin(t * 2 + x) * .9, 2.3, 0, 0, 7); c.stroke(); }
    c.fillStyle = shade(c, 0, DECK - 6, 0, DECK + 4, '#e0a25f', '#c98645'); c.fillRect(l - 4, DECK - 6, r - l + 8, 10);
    s.glow.forEach((g, i) => { if (g < .02) return; c.globalAlpha = .75 * g; c.fillStyle = '#ffe9a6'; c.beginPath(); c.ellipse(at(s, i), DECK - 1, 21, 3.6, 0, 0, 7); c.fill(); c.globalAlpha = 1; });
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(96,50,20,.6)'; for (let x = 199 - 17 * 20; x < r + 6; x += 17) { c.beginPath(); c.moveTo(199 + (x - 199) * .985, DECK - 5.5); c.lineTo(x, DECK + 4); c.stroke(); }
    c.fillStyle = shade(c, 0, DECK + 4, 0, DECK + 15, '#b06f38', '#8a4f24'); c.fillRect(l - 4, DECK + 4, r - l + 8, 11); c.fillStyle = 'rgba(255,226,170,.38)'; c.fillRect(l - 4, DECK + 4.6, r - l + 8, 1.7);
    c.lineWidth = 2.4; c.strokeStyle = WOOD; c.beginPath(); c.moveTo(l - 4, DECK - 6); c.lineTo(r + 4, DECK - 6); c.moveTo(l - 4, DECK + 15); c.lineTo(r + 4, DECK + 15); c.stroke();
    for (let i = 0; i < s.n; i++) if (i !== s.at) lamp(c, s, i, t); if (s.at < s.n) lamp(c, s, s.at, t);
    drops(s);
  },
});
}

// ---------- Seahorse Cage: every four or more in a row bend and break one bar. The seahorse looks out, sad at first, and swims free when the last bar is gone ----------
{
const TOP = 21, FLOOR = 139, GAP = 19.5, ORDER = [1, 8, 3, 6, 0, 9, 2, 7, 4, 5], bx = i => 199 + (i - 4.5) * GAP;
// a smooth line through points that carry a width: the body of the seahorse
const SPINE = [[-1, -27, 9], [-6, -15, 10.5], [-3, -1, 15], [1, 12, 13], [-3, 25, 8.5], [-10, 36, 6.4], [-11, 46, 5.2], [-3, 52, 4.4], [5, 48, 3.5], [5, 41.500, 2.6], [.5, 41, 1.8]];
const smooth = p => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < 6; k++) { const u = k / 6; o.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3))); } } o.push(p.at(-1)); return o; };
function horse(c, x, y, k, t, joy, look, swim) {   // joy 0 sad to 1 happy; look: where it looks, -1 to 1
  c.save(); c.translate(x, y); c.scale(k, k); c.rotate(.05 * Math.sin(t * 1.1) + swim * .16); c.lineJoin = 'round'; c.lineCap = 'round';
  const LINE = '#8a3d0c', P = smooth(SPINE.map(([a, b, w], i) => [a + Math.sin(t * 1.7 - i * .5) * (i > 3 ? (i - 3) * .42 : .3) * (1 + swim), b - swim * Math.max(0, i - 6) * .4, w])), side = q => P.map(([a, b, w], i) => { const m = P[Math.max(0, i - 1)], n = P[Math.min(P.length - 1, i + 1)], dx = n[0] - m[0], dy = n[1] - m[1], l = Math.hypot(dx, dy) || 1; return [a - dy / l * w * q, b + dx / l * w * q]; });
  // the fin on its back is never still
  const fin = []; for (let i = 0; i <= 5; i++) fin.push([-27 - Math.sin(i / 5 * Math.PI) * 5 + Math.sin(t * 11 + i * 1.3) * 1.6, -9 + i * 5]); const F = new Path2D(); F.moveTo(-14, -12); fin.forEach(([a, b], i) => { F.quadraticCurveTo(a - 3, b - 1, a, b); if (i < 5) F.quadraticCurveTo(a + 4, b + 2, a + 3, b + 3.4); }); F.lineTo(-13, 14); F.closePath(); put(c, F, shade(c, -30, 0, -12, 0, '#ffc2a0', '#ff7a5c'), LINE, 2.2);
  c.lineWidth = 1.3; c.strokeStyle = 'rgba(138,61,12,.45)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-15, -7 + i * 4); c.lineTo(fin[i][0] + 4, fin[i][1] + 1); c.stroke(); }
  // body
  const A = side(1), B = side(-1), body = new Path2D(); A.forEach(p => body.lineTo(...p)); B.reverse().forEach(p => body.lineTo(...p)); body.closePath(); put(c, body, shade(c, -22, -30, 18, 40, '#ffd76a', '#ffab2e', '#e8731c'), LINE, 2.8);
  c.save(); c.clip(body); c.fillStyle = 'rgba(255,244,196,.85)'; c.beginPath(); c.ellipse(12, 0, 9.5, 21, .12, 0, 7); c.fill(); c.lineWidth = 1.7; c.strokeStyle = 'rgba(176,84,16,.5)'; for (let i = 5; i < P.length - 8; i += 5) { const a = side(1)[i], b = side(-1)[i], m = P[i]; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(m[0], m[1] + 3.4, ...b); c.stroke(); } c.restore();
  // little fin at the cheek side
  c.save(); c.translate(-3, -13); c.rotate(.35 + .3 * Math.sin(t * 8)); put(c, 'M0 0Q-10 -1 -11 6Q-4 9 1 5Z', '#ff8b68', LINE, 1.9); c.restore();
  // head
  c.save(); c.translate(1, -38); c.rotate(mix(.2, -.05, joy) + .03 * Math.sin(t * 1.4 + 1));
  put(c, 'M-10 -9L-20 -13L-15 -5.500L-23 -2L-14.500 2L-19 9L-9 8Z', shade(c, -22, 0, -8, 0, '#ffb394', '#ff6f52'), LINE, 2.2); put(c, 'M-6 -11L-8 -22L-1 -16.500L3 -24L6 -15L12 -19L11 -9Z', shade(c, 0, -24, 0, -10, '#ffb394', '#ff6f52'), LINE, 2.2);
  put(c, 'M8 -5Q15 -5 25 -2.500Q30 -4 31 1.500Q31 7 25.500 6.500Q14 8.500 7 10Z', shade(c, 0, -5, 0, 9, '#ffd76a', '#f59a28'), LINE, 2.5); c.beginPath(); c.ellipse(0, 0, 14.5, 13.5, 0, 0, 7); c.fillStyle = ball(c, 0, 0, 15, '#ffe48a', '#ffb83a', '#f0892a'); c.fill(); c.lineWidth = 2.6; c.strokeStyle = LINE; c.stroke(); c.fillStyle = '#ffc048'; c.fillRect(7, -3, 7, 9);
  c.globalAlpha = .55 + .3 * joy; dot(c, 7.500, 7.500, 3.4, '#ff8c74'); c.globalAlpha = 1;
  // both eyes look out at you
  const shut = (t * .37) % 1 > .965 ? .12 : 1; for (const [ex, r] of [[11.500, 4.9], [-.5, 6.1]]) { c.save(); c.translate(ex, -3.6); c.scale(1, shut); dot(c, 0, 0, r, '#fff', LINE, 1.8); dot(c, .7 + look * 1.5, mix(1.5, .1, joy), r * .57, '#2a1a3a'); dot(c, -.5 + look * 1.5, mix(-.2, -1.5, joy), r * .2, '#fff'); const lid = .62 * (1 - sm(0, .7, joy)); if (lid > .03) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.save(); c.clip(); c.fillStyle = '#f2a035'; c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, -r); c.lineTo(r, -r + lid * r * (ex > 5 ? 1.35 : .8)); c.lineTo(-r, -r + lid * r * (ex > 5 ? .8 : 1.35)); c.fill(); c.lineWidth = 1.5; c.strokeStyle = LINE; c.stroke(); c.restore(); } c.restore(); }
  c.lineWidth = 2.1; c.strokeStyle = LINE; const w = mix(-2.6, 1.2, sm(0, .8, joy)); c.beginPath(); c.moveTo(-7, -12 + w * -.5); c.lineTo(2.5, -11.500 + w); c.moveTo(9, -11 + w); c.lineTo(15.500, -10.500 - w * .5); c.stroke();
  const m = mix(-3, 4, sm(.15, .85, joy)); c.beginPath(); c.moveTo(17, 4 - m * .3); c.quadraticCurveTo(22, 4 + m, 27, 3 - m * .3); c.stroke(); c.restore(); c.restore();
}
function bar(c, x, bend, crack) {   // one bar: round metal; it gives way in the middle before it breaks
  const d = 'M' + x + ' ' + (TOP + 6) + 'Q' + (x + bend) + ' 80 ' + x + ' ' + (FLOOR - 5); put(c, d, null, IRON, 7.4); put(c, d, null, '#7f98a8', 4.2); c.save(); c.translate(-1, 0); put(c, d, null, '#dbe8ef', 1.4); c.restore();
  if (crack > 0) { const q = x + bend / 2; put(c, 'M' + (q - 4) + ' 78l3 -2.500 1.500 4 3 -3', null, '#1c2b38', 1.8 * crack); }
}
const half = (c, x, y, a, len, top) => { c.save(); c.translate(x, y); c.rotate(a); rr(c, -3.7, top ? 0 : -len, 7.4, len, 2); c.fillStyle = shade(c, -3.7, 0, 3.7, 0, '#dbe8ef', '#7f98a8', '#42586a'); c.fill(); c.lineWidth = 1.8; c.strokeStyle = IRON; c.stroke(); c.restore(); };
const plate = (c, y, w, h) => { rr(c, 199 - w / 2, y, w, h, 4.5); c.fillStyle = shade(c, 0, y, 0, y + h, '#a9c0cd', '#6b8596', '#42586a'); c.fill(); c.lineWidth = 2.6; c.strokeStyle = IRON; c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; rr(c, 199 - w / 2 + 5, y + 2.2, w - 10, 1.8, .9); c.fill(); for (let i = 0; i < 2; i++) dot(c, 199 + (i ? 1 : -1) * (w / 2 - 7), y + h / 2, 1.9, '#e6f0f5', IRON, 1.2); };
Scenes.add('cage', {
  box: [398, 168, 0],
  start: () => ({ at: 0, joy: 0, look: 0, breaks: [], drops: [], free: 0, out: false }),
  set(s, d) { s.at = Math.min(10, d.at); s.joy = s.at / 10; s.breaks = []; s.drops = []; if (s.at < 10) { s.free = 0; s.out = false; } else { s.out = true; s.free = 1; } },
  spot: (s, n = 0) => [bx(ORDER[Math.min(9, s.at + n)]), 80],
  act: { snap(s) { if (s.at > 9) return 0; const i = ORDER[s.at++]; s.breaks.push({ i, t: 0, a: 0 }); s.look = cl((bx(i) - 199) / 60, -1, 1); return 420; }, call(s) { s.call = 1; return 600; } },
  icon(c, done) { c.save(); horse(c, 49, done ? 53 : 56, done ? .8 : .66, 1, done ? 1 : 0, 0, 0); c.restore(); if (done) return; for (let i = 0; i < 5; i++) { c.save(); c.translate(12 + i * 19 - 50 + (i > 2 ? 0 : 0), 0); c.translate(50, 12); c.scale(1.25, .73); bar(c, 0, 0, 0); c.restore(); } for (const y of [15, 87]) { rr(c, 3, y - 1, 94, 11, 4); c.fillStyle = shade(c, 0, y, 0, y + 10, '#a9c0cd', '#6b8596', '#42586a'); c.fill(); c.lineWidth = 3; c.strokeStyle = IRON; c.stroke(); } },
  won(s) { s.out = true; },
  step(s, dt) {
    s.t += dt; fall(s, dt, FLOOR + 6); s.joy = near(s.joy, s.out ? 1 : s.at / 10, dt, 2.6); if (!s.breaks.length) s.look = near(s.look, .6 * Math.sin(s.t * .5), dt, 1.6); s.call = Math.max(0, (s.call || 0) - dt / .6);
    for (const b of s.breaks) { const was = b.t; b.t += dt; if (was < .26 && b.t >= .26) burst(s, bx(b.i), 80, 9, 70, '#e6f0f5', 0); if (was < .8 && b.t >= .8) burst(s, bx(b.i), FLOOR + 4, 7, 34, '#f0cf8c', 0); } s.breaks = s.breaks.filter(b => b.t < 2);
    if (s.out && s.free < 1) { s.free = Math.min(1, s.free + dt / 1.5); if (Math.random() < dt * 14) s.drops.push({ x: 199 + s.free * 90 - 14, y: 88 - Math.sin(s.free * 3) * 20, vx: -10, vy: -90, r: 1.6 + Math.random() * 2, c: '#d8f3ff', l: .9 }); }
    return s.breaks.length || s.drops.length || s.call || s.out && s.free < 1;
  },
  draw(s, c, { l, r }) {
    const t = s.t, gone = ORDER.slice(0, s.at), e = s.free * s.free * (3 - 2 * s.free), up = Math.sin(e * Math.PI);
    // light from the surface, and the sea floor
    c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = 60 + i * 96 + 8 * Math.sin(t * .3 + i * 2), g = c.createLinearGradient(0, -20, 0, 150); g.addColorStop(0, 'rgba(190,240,255,' + (.13 + .05 * Math.sin(t * .6 + i * 1.7)) + ')'); g.addColorStop(1, 'rgba(190,240,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, -30); c.lineTo(x + 26, -30); c.lineTo(x - 14, 150); c.lineTo(x - 70, 150); c.fill(); } c.globalCompositeOperation = 'source-over';
    const ground = new Path2D(); ground.moveTo(l - 4, 190); for (let x = l - 4; x <= r + 4; x += 6) ground.lineTo(x, FLOOR + 3 + 3 * Math.sin(x * .021 + 1) + 1.4 * Math.sin(x * .06)); ground.lineTo(r + 4, 190); put(c, ground, shade(c, 0, FLOOR, 0, 172, '#f0cf8c', '#cf9f58', '#b17f3e'), '#8a5a26', 2.2);
    for (let i = 0; i < 24; i++) dot(c, l + rnd(i) * (r - l), FLOOR + 11 + rnd(i + 9) * 17, .8 + rnd(i + 3) * .8, 'rgba(120,74,30,.45)');
    for (const [x, h, k] of [[42, 58, 0], [58, 40, 1], [346, 48, 2], [362, 66, 3]]) { const q = new Path2D(), sway = y => Math.sin(t * .9 + k * 1.3 + y * .035) * y * .1; q.moveTo(x - 4.5, FLOOR + 7); for (let y = 0; y <= h; y += 6) q.lineTo(x - 4.5 * (1 - y / h) + sway(y) + 2.4 * Math.sin(y * .32), FLOOR + 7 - y); for (let y = h; y >= 0; y -= 6) q.lineTo(x + 5 * (1 - y / h) + sway(y) + 2.4 * Math.sin(y * .32), FLOOR + 7 - y); put(c, q, shade(c, x - 6, 0, x + 6, 0, '#74d48c', '#2f9c5c', '#1f7343'), '#12482b', 2); }
    c.fillStyle = 'rgba(90,50,16,.3)'; c.beginPath(); c.ellipse(204, FLOOR + 9, 116, 6.5, 0, 0, 7); c.fill();
    // the back of the cage, dark behind its guest
    const inner = c.createLinearGradient(0, TOP, 0, FLOOR); inner.addColorStop(0, 'rgba(6,26,44,' + .42 * (1 - s.at / 10) + ')'); inner.addColorStop(1, 'rgba(6,26,44,' + .18 * (1 - s.at / 10) + ')'); c.fillStyle = inner; c.fillRect(199 - 94, TOP + 8, 188, FLOOR - TOP - 12);
    // what fell lies in the sand
    gone.forEach((i, n) => { if (s.breaks.some(b => b.i === i)) return; const x = bx(i) + (rnd(i + 3) - .5) * 26, y = FLOOR + 12 + rnd(i) * 7; half(c, x, y, 1.45 + rnd(i + 5) * .3, 21 + rnd(i) * 8, true); });
    if (!s.out || s.free < .02) { if (s.at < 10 || !s.out) horse(c, 193, 86 + 2 * Math.sin(t * 1.3), .9, t, s.joy, s.look, 0); }
    plate(c, FLOOR - 6, 206, 13);
    for (let i = 0; i < 10; i++) { const x = bx(i), b = s.breaks.find(q => q.i === i); if (!gone.includes(i)) { bar(c, x, s.call ? 3 * Math.sin(s.call * 26) * s.call : 0, 0); continue; }
      const len = 11 + rnd(i + 1) * 5, low = 9 + rnd(i + 2) * 5, dir = rnd(i + 8) < .5 ? -1 : 1; if (b && b.t < .26) { bar(c, x, dir * 26 * sm(0, .26, b.t), sm(.08, .2, b.t)); continue; } half(c, x, TOP + 6, dir * .16, len, true); half(c, x, FLOOR - 4, dir * .2, low, false);
      if (b) { const p = b.t - .26, y = Math.min(FLOOR + 12, 62 + 360 * p * p), land = y > FLOOR + 11; c.globalAlpha = 1; half(c, x + dir * Math.min(1, p / .5) * 13, y - 10, dir * Math.min(1.45, p * 5), 44 - (land ? 14 * sm(.5, 1.3, p) : 0), true); } }
    rr(c, 193, TOP - 15, 12, 14, 6); c.lineWidth = 6.4; c.strokeStyle = IRON; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#a9c0cd'; c.stroke(); plate(c, TOP - 5, 206, 13);
    if (s.out && s.free >= .02) horse(c, 193 + e * 142, 86 - up * 38 + 2.4 * Math.sin(t * 1.3) - e * 10, mix(.9, 1.06, e), t, 1, -.5 * e, up);
    drops(s);
  },
});
}
})(typeof module !== 'undefined' && module.exports ? module.exports : globalThis);
