// The painted stages of the sea besides the castle (which is in scenes.js, with how a scene works). Every one is played on a board with nothing on it but pieces
(function ({ Scenes }) {
const { cl, sm, mix, out, rnd, burst, fall, rr, shade, ball, put, dot, drops, spring, near, sea, sign, lash } = Scenes.kit, WOOD = '#4a2412', IRON = '#1c2b38';
const image = (c, im, x, y, r, a = 1) => { if (im?.complete && im.naturalWidth) { c.globalAlpha = a; c.drawImage(im, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; } };

// light that falls in from the surface: it comes from above the screen and is gone before the ground
const rays = (c, t, l, r) => {
  const y = Scenes.kit.sky; c.globalCompositeOperation = 'lighter';
  for (let i = 0, x0 = l + 70; x0 < r + 60; i++, x0 += 98) { const x = x0 + 8 * Math.sin(t * .3 + i * 2), g = c.createLinearGradient(0, y, 0, 150), a = .15 + .05 * Math.sin(t * .6 + i * 1.7); g.addColorStop(0, `rgba(190,236,255,${a})`); g.addColorStop(.6, `rgba(190,236,255,${a * .6})`); g.addColorStop(1, 'rgba(190,236,255,0)'); c.fillStyle = g; const far = (150 - y) * .32; c.beginPath(); c.moveTo(x + far * .3, y); c.lineTo(x + far * .3 + 26, y); c.lineTo(x + 26 - far * .7, 150); c.lineTo(x - 26 - far * .7, 150); c.fill(); } c.globalCompositeOperation = 'source-over';
};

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
  goal(c) { dot(c, 50, 10, 6.5, null, IRON, 9); dot(c, 50, 10, 6.5, null, '#8fa9ba', 4); put(c, 'M31 37H69L64 82H36Z', shade(c, 0, 37, 0, 82, '#ffe08a', '#ffab3d', '#f07f22'), IRON, 6); put(c, 'M50 46Q63 60 57 71Q50 78 43 71Q37 60 50 46Z', '#fffbe0');
    put(c, 'M23 38Q28 20 50 18Q72 20 77 38Z', shade(c, 23, 0, 77, 0, '#a9c0cd', '#6b8596', '#42586a'), IRON, 5.5); rr(c, 29, 82, 42, 12, 4); c.fillStyle = shade(c, 29, 0, 71, 0, '#a9c0cd', '#6b8596', '#42586a'); c.fill(); c.lineWidth = 5.5; c.strokeStyle = IRON; c.stroke(); },
  icon(c, done) { if (done) { const g = c.createRadialGradient(50, 52, 4, 50, 52, 50); g.addColorStop(0, 'rgba(255,214,120,.95)'); g.addColorStop(.5, 'rgba(255,170,70,.4)'); g.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 100, 100); } c.save(); c.translate(50, 91); c.scale(1.88, 1.88); c.translate(-50, -75); c.beginPath(); c.rect(0, 0, 100, 75.5); c.clip(); lamp(c, { n: 1, seq: [0], at: 1, glow: [+done], grow: 0, pics: [] }, 0, .3, 50); c.restore(); rr(c, 31, 90, 38, 7, 3); c.fillStyle = shade(c, 31, 0, 69, 0, '#8fa9ba', '#4b6272', '#24353f'); c.fill(); c.lineWidth = 3.4; c.strokeStyle = IRON; c.stroke(); },
  won(s) { for (let i = 0; i < s.n; i++) burst(s, at(s, i), HEAD - 16, 5, 74, i % 2 ? '#ffe27a' : '#ffb347', 0); },
  step(s, dt) {
    s.t += dt; fall(s, dt, DECK); s.grow = near(s.grow, 1, dt, 5); s.day = near(s.day, s.at / s.n, dt, 2.4); let on = false; s.glow = s.glow.map((v, i) => { const w = near(v, +(i < s.at), dt, 4.5); on ||= w !== v; return w; });
    return on || s.drops.length || s.grow < .98;
  },
  air: s => 1 - .5 * s.at / s.n,   // night over the whole screen, and warmer with every lamp
  draw(s, c, { l, r, top, sky }) {
    const t = s.t, lit = s.day;
    // evening: dark at first, and warmer with every lamp
    c.fillStyle = shade(c, 0, sky, 0, 104, `rgba(${mix(60, 214, lit)},${mix(70, 110, lit)},${mix(130, 96, lit)},0)`, `rgba(${mix(60, 214, lit)},${mix(70, 110, lit)},${mix(130, 96, lit)},${mix(.1, .22, lit)})`, `rgba(${mix(70, 255, lit)},${mix(84, 150, lit)},${mix(140, 92, lit)},${mix(.34, .6, lit)})`); c.fillRect(l, sky, r - l, 110 - sky);
    for (let i = 0; i < 34; i++) { const x = l + rnd(i) * (r - l), y = sky + 4 + rnd(i + 30) * (52 - sky); c.globalAlpha = (.25 + .6 * (.5 + .5 * Math.sin(t * (.7 + rnd(i + 9)) + i * 2.1))) * (1 - lit * .45); dot(c, x, y, .8 + rnd(i + 5) * .9, '#fff8dc'); } c.globalAlpha = 1;
    // the water behind the pier, and what the lamps do to it
    sea(c, 103, t, l, r, 172, .55, [`rgb(${mix(34, 92, lit)},${mix(82, 116, lit)},${mix(138, 158, lit)})`, `rgb(${mix(10, 20, lit)},${mix(40, 62, lit)},${mix(88, 118, lit)})`], `rgba(${mix(120, 255, lit)},${mix(170, 214, lit)},${mix(214, 170, lit)},.55)`);
    for (let i = 0; i < 16; i++) { const y = 107 + rnd(i + 2) * 8, x = l + ((rnd(i) * (r - l) + t * (2 + rnd(i + 7) * 3)) % (r - l)); c.globalAlpha = .28; c.fillStyle = '#d8f0ff'; rr(c, x, y, 7 + rnd(i + 4) * 11, 1.1, .5); c.fill(); } c.globalAlpha = 1;
    s.glow.forEach((g, i) => { if (g < .02) return; const x = at(s, i); for (let k = 0; k < 9; k++) { const q = k / 8, y = 141 + k * 2.8, w = (3.5 + 11 * (1 - q)) * (.62 + .38 * Math.sin(t * 2.3 + k * 2.3 + i * 1.3)), d = (1 + q * 5) * Math.sin(t * 1.6 + k * 1.9 + i); c.globalAlpha = g * (.62 - q * .42) * (.72 + .28 * Math.sin(t * 3.7 + k * 3 + i)); c.fillStyle = k % 3 ? '#ffc65e' : '#ffedb8'; c.beginPath(); c.ellipse(x + d, y, w, 1.25, 0, 0, 7); c.fill(); } c.globalAlpha = 1; });
    // light in the air
    c.globalCompositeOperation = 'lighter'; s.glow.forEach((g, i) => { if (g < .02) return; const x = at(s, i), R = (62 + 3 * Math.sin(t * 3.1 + i * 1.7)) * g, q = c.createRadialGradient(x, HEAD - 2, 3, x, HEAD - 2, R); q.addColorStop(0, 'rgba(255,206,110,.7)'); q.addColorStop(.4, 'rgba(255,160,60,.24)'); q.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = q; c.fillRect(x - R, HEAD - R, R * 2, R * 2); }); c.globalCompositeOperation = 'source-over';
    // the pier: posts in the water, the edge of the deck, the boards on it
    for (let x = 169 - 60 * Math.ceil((179 - l) / 60); x < r + 10; x += 60) { put(c, `M${x - 5} 134V161Q${x} 164 ${x + 5} 161V134Z`, shade(c, x - 5, 0, x + 5, 0, '#a8683a', '#7a4522', '#4a2812'), WOOD, 2.2); c.lineWidth = 1.6; c.strokeStyle = 'rgba(216,243,255,.75)'; c.beginPath(); c.ellipse(x, 160.5, 8.5 + Math.sin(t * 2 + x) * .9, 2.3, 0, 0, 7); c.stroke(); }
    c.fillStyle = shade(c, 0, DECK - 6, 0, DECK + 4, '#e0a25f', '#c98645'); c.fillRect(l - 4, DECK - 6, r - l + 8, 10);
    s.glow.forEach((g, i) => { if (g < .02) return; c.globalAlpha = .75 * g; c.fillStyle = '#ffe9a6'; c.beginPath(); c.ellipse(at(s, i), DECK - 1, 21, 3.6, 0, 0, 7); c.fill(); c.globalAlpha = 1; });
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(96,50,20,.6)'; for (let x = 199 - 17 * Math.ceil((205 - l) / 17); x < r + 6; x += 17) { c.beginPath(); c.moveTo(199 + (x - 199) * .985, DECK - 5.5); c.lineTo(x, DECK + 4); c.stroke(); }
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
  c.save(); c.translate(1, -38); c.rotate(mix(.12, -.05, joy) + .03 * Math.sin(t * 1.4 + 1));
  put(c, 'M-10 -9L-20 -13L-15 -5.500L-23 -2L-14.500 2L-19 9L-9 8Z', shade(c, -22, 0, -8, 0, '#ffb394', '#ff6f52'), LINE, 2.2); put(c, 'M-6 -11L-8 -22L-1 -16.500L3 -24L6 -15L12 -19L11 -9Z', shade(c, 0, -24, 0, -10, '#ffb394', '#ff6f52'), LINE, 2.2);
  put(c, 'M8 -5Q15 -5 25 -2.500Q30 -4 31 1.500Q31 7 25.500 6.500Q14 8.500 7 10Z', shade(c, 0, -5, 0, 9, '#ffd76a', '#f59a28'), LINE, 2.5); c.beginPath(); c.ellipse(0, 0, 14.5, 13.5, 0, 0, 7); c.fillStyle = ball(c, 0, 0, 15, '#ffe48a', '#ffb83a', '#f0892a'); c.fill(); c.lineWidth = 2.6; c.strokeStyle = LINE; c.stroke(); c.fillStyle = '#ffc048'; c.fillRect(7, -3, 7, 9);
  c.globalAlpha = .55 + .3 * joy; dot(c, 7.500, 7.500, 3.4, '#ff8c74'); c.globalAlpha = 1;
  // both eyes look out at you
  const shut = (t * .37) % 1 > .965; for (const [ex, r] of [[11.500, 4.9], [-.5, 6.1]]) { if (shut) { lash(c, ex, -3.6, r * .9, LINE, 2.2); continue; } c.save(); c.translate(ex, -3.6); dot(c, 0, 0, r, '#fff', LINE, 1.8); dot(c, .2 + look * 1.5, mix(.7, .1, joy), r * .57, '#2a1a3a'); dot(c, -1 + look * 1.5, mix(-.8, -1.5, joy), r * .2, '#fff'); const lid = .5 * (1 - sm(0, .7, joy)); if (lid > .03) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.save(); c.clip(); c.fillStyle = '#f2a035'; c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, -r); c.lineTo(r, -r + lid * r * (ex > 5 ? 1.35 : .8)); c.lineTo(-r, -r + lid * r * (ex > 5 ? .8 : 1.35)); c.fill(); c.lineWidth = 1.5; c.strokeStyle = LINE; c.stroke(); c.restore(); } c.restore(); }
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
  start: () => ({ at: 0, joy: 0, look: 0, breaks: [], drops: [], free: 0, lid: 0, out: false }),
  set(s, d) { s.at = Math.min(10, d.at); s.joy = s.at / 10; s.breaks = []; s.drops = []; if (s.at < 10) { s.free = s.lid = 0; s.out = false; } else { s.out = true; s.free = s.lid = 1; } },
  spot: (s, n = 0) => [bx(ORDER[Math.min(9, s.at + n)]), 80],
  act: { snap(s) { if (s.at > 9) return 0; const i = ORDER[s.at++]; s.breaks.push({ i, t: 0, a: 0 }); s.look = cl((bx(i) - 199) / 60, -1, 1); return 420; }, call(s) { s.call = 1; return 600; } },
  goal(c) { horse(c, 49, 53, .8, 1, 1, 0, 0); },
  icon(c, done) { c.save(); horse(c, 49, done ? 53 : 56, done ? .8 : .66, 1, done ? 1 : 0, 0, 0); c.restore(); if (done) return; for (let i = 0; i < 5; i++) { c.save(); c.translate(12 + i * 19 - 50 + (i > 2 ? 0 : 0), 0); c.translate(50, 4); c.scale(1.25, .66); bar(c, 0, 0, 0); c.restore(); } for (const y of [15, 87]) { rr(c, 3, y - 1, 94, 11, 4); c.fillStyle = shade(c, 0, y, 0, y + 10, '#a9c0cd', '#6b8596', '#42586a'); c.fill(); c.lineWidth = 3; c.strokeStyle = IRON; c.stroke(); } },
  won(s) { s.out = true; }, fin: s => s.free >= 1 && s.lid >= 1,
  step(s, dt) {
    if (s.at > 9 && !s.out && s.breaks.every(b => b.t > .3)) s.out = true; if (s.lid >= 1) s.glee = (s.glee || 0) + dt;
    s.t += dt; fall(s, dt, FLOOR + 6); s.joy = near(s.joy, s.out ? 1 : s.at / 10, dt, 2.6); if (!s.breaks.length) s.look = near(s.look, mix(.16, .6, s.joy) * Math.sin(s.t * .5), dt, 1.6); s.call = Math.max(0, (s.call || 0) - dt / .6);
    for (const b of s.breaks) { const was = b.t; b.t += dt; if (was < .26 && b.t >= .26) burst(s, bx(b.i), 80, 9, 70, '#e6f0f5', 0); if (was < .8 && b.t >= .8) burst(s, bx(b.i), FLOOR + 4, 7, 34, '#f0cf8c', 0); } s.breaks = s.breaks.filter(b => b.t < 2);
    if (s.out && s.free < 1) { s.free = Math.min(1, s.free + dt / .9); if (Math.random() < dt * 14) s.drops.push({ x: 199 + s.free * 90 - 14, y: 88 - Math.sin(s.free * 3) * 20, vx: -10, vy: -90, r: 1.6 + Math.random() * 2, c: '#d8f3ff', l: .9 }); }
    if (s.out && s.free > .2 && s.lid < 1) { const was = s.lid; s.lid = Math.min(1, s.lid + dt / .95); if (was < .55 && s.lid >= .55) for (const x of [118, 199, 280]) burst(s, x, FLOOR + 4, 6, 40, '#f0cf8c', 0); }
    return s.breaks.length || s.drops.length || s.call || s.out && s.lid < 1;
  },
  draw(s, c, { l, r }) {
    const t = s.t, gone = ORDER.slice(0, s.at), e = s.free * s.free * (3 - 2 * s.free), up = Math.sin(e * Math.PI);
    // light from the surface, and the sea floor
    rays(c, t, l, r);
    const ground = new Path2D(); ground.moveTo(l - 8, 190); for (let x = l - 8; x <= r + 14; x += 6) ground.lineTo(x, FLOOR + 3 + 3 * Math.sin(x * .021 + 1) + 1.4 * Math.sin(x * .06)); ground.lineTo(r + 14, 190); put(c, ground, shade(c, 0, FLOOR, 0, 172, '#f0cf8c', '#cf9f58', '#b17f3e'), '#8a5a26', 2.2);
    for (let i = 0; i < 24; i++) dot(c, l + rnd(i) * (r - l), FLOOR + 11 + rnd(i + 9) * 14, .8 + rnd(i + 3) * .8, 'rgba(120,74,30,.45)');
    for (const [x, h, k] of [[42, 58, 0], [58, 40, 1], [346, 48, 2], [362, 66, 3]]) { const q = new Path2D(), sway = y => Math.sin(t * .9 + k * 1.3 + y * .035) * y * .1; q.moveTo(x - 4.5, FLOOR + 7); for (let y = 0; y <= h; y += 6) q.lineTo(x - 4.5 * (1 - y / h) + sway(y) + 2.4 * Math.sin(y * .32), FLOOR + 7 - y); for (let y = h; y >= 0; y -= 6) q.lineTo(x + 5 * (1 - y / h) + sway(y) + 2.4 * Math.sin(y * .32), FLOOR + 7 - y); put(c, q, shade(c, x - 6, 0, x + 6, 0, '#74d48c', '#2f9c5c', '#1f7343'), '#12482b', 2); }
    c.fillStyle = 'rgba(90,50,16,.3)'; c.beginPath(); c.ellipse(204, FLOOR + 9, 116, 6.5, 0, 0, 7); c.fill();
    // the back of the cage, dark behind its guest
    const inner = c.createLinearGradient(0, TOP, 0, FLOOR); inner.addColorStop(0, 'rgba(6,26,44,' + .42 * (1 - s.at / 10) + ')'); inner.addColorStop(1, 'rgba(6,26,44,' + .18 * (1 - s.at / 10) + ')'); c.fillStyle = inner; c.fillRect(199 - 94, TOP + 8, 188, FLOOR - TOP - 12);
    // what fell lies in the sand
    gone.forEach((i, n) => { if (s.breaks.some(b => b.i === i)) return; const x = bx(i) + (rnd(i + 3) - .5) * 26, y = FLOOR + 12 + rnd(i) * 7; half(c, x, y, 1.45 + rnd(i + 5) * .3, 21 + rnd(i) * 8, true); });
    if (!s.out || s.free < .02) { if (s.at < 10 || !s.out) horse(c, 193, 86 + 2 * Math.sin(t * 1.3), .9, t, s.joy, s.look, 0); }
    plate(c, FLOOR - 6, 206, 13);
    for (let i = 0; i < 10; i++) { const x = bx(i), b = s.breaks.find(q => q.i === i); if (!gone.includes(i)) { bar(c, x, s.call ? 3 * Math.sin(s.call * 26) * s.call : 0, 0); continue; }
      const low = 9 + rnd(i + 2) * 5, dir = rnd(i + 8) < .5 ? -1 : 1; if (b && b.t < .26) { bar(c, x, dir * 26 * sm(0, .26, b.t), sm(.08, .2, b.t)); continue; } half(c, x, FLOOR - 4, dir * .2, low, false);
      if (b) { const p = b.t - .26, y = Math.min(FLOOR + 12, 62 + 360 * p * p), land = y > FLOOR + 11; c.globalAlpha = 1; half(c, x + dir * Math.min(1, p / .5) * 13, y - 10, dir * Math.min(1.45, p * 5), 44 - (land ? 14 * sm(.5, 1.3, p) : 0), true); } }
    // nothing holds the lid when the last bar is gone and the guest is out: it comes down, bounces once and lies on what is left
    const q = cl(s.lid / .55), hop = s.lid > .55 ? Math.sin((s.lid - .55) / .45 * Math.PI) * 5 * (1 - s.lid * .5) : 0; c.save(); c.translate(199, TOP + (FLOOR - TOP - 21) * q * q - hop); c.rotate(-.075 * q); c.translate(-199, -TOP);
    for (let i = 0; i < 10; i++) { const b = s.breaks.find(q => q.i === i); if (gone.includes(i) && !(b && b.t < .26)) half(c, bx(i), TOP + 6, (rnd(i + 8) < .5 ? -1 : 1) * .16, 11 + rnd(i + 1) * 5, true); }
    rr(c, 193, TOP - 15, 12, 14, 6); c.lineWidth = 6.4; c.strokeStyle = IRON; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#a9c0cd'; c.stroke(); plate(c, TOP - 5, 206, 13); c.restore();
    if (s.out && s.free >= .02) horse(c, 193 + e * 142 + 20 * Math.sin((s.glee || 0) * .9), 86 - up * 38 + 2.4 * Math.sin(t * 1.3) - e * 10 - 12 * Math.sin((s.glee || 0) * 1.45) ** 2, mix(.9, 1.06, e), t, 1, -.5 * e, up);
    drops(s);
  },
});
}

// ---------- Load the Raft: the left of the board loads the left side, the right the right. A side that is too heavy dips, and the next crate slides off ----------
{
const GO = 3.3, Z = 21, HALF = 122, WATER = 117, DECK = 104;
const slot = (sd, i) => [sd * (17 + i % 4 * Z + Z / 2), -Z / 2 - (i / 4 | 0) * Z];
function crate(c, x, y, a, k, kind) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); const h = Z / 2 - .6;
  rr(c, -h, -h, h * 2, h * 2, 2.6); c.fillStyle = shade(c, -h, -h, h, h, ...kind ? ['#f3c67e', '#d9994f', '#b06f33'] : ['#ffd998', '#e8ab5c', '#bd7c3b']); c.fill();
  c.lineWidth = 1.2; c.strokeStyle = 'rgba(96,50,20,.6)'; c.beginPath(); for (const q of [-3.4, 3.4]) { c.moveTo(-h, q); c.lineTo(h, q); } c.stroke();
  put(c, kind ? `M${-h + 3} ${h - 3}L${h - 3} ${-h + 3}` : `M${-h + 3} ${-h + 3}L${h - 3} ${h - 3}`, null, '#8a4f24', 5); put(c, kind ? `M${-h + 3} ${h - 3}L${h - 3} ${-h + 3}` : `M${-h + 3} ${-h + 3}L${h - 3} ${h - 3}`, null, '#efbb70', 2.8);
  rr(c, -h + 1.5, -h + 1.5, h * 2 - 3, h * 2 - 3, 1.4); c.lineWidth = 3; c.strokeStyle = kind ? '#d09047' : '#e2a457'; c.stroke(); c.beginPath(); c.moveTo(-h + 1.4, h - 2); c.lineTo(-h + 1.4, -h + 1.4); c.lineTo(h - 2, -h + 1.4); c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,246,214,.85)'; c.stroke();
  rr(c, -h, -h, h * 2, h * 2, 2.6); c.lineWidth = 2; c.strokeStyle = WOOD; c.stroke(); for (const u of [-1, 1]) for (const v of [-1, 1]) dot(c, u * (h - 2.1), v * (h - 2.1), .8, '#6a3818'); c.restore();
}
function hoist(c, t, sail) {   // the sail comes down from its yard and fills with wind
  if (sail < .01) return; const w = 47, y0 = -90, y1 = mix(-84, -30, sail), b = (5 + 2.5 * Math.sin(t * 1.9)) * sail, d = `M${-w} ${y0}Q0 ${y0 + 3} ${w} ${y0}Q${w + 5 + b} ${(y0 + y1) / 2} ${w - 3} ${y1}Q0 ${y1 + 5 + b} ${3 - w} ${y1}Q${-w + 7 + b} ${(y0 + y1) / 2} ${-w} ${y0}Z`, p = new Path2D(d);
  put(c, p, shade(c, -w, y0, w, y1, '#fffdf4', '#fbeccb', '#dcb987')); c.save(); c.clip(p); for (const x of [-27, 0, 27]) put(c, `M${x} ${y0}Q${x + 6 + b} ${(y0 + y1) / 2} ${x} ${y1 + 12}`, null, 'rgba(226,84,60,.82)', 11); c.fillStyle = shade(c, -w, 0, w, 0, 'rgba(255,255,255,.28)', 'rgba(255,255,255,0)', 'rgba(110,50,30,.26)'); c.fillRect(-60, y0 - 4, 120, 80); c.restore(); put(c, p, null, WOOD, 2.3);
  rr(c, -w - 5, y0 - 4, w * 2 + 10, 5.6, 2.8); c.fillStyle = shade(c, 0, y0 - 4, 0, y0 + 2, '#e0a25f', '#8a4f24'); c.fill(); c.lineWidth = 2; c.strokeStyle = WOOD; c.stroke();
}
function raft(c, t, ghosts) {   // its deck is the line y = 0
  // the mast parts left from right
  put(c, 'M-3.200 2L-2.200 -93H2.200L3.200 2Z', shade(c, -3, 0, 3, 0, '#e0a25f', '#a8683a', '#6a3a1c'), WOOD, 2);
  const f = Math.sin(t * 3.1) * 2.6; put(c, `M0 -101Q9 ${-105 + f} 21 ${-97 + f}Q11 ${-94 + f} 0 -91Z`, shade(c, 0, -100, 20, -94, '#ff8f74', '#e0503c'), '#7a1f1a', 1.8); dot(c, 0, -102, 2.2, '#ffe07a', WOOD, 1.6);
  // the logs lie side by side, tied with rope
  for (const [y, h] of [[6.5, 9], [0, 8]]) { rr(c, -HALF + y * .5, y, HALF * 2 - y, h, 4); c.fillStyle = shade(c, 0, y, 0, y + h, '#dc9a58', '#a8683a', '#6f3f1f'); c.fill(); c.lineWidth = 2.2; c.strokeStyle = WOOD; c.stroke(); c.fillStyle = 'rgba(255,232,186,.5)'; rr(c, -HALF + 9, y + 1.6, HALF * 2 - 18, 1.3, .6); c.fill(); }
  for (const s of [-1, 1]) { for (const [y, r] of [[4, 4.6], [11, 4.6]]) { c.beginPath(); c.ellipse(s * (HALF - 2), y, r * .72, r, 0, 0, 7); c.fillStyle = '#f0c184'; c.fill(); c.lineWidth = 1.9; c.strokeStyle = WOOD; c.stroke(); c.beginPath(); c.ellipse(s * (HALF - 2), y, r * .3, r * .48, 0, 0, 7); c.lineWidth = 1; c.strokeStyle = '#a8683a'; c.stroke(); }
    for (const x of [22, 88]) { for (const d of [-2.6, 2.6]) put(c, `M${s * x + d} -.6Q${s * x + d + 1.500} 8 ${s * x + d} 15.500`, null, WOOD, 4.2); for (const d of [-2.6, 2.6]) put(c, `M${s * x + d} 0Q${s * x + d + 1.500} 8 ${s * x + d} 15`, null, '#ecd6a2', 2.2); } }
  if (ghosts) { c.setLineDash([3.5, 3.5]); c.lineWidth = 1.3; c.strokeStyle = 'rgba(255,255,255,.5)'; for (const [sd, n, all] of ghosts) for (let i = n; i < all; i++) { const [x, y] = slot(sd, i); rr(c, x - Z / 2 + 1.5, y - Z / 2 + 1.5, Z - 3, Z - 3, 2.5); c.fillStyle = 'rgba(8,40,62,.2)'; c.fill(); c.stroke(); } c.setLineDash([]); }
}
const splash = (s, x, n = 16) => { burst(s, x, WATER, n, 95, 0, 0); s.rings.push({ x, t: 0 }); };
Scenes.add('raft', {
  box: [398, 168, 0],
  start: o => ({ n: o.n, l: 0, r: 0, ang: 0, va: 0, sink: 0, vs: 0, fly: [], swim: [], rings: [], drops: [], sail: 0, go: 0, off: false }),
  set(s, d) { s.l = d.l; s.r = d.r; s.fly = []; s.swim = []; s.rings = []; s.drops = []; s.ang = (s.r - s.l) * .036; s.va = s.vs = 0; s.sink = (s.l + s.r) * .27; s.off = s.l + s.r >= s.n * 2; s.sail = +s.off; s.go = 0; },
  spot: (s, i, ev) => [199 + slot(ev?.side === 'l' ? -1 : 1, i)[0], 22],
  act: {
    load(s, e) { s.fly.push({ sd: e.side === 'l' ? -1 : 1, at: e.at, ok: e.ok, t: 0 }); if (e.ok) s[e.side]++; return 420; },
    call(s) { s.va += .5; return 600; },
  },
  won(s) { s.off = true; }, fin: s => s.go >= GO,
  goal(c) {
    put(c, 'M50 6V70', null, WOOD, 7); const sail = 'M20 10H80Q88 32 78 54H22Q32 32 20 10Z'; put(c, sail, '#fff4dc'); c.save(); c.clip(new Path2D(sail)); for (const x of [31, 53, 75]) put(c, `M${x} 6Q${x + 7} 32 ${x} 58`, null, '#ef7b62', 10); c.restore(); put(c, sail, null, WOOD, 5);
    for (const x of [21, 59]) { rr(c, x, 47, 21, 21, 3); c.fillStyle = shade(c, x, 47, x + 21, 68, '#f0b56e', '#c07c3c'); c.fill(); c.lineWidth = 4.5; c.strokeStyle = WOOD; c.stroke(); put(c, `M${x + 4} 64L${x + 17} 51`, null, WOOD, 3.5); }
    rr(c, 7, 68, 86, 11, 5); c.fillStyle = '#c98848'; c.fill(); c.lineWidth = 5; c.strokeStyle = WOOD; c.stroke(); put(c, 'M2 84Q14 75 26 82T50 82T74 82T98 82V91Q86 97 74 92T50 93T26 93T2 92Z', shade(c, 0, 80, 0, 96, '#7fd2fb', '#2a80c8'), '#0f4372', 4);
  },
  icon(c, done) {
    if (done === 'foe') {   // the heavy side dips, and a crate slides off
      c.translate(50, 50); c.scale(.93, .93); c.translate(-51, -48);
      c.save(); c.translate(62, 50); c.rotate(-.3); c.scale(.62, .8); for (const [y, h] of [[8, 11], [0, 10]]) { rr(c, -78, y, 140, h, 5); c.fillStyle = shade(c, 0, y, 0, y + h, '#dc9a58', '#a8683a', '#6f3f1f'); c.fill(); c.lineWidth = 3.4; c.strokeStyle = WOOD; c.stroke(); } c.restore();
      c.save(); c.translate(62, 50); c.rotate(-.3); crate(c, -6, -14, 0, 1.3, 0); crate(c, 22, -14, 0, 1.3, 1); c.restore(); crate(c, 19, 52, -.75, 1.45, 1);
      put(c, 'M2 80Q14 72 26 79T50 79T74 79T98 79V89Q86 95 74 90T50 91T26 91T2 90Z', shade(c, 0, 76, 0, 94, '#6cc8f7', '#1d6fb4'), '#0f4372', 2.6); for (const [x, y, r] of [[5, 68, 3], [35, 71, 2.6], [1.5, 57, 2], [40, 62, 2]]) dot(c, x + 2, y, r, '#e2f7ff', '#0f4372', 1.4); return;
    }
    c.save(); c.translate(50, 70); c.scale(.46, done ? .48 : .56); c.lineWidth = 4; const n = done ? 8 : 0; c.save(); c.scale(.84, 1); raft(c, 1); c.restore(); c.restore();
    for (const sd of [-1, 1]) for (let i = 0; i < (done ? 3 : 1); i++) { const x = 50 + sd * (done ? [15, 35, 25][i] : 24), y = done ? 60 - [0, 0, 19][i] : 55; crate(c, x, y, 0, done ? .92 : 1.4, i % 2); }
    if (done) { c.save(); c.translate(50, 70); c.scale(.6, .68); hoist(c, 1, 1); c.restore(); }
    put(c, 'M2 86Q14 78 26 85T50 85T74 85T98 85V93Q86 98 74 93T50 94T26 94T2 93Z', shade(c, 0, 80, 0, 96, '#6cc8f7', '#1d6fb4'), '#0f4372', 2.6); put(c, 'M6 84Q15 79 26 85.500T50 85.500T74 85.500T94 85', null, '#e2f7ff', 2.2);
  },
  step(s, dt) {
    s.t += dt; fall(s, dt, WATER + 6);
    const down = (k, o) => s[k] - s.fly.filter(f => f.ok && f.sd === o && f.t < .4).length, L = down('l', -1), R = down('r', 1), extra = s.fly.reduce((q, f) => q + (!f.ok && f.t > .4 && f.t < 1.02 ? f.sd * .045 : 0), 0);
    // the water carries it: it dips, comes back and settles
    for (let i = 0; i < 2; i++) { const h = dt / 2; s.va += ((R - L) * .036 + extra - s.ang) * 62 * h - s.va * 4.6 * h; s.ang += s.va * h; s.vs += ((L + R) * .27 - s.sink) * 70 * h - s.vs * 5.5 * h; s.sink += s.vs * h; }
    for (const f of s.fly) { const was = f.t; f.t += dt; if (was < .4 && f.t >= .4) { s.va += f.sd * (f.ok ? .1 : .2); s.vs += 16; } if (!f.ok && was < 1.32 && f.t >= 1.32) { splash(s, 199 + f.sd * 153); s.swim.push({ x: 199 + f.sd * 153, sd: f.sd, t: 0, k: f.at % 2 }); } }
    s.fly = s.fly.filter(f => f.t < (f.ok ? .62 : 1.32)); for (const q of s.swim) q.t += dt; s.swim = s.swim.filter(q => q.t < 3.4); for (const q of s.rings) q.t += dt; s.rings = s.rings.filter(q => q.t < 1);
    if (s.go >= GO) s.far = (s.far || 0) + dt; if (s.off) { s.sail = near(s.sail, 1, dt, 2.6); s.go = Math.min(GO, s.go + dt); if (s.go < GO && Math.random() < dt * 16 * sm(.4, 1.4, s.go)) s.drops.push({ x: s.stern, y: WATER + 2, vx: -20 - Math.random() * 40, vy: -20 - Math.random() * 45, r: 1.4 + Math.random() * 2.2, c: '#e2f7ff', l: .9 }); }
    return s.fly.length || s.swim.length || s.drops.length || Math.abs(s.va) > .03 || s.off && s.go < GO;
  },
  draw(s, c, { l, r }) {
    const t = s.t, bob = 1.5 * Math.sin(t * 1.25), go = s.off ? (r - 199 + HALF + 24) * (s.go / GO) ** 2.4 : 0; s.stern = 199 + go - HALF;   // loaded, it sails away, past the edge of the screen
    // far away: the bay in the evening haze, and the lighthouse that comes next
    const g = c.createLinearGradient(0, 20, 0, 92); g.addColorStop(0, 'rgba(255,226,170,0)'); g.addColorStop(1, 'rgba(255,226,170,.3)'); c.fillStyle = g; c.fillRect(l, 20, r - l, 72);
    put(c, `M${r - 62} 92Q${r - 54} 80 ${r - 42} 79Q${r - 30} 70 ${r - 16} 78Q${r - 4} 78 ${r + 6} 84V94H${r - 62}Z`, 'rgba(34,82,104,.75)'); put(c, `M${r - 35} 76L${r - 33} 52H${r - 26}L${r - 24} 76ZM${r - 34} 51V45H${r - 25}V51ZM${r - 36} 45L${r - 29.5} 39L${r - 23} 45Z`, 'rgba(34,82,104,.85)'); put(c, `M${l - 6} 94V82Q${l + 12} 74 ${l + 26} 81Q${l + 40} 82 ${l + 52} 94Z`, 'rgba(34,82,104,.6)');
    // outside it turns for the lighthouse and goes by far away, small on the edge of the sea
    if (s.go >= GO) { c.save(); c.translate(mix(r + 34, l - 34, (s.far || 0) % 16 / 16), 91.5 + .5 * Math.sin(t * 1.3)); c.scale(-.2, .2); c.rotate(.02 * Math.sin(t)); for (const sd of [-1, 1]) for (let i = 0; i < s.n; i++) crate(c, ...slot(sd, i), 0, 1, (i + (i / 4 | 0) + (sd > 0)) % 2); raft(c, t); hoist(c, t, 1); c.restore(); const y = 48, x = r - 29.5, g = c.createRadialGradient(x, y, 1, x, y, 16); g.addColorStop(0, `rgba(255,232,150,${.75 + .2 * Math.sin(t * 1.7)})`); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g; c.fillRect(x - 16, y - 16, 32, 32); }
    sea(c, 92, t * .7, l, r, 172, .6, ['#5fb6d8', '#2a7fae'], 'rgba(226,247,255,.6)'); for (let i = 0; i < 14; i++) { const x = l + (rnd(i) * (r - l) + t * (2 + rnd(i + 7) * 3)) % (r - l); c.globalAlpha = .35; c.fillStyle = '#e2f7ff'; rr(c, x, 97 + rnd(i + 2) * 14, 7 + rnd(i + 4) * 12, 1.2, .6); c.fill(); } c.globalAlpha = 1;
    // a crate that slid off floats a little, then it drifts away
    const adrift = q => { const y = WATER + 1 + 13 * Math.exp(-q.t * 3) * Math.cos(q.t * 7) + 1.6 * Math.sin(q.t * 3) + 34 * sm(2.2, 3.4, q.t); crate(c, q.x + q.sd * q.t * 7, y, q.sd * .4 + .16 * Math.sin(q.t * 3.4), .96, q.k); }; s.swim.forEach(adrift);
    c.save(); c.translate(199 + go, DECK + s.sink + bob); c.rotate(s.ang + .011 * Math.sin(t * .9) + .006 * Math.sin(t * 1.7));
    c.fillStyle = 'rgba(8,40,70,.35)'; c.beginPath(); c.ellipse(0, 17, HALF + 4, 5, 0, 0, 7); c.fill();
    raft(c, t, [[-1, s.l, s.n], [1, s.r, s.n]]);
    for (const [sd, n] of [[-1, s.l], [1, s.r]]) for (let i = 0; i < n; i++) if (!s.fly.some(f => f.ok && f.sd === sd && f.at === i)) { const [x, y] = slot(sd, i); crate(c, x, y, 0, 1, (i + (i / 4 | 0) + (sd > 0)) % 2); }
    for (const f of s.fly) {
      const [x, y] = slot(f.sd, f.at), kind = (f.at + (f.at / 4 | 0) + (f.sd > 0)) % 2, d = cl(f.t / .4), y0 = -88 - s.sink;
      if (f.t < .4) crate(c, x, mix(y0, y, d * d), 0, .3 + .7 * sm(0, .45, d), kind);
      else if (f.ok) { const q = 1 - (f.t - .4) / .22; c.save(); c.translate(x, y + Z / 2); c.scale(1 + .1 * q * Math.sin(q * 6), 1 - .12 * q * Math.sin(q * 6)); crate(c, 0, -Z / 2, 0, 1, kind); c.restore(); }
      else { const p = f.t - .4, end = HALF + 4, slide = Math.abs(x) + 210 * Math.max(0, p - .1) ** 2 + 40 * Math.max(0, p - .1), over = Math.max(0, p - .62), px = Math.min(slide, 160); crate(c, f.sd * px, y + 330 * over * over + 60 * over, f.sd * Math.min(1.5, Math.max(0, slide - end + 16) * .035), 1, kind); }
    }
    hoist(c, t, s.sail); c.restore();
    sea(c, WATER, t, l, r, 172, .9, ['rgba(62,160,214,.86)', 'rgba(24,96,152,.96)'], '#e2f7ff');
    for (const q of s.rings) { c.globalAlpha = .8 * (1 - q.t); c.lineWidth = 2; c.strokeStyle = '#e2f7ff'; c.beginPath(); c.ellipse(q.x, WATER + 4, 8 + 38 * out(q.t), 2 + 5 * out(q.t), 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
    for (let i = 0; i < 12; i++) { const x = l + (rnd(i + 60) * (r - l) + t * (5 + rnd(i) * 5)) % (r - l); c.globalAlpha = .4; c.fillStyle = '#e2f7ff'; rr(c, x, 126 + rnd(i + 21) * 24, 9 + rnd(i + 4) * 15, 1.5, .7); c.fill(); } c.globalAlpha = 1;
    drops(s);
  },
});
}

// ---------- Stone Steps: planks lead on, stones lead up. The keeper carries his light along what is built, and at the top it lights the tower ----------
{
const X0 = 58, Y0 = 131, RISE = 9.5, PLANK = 25.5, STONE = 12.5;
// where every step lies: [left, top before it, how wide, 'h' or 'v']
const way = seq => { let x = X0, y = Y0; return seq.map(d => { const q = { x, y, w: d === 'h' ? PLANK : STONE, d }; x += q.w; if (d === 'v') y -= RISE; q.to = y; return q; }); };
const feet = (s, i) => i < 1 ? [X0 - 14, Y0] : [s.way[i - 1].x + s.way[i - 1].w - 5, s.way[i - 1].to];
function plank(c, q, a, k) {   // a: how much of it is there; it comes down on its two legs
  const y = q.y - 26 * (1 - k); c.globalAlpha = a; for (const x of [q.x + 5, q.x + q.w - 5]) put(c, `M${x - 2} ${y + 3}V${q.y + 13}H${x + 2}V${y + 3}Z`, shade(c, x - 2, 0, x + 2, 0, '#c98a4c', '#7a4522'), WOOD, 1.6);
  rr(c, q.x - .6, y - 1, q.w + 1.2, 6.2, 1.8); c.fillStyle = shade(c, 0, y - 1, 0, y + 5, '#ffd796', '#d89a52', '#a8683a'); c.fill(); c.lineWidth = 1.9; c.strokeStyle = WOOD; c.stroke(); c.lineWidth = 1; c.strokeStyle = 'rgba(96,50,20,.5)'; c.beginPath(); c.moveTo(q.x + q.w * .36, y); c.lineTo(q.x + q.w * .36, y + 4.6); c.moveTo(q.x + q.w * .7, y); c.lineTo(q.x + q.w * .7, y + 4.6); c.stroke(); c.globalAlpha = 1;
}
function stone(c, q, a, k) {   // it rises out of the rock
  const y = q.to + (RISE + 8) * (1 - k), h = q.y + 11 - y; c.save(); c.beginPath(); c.rect(q.x - 4, q.to - 6, q.w + 8, q.y + 12 - q.to + 4); c.clip(); c.globalAlpha = a; rr(c, q.x - .4, y - 1, q.w + .8, h, 2.6); c.fillStyle = shade(c, q.x, y, q.x + q.w, y + h, '#f1ead9', '#c5bba8', '#8d8478'); c.fill(); c.lineWidth = 1.9; c.strokeStyle = '#3b3430'; c.stroke(); c.lineWidth = 1.3; c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(q.x + 2.4, y + 1.2); c.lineTo(q.x + q.w - 3, y + 1.2); c.stroke(); c.strokeStyle = 'rgba(59,52,48,.35)'; c.beginPath(); c.moveTo(q.x + 3, y + 9.5); c.lineTo(q.x + q.w - 4, y + 9); c.stroke(); c.restore(); c.globalAlpha = 1;
}
function keeper(c, x, y, t, going, joy, face = 1) {   // a small crab in oilskins with a lamp
  const L = '#7a2712', hop = going ? Math.abs(Math.sin(t * 13)) * 1.6 : 0; c.save(); c.translate(x, y - hop); c.scale(face * 1.22, 1.22);
  for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const w = going ? Math.sin(t * 13 + i * 2 + d) * 1.7 : 0; put(c, `M${d * 3.5} -4Q${d * (7.5 + i * 2)} ${-5 + i} ${d * (7 + i * 2.2) + w} ${hop}`, null, L, 2); }
  c.beginPath(); c.ellipse(0, -7.4, 8, 6.2, 0, 0, 7); c.fillStyle = ball(c, 0, -8, 8, '#ffb27a', '#f47b42', '#c94e22'); c.fill(); c.lineWidth = 1.9; c.strokeStyle = L; c.stroke();
  for (const d of [-1, 1]) { dot(c, d * 3 + .6, -9, 2.5, '#fff', L, 1.2); dot(c, d * 3 + 1.2, -8.8, 1.2, '#2a1a3a'); } put(c, joy ? 'M-1.500 -4.800Q1 -2.400 3.800 -4.800' : 'M-1 -4.300Q1.200 -3.700 3.200 -4.500', null, L, 1.4);
  put(c, 'M-9 -11.500Q0 -14.500 9 -11.500Q7 -14 5.500 -14.500Q5 -19.500 0 -19.500T-5.500 -14.500Q-8 -14 -9 -11.500Z', shade(c, -8, -20, 8, -11, '#fff0a0', '#ffd23e', '#d9962a'), '#7a4a10', 1.7);
  // the lamp hangs on his claw and swings
  put(c, 'M7 -7Q12 -8 12.500 -13', null, L, 2.6); c.translate(12.5, -13); c.rotate(.16 * Math.sin(t * 2.6) + (going ? .16 * Math.sin(t * 13) : 0)); const g = c.createRadialGradient(0, 6, 1, 0, 6, 15); g.addColorStop(0, 'rgba(255,220,120,.85)'); g.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = g; c.fillRect(-15, -9, 30, 30); rr(c, -2.7, 2, 5.4, 7.4, 1.5); c.fillStyle = '#ffe58a'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = IRON; c.stroke(); put(c, 'M-3.400 2.200L0 -1L3.400 2.200Z', '#4b6272', IRON, 1.2); c.restore();
}
function tower(c, x, y, k, on, t) {   // its foot stands at x, y
  c.save(); c.translate(x, y); c.scale(k, k);
  const wall = new Path2D('M-15 1L-10.500 -45H10.500L15 1Z'); put(c, wall, '#fff'); c.save(); c.clip(wall); c.fillStyle = shade(c, -14, 0, 14, 0, '#fffaf0', '#efe3d2', '#b9a99c'); c.fillRect(-20, -50, 40, 60); c.fillStyle = shade(c, -14, 0, 14, 0, '#ff7f66', '#e0503c', '#a02f2a'); for (const q of [-38, -16]) { c.beginPath(); c.moveTo(-20, q); c.lineTo(20, q - 3); c.lineTo(20, q + 7); c.lineTo(-20, q + 10); c.fill(); } c.restore(); put(c, wall, null, '#4a1c1c', 2.4);
  put(c, 'M-4.500 1V-9Q0 -14.500 4.500 -9V1Z', on > .5 ? '#ffd673' : '#5a3420', '#3a1a12', 1.9); rr(c, -2.2, -29, 4.4, 6.5, 2); c.fillStyle = on > .3 ? '#ffe27a' : '#37556b'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#4a1c1c'; c.stroke();
  rr(c, -13.5, -49, 27, 5, 2); c.fillStyle = shade(c, -13, 0, 13, 0, '#7f99a9', '#3e5564'); c.fill(); c.lineWidth = 2; c.strokeStyle = IRON; c.stroke();
  rr(c, -7.5, -62, 15, 13, 1.5); c.fillStyle = on > .02 ? `rgb(${mix(60, 255, on)},${mix(92, 226, on)},${mix(114, 120, on)})` : shade(c, -7, -62, 7, -49, '#6f93a8', '#2b4657'); c.fill(); c.lineWidth = 2; c.stroke(); put(c, 'M0 -62V-49', null, IRON, 1.4); put(c, 'M-10.500 -61.500Q-8 -70 0 -72Q8 -70 10.500 -61.500Z', shade(c, -10, -72, 10, -62, '#ff8f74', '#c93f32'), '#4a1c1c', 2.1); dot(c, 0, -73, 1.8, '#ffe07a', '#4a1c1c', 1.2); c.restore();
}
const beam = (c, x, y, a, on, len) => { const g = c.createRadialGradient(x, y, 2, x, y, len); g.addColorStop(0, `rgba(255,238,170,${.42 * on})`); g.addColorStop(1, 'rgba(255,238,170,0)'); c.fillStyle = g; for (const d of [0, Math.PI]) for (const w of [.17, .11, .055]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a + d - w) * len, y + Math.sin(a + d - w) * len); c.lineTo(x + Math.cos(a + d + w) * len, y + Math.sin(a + d + w) * len); c.fill(); } };
Scenes.add('steps', {
  box: [398, 168, 0],
  start: () => ({ seq: [], at: 0, way: [], pop: [], pos: 0, on: 0, turn: 0, drops: [], done: false, call: 0 }),
  set(s, d) { s.seq = [...d.seq]; s.way = way(s.seq); s.at = d.at; s.pop = s.seq.map((_, i) => +(i < d.at)); s.done = d.at >= s.seq.length; s.pos = s.done ? s.at + 1 : s.at; s.on = +s.done; s.drops = []; },
  spot: (s, i = s.at) => { const q = s.way[Math.min(i, s.way.length - 1)]; return [q.x + q.w / 2, q.y - 6]; },
  act: { step(s) { if (s.at < s.way.length) s.pop[s.at++] = .001; s.done = s.at >= s.way.length; return 420; }, call(s) { s.call = 1; return 1100; } },
  won(s) { s.done = true; }, fin: s => s.on > .97 && s.pos >= s.at + 1,
  goal(c) { for (const d of [-1, 1]) put(c, `M${50 + d * 14} 27L${50 + d * 47} 14V42Z`, '#ffe99c'); put(c, 'M15 95Q20 83 36 83H64Q80 83 85 95Z', '#8f867a', '#3b3430', 5);
    const t = 'M38 40H62L68 86H32Z'; put(c, t, '#ffffff'); c.save(); c.clip(new Path2D(t)); c.fillStyle = '#e8543e'; c.fillRect(20, 40, 60, 13); c.fillRect(20, 67, 60, 13); c.restore(); put(c, t, null, '#4a2430', 5); rr(c, 39, 22, 22, 18, 2); c.fillStyle = '#ffe27a'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#4a2430'; c.stroke(); put(c, 'M33 23L50 5L67 23Z', '#e8543e', '#4a2430', 5); },
  icon(c, done) { if (done) { const g = c.createRadialGradient(50, 26, 3, 50, 26, 26); g.addColorStop(0, 'rgba(255,226,130,.95)'); g.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = g; c.fillRect(0, 0, 100, 100); beam(c, 50, 23, -.12, 1, 49); beam(c, 50, 23, -.12, 1, 49); } put(c, 'M14 94Q18 82 32 82Q50 76 70 82Q84 84 88 94Z', shade(c, 0, 78, 0, 94, '#a89f92', '#6d655c'), '#3b3430', 3); tower(c, 50, 84, 1.06, done ? 1 : 0, 0); },
  step(s, dt) {
    s.t += dt; fall(s, dt, 150); let busy = false; s.call = Math.max(0, s.call - dt / 1.3);
    s.pop = s.pop.map((v, i) => { if (v <= 0 || v >= 1) return v; const w = Math.min(1, v + dt / .36); busy = true; if (v < .7 && w >= .7) { const q = s.way[i]; burst(s, q.x + q.w / 2, q.d === 'h' ? q.y + 6 : q.to + 6, 5, 36, i % 2 ? '#f0e2c0' : '#d8c8a4', 0); } return w; });
    // the keeper follows as soon as it holds, and at the end he goes inside
    const free = s.pop.findIndex(v => v < 1), to = s.done && free < 0 ? s.at + 1 : Math.min(s.at, free < 0 ? s.at : free); if (s.pos < to) { s.pos = Math.min(to, s.pos + dt * 3.1); busy = true; } s.going = s.pos < to;
    if (s.done && s.pos >= s.at + 1) { s.on = near(s.on, 1, dt, 3); s.turn += dt; busy = true; } return busy || s.drops.length || s.call;
  },
  air: s => .85 - .2 * s.on,
  draw(s, c, { l, r, top, sky }) {
    if (!s.way.length) return; const t = s.t, n = s.way.length, end = s.way.at(-1), ex = end.x + end.w, ey = end.to, TX = ex + 25;
    c.fillStyle = shade(c, 0, top, 0, 136, 'rgba(120,130,190,0)', 'rgba(120,130,190,.3)'); c.fillRect(l, top, r - l, 136 - top);
    for (let i = 0; i < 28; i++) { c.globalAlpha = .25 + .5 * (.5 + .5 * Math.sin(t * (.7 + rnd(i + 9)) + i * 2.1)); dot(c, l + rnd(i) * (r - l), sky + 4 + rnd(i + 30) * (58 - sky), .8 + rnd(i + 5) * .8, '#fff8dc'); } c.globalAlpha = 1;
    if (s.on > .02) { c.globalCompositeOperation = 'lighter'; beam(c, TX, ey - 49, .1 + .24 * Math.sin(s.turn * .8 - .4), s.on, 330); c.globalCompositeOperation = 'source-over'; }
    sea(c, 134, t * .8, l, r, 176, .8, ['#3a86b4', '#174e7e'], 'rgba(216,243,255,.7)');
    // the rock climbs as the steps do, a little below them
    const P = [[l - 6, 176], [l - 6, 139], [X0 - 34, 135], [X0 - 6, Y0 + 2.5]]; s.way.forEach((q, i) => { P.push([q.x + q.w * .5, (q.d === 'h' ? q.y + 9 : q.y + 2) + 2 * rnd(i + 3)]); }); P.push([ex, ey + 2.5], [ex + 50, ey + 2.5], [ex + 60, ey + 13], [ex + 57, ey + 30], [ex + 68, ey + 44], [ex + 72, 176]);
    const rock = new Path2D(); P.forEach((q, i) => i ? rock.lineTo(...q) : rock.moveTo(...q)); rock.closePath(); put(c, rock, shade(c, 60, 60, 240, 190, '#a99fa0', '#7d7480', '#544d62')); c.save(); c.clip(rock);
    // its faces, some to the light and some away from it, and a bright edge on top
    for (let i = 3; i < P.length - 3; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], u = rnd(i + 60) * 26 - 16, v = rnd(i + 61) * 26 - 16, h = 24 + rnd(i + 5) * 26; put(c, `M${ax} ${ay}L${bx} ${by}L${bx + v * .5} ${by + h}L${(ax + bx) / 2 + u} ${ay + h + 14}Z`, rnd(i + 12) < .5 ? 'rgba(255,236,220,.17)' : 'rgba(34,24,54,.16)'); }
    for (let i = 0; i < 9; i++) { const x = 96 + i * 29 + rnd(i) * 12, y = 128 + rnd(i + 40) * 14 - i * 3; put(c, `M${x} ${y}L${x + 9} ${y - 7}L${x + 22} ${y - 4}L${x + 27} ${y + 9}L${x + 10} ${y + 13}Z`, i % 2 ? 'rgba(255,236,220,.1)' : 'rgba(34,24,54,.15)'); }
    { const e = new Path2D(); P.slice(3, -4).forEach((q, i) => i ? e.lineTo(q[0], q[1] + 3) : e.moveTo(q[0], q[1] + 3)); put(c, e, null, 'rgba(255,240,226,.55)', 2.2); }
    c.fillStyle = shade(c, 0, 128, 0, 160, 'rgba(24,52,84,0)', 'rgba(24,52,84,.6)'); c.fillRect(l - 6, 120, 420, 60); c.restore(); put(c, rock, null, '#332b3a', 2.4);
    { const b = new Path2D(`M${l - 6} 137Q${X0 - 40} 127 ${X0 - 4} ${Y0 + 1}Q${X0 + 6} ${Y0 + 7} ${X0 + 2} 142Q${X0 - 30} 150 ${l - 6} 150Z`); put(c, b, shade(c, 0, 128, 0, 150, '#f6d79a', '#d3a561'), '#8a5a26', 2.1); }
    sea(c, 149, t, l, r, 178, .8, ['rgba(58,134,180,.92)', 'rgba(18,70,118,.96)'], '#d8f3ff');
    for (let i = 0; i < 7; i++) { const [x, y] = i < 4 ? [TX + 14 + i * 4.5, ey + 3] : [X0 - 44 + i * 5, 133 - i * .3], b = 1.4 * Math.sin(t * 1.5 + i * 1.7); put(c, `M${x - 1.6} ${y}Q${x - 1} ${y - 5} ${x + b - 1.5} ${y - 8 - rnd(i) * 4}Q${x + 1.6} ${y - 5} ${x + 1.8} ${y}Z`, i % 2 ? '#7cc07a' : '#4f9a63', '#1c4a34', 1.2); }
    tower(c, TX, ey + 3, .93, s.on, t);
    // what is still to build: only outlines; the next one glows, with its three pieces lying or standing
    c.setLineDash([3, 3]); s.way.forEach((q, i) => { if (i < s.at) return; const next = i === s.at; c.lineWidth = next ? 2.2 : 1.3; c.strokeStyle = next ? '#ffe27a' : 'rgba(255,255,255,.6)'; if (q.d === 'h') rr(c, q.x + 1.2, q.y - .6, q.w - 2.4, 6, 1.8); else rr(c, q.x + 1.2, q.to - .4, q.w - 2.4, RISE + 5, 2.4); c.fillStyle = next ? 'rgba(255,226,122,.3)' : 'rgba(20,18,48,.24)'; c.fill(); c.stroke(); }); c.setLineDash([]);
    s.way.forEach((q, i) => { const v = s.pop[i]; if (v <= 0) return; const k = v >= 1 ? 1 : 1 - (1 - spring(v, 2)) * .9; (q.d === 'h' ? plank : stone)(c, q, Math.min(1, v * 4), Math.max(0, k)); });
    if (s.pos < n + .98) { const i = Math.floor(s.pos), f = s.pos - i, a = feet(s, i), b = i >= n ? [TX, ey] : feet(s, i + 1), u = f * f * (3 - 2 * f); c.globalAlpha = 1 - sm(n + .7, n + .98, s.pos); keeper(c, mix(a[0], b[0], u), mix(a[1], b[1], sm(0, .55, f)) - Math.sin(f * Math.PI) * 4, t, s.going, s.going || s.done); c.globalAlpha = 1; }
    if (s.at < n) { const q = s.way[s.at], lie = q.d === 'h', w = lie ? 42 : 17, h = lie ? 17 : 42, [k, turn, dim] = sign(s, t), x = Math.max(q.x + q.w / 2, X0 + 14) + 4, y = q.to - (lie ? 36 : 27) - h / 2; c.save(); c.translate(x, y); c.scale(k, k); c.rotate(turn);
      const g = c.createRadialGradient(0, 0, 6, 0, 0, 36); g.addColorStop(0, 'rgba(255,226,122,.5)'); g.addColorStop(1, 'rgba(255,226,122,0)'); c.fillStyle = g; c.fillRect(-36, -36, 72, 72);
      rr(c, -w / 2, -h / 2, w, h, 8.5); c.fillStyle = 'rgba(12,30,60,.86)'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = dim ? '#b9c6d8' : '#ffe27a'; c.stroke(); for (const d of [-12, 0, 12]) dot(c, lie ? d : 0, lie ? 0 : d, 4.4, ball(c, lie ? d : 0, lie ? 0 : d, 4.6, ...(dim ? ['#eef3fa', '#b9c6d8', '#8495ae'] : ['#ffffff', '#ffeaa0', '#ffc94a']))); c.restore(); }
    drops(s);
  },
});
}

// the floor of the sea with a few weeds, and light that falls in from above
const seabed = (c, t, l, r, y, col, line, weeds, grains = 17) => {
  rays(c, t, l, r);
  for (const [x, h, k, a, b, d] of weeds) { const q = new Path2D(), sway = v => Math.sin(t * .9 + k * 1.3 + v * .035) * v * .1; q.moveTo(x - 4.5, y + 7); for (let v = 0; v <= h; v += 6) q.lineTo(x - 4.5 * (1 - v / h) + sway(v) + 2.4 * Math.sin(v * .32), y + 7 - v); for (let v = h; v >= 0; v -= 6) q.lineTo(x + 5 * (1 - v / h) + sway(v) + 2.4 * Math.sin(v * .32), y + 7 - v); put(c, q, shade(c, x - 6, 0, x + 6, 0, a, b), d, 2); }
  const ground = new Path2D(); ground.moveTo(l - 8, 190); for (let x = l - 8; x <= r + 14; x += 6) ground.lineTo(x, y + 3 * Math.sin(x * .021 + 1) + 1.4 * Math.sin(x * .06)); ground.lineTo(r + 14, 190); put(c, ground, shade(c, 0, y, 0, y + 32, ...col), line, 2.2);
  for (let i = 0; i < 24; i++) dot(c, l + rnd(i) * (r - l), y + 9 + rnd(i + 9) * grains, .8 + rnd(i + 3) * .8, 'rgba(90,50,70,.4)');
};
const REEF = [[34, 62, 0, '#7be0b8', '#2f9c88', '#12483f'], [52, 40, 1, '#7be0b8', '#2f9c88', '#12483f'], [350, 44, 2, '#7be0b8', '#2f9c88', '#12483f'], [367, 68, 3, '#7be0b8', '#2f9c88', '#12483f']], SAND = ['#f3cfa8', '#d39c7c', '#a86d66'];
const pearl = (c, x, y, r, a = 1) => { c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = ball(c, x, y, r, '#ffffff', '#fdeef6', '#d9b9dc', '#a78cc4'); c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#5b3f7c'; c.stroke(); dot(c, x - r * .36, y - r * .4, r * .22, '#fff'); c.globalAlpha = 1; };

// ---------- the ground of the tug of war. Who pulls stands on it as pictures of their own (beside.js); 36 wide, so that it is always as high as they are ----------
Scenes.add('tug', {
  box: [36, 130, 0], start: () => ({ drops: [] }), set() {}, spot: () => [18, 60], act: {}, step(s, dt) { s.t += dt; return false; },
  draw(s, c, { l, r }) { seabed(c, s.t, l, r, 107, ['#f3d08c', '#d9a75e', '#bd8848'], '#8a5520', [[-154, 40, 0, '#7be0b8', '#2f9c88', '#12483f'], [190, 46, 2, '#7be0b8', '#2f9c88', '#12483f']], 11); c.fillStyle = 'rgba(96,56,20,.3)'; for (const [x, w] of [[-114, 44], [150, 48]]) { c.beginPath(); c.ellipse(x, 117, w, 4.5, 0, 0, 7); c.fill(); } },
});

// ---------- Pearl Clam: one of each piece in front of its mouth, then it swallows them and makes a pearl ----------
{
const CX = 199, LIP = 97, FLOOR = 132, L = '#561d52', sx = i => CX + (i - 2) * 30, sy = i => LIP + 5.5 - Math.abs(i - 2) ** 2 * 2.1, bowl = i => [CX + (i - 1) * 104 + (i === 1 ? 0 : 0), i === 1 ? 147 : 141];
const fan = (c, up, h, w) => {   // one half of the shell: ribs that spread from the hinge
  const d = new Path2D(), n = 7; if (up) { d.moveTo(-w, 0); d.bezierCurveTo(-w - 3, -h * .5, -w * .5, -h * .99, 0, -h); d.bezierCurveTo(w * .5, -h * .99, w + 3, -h * .5, w, 0); for (let i = 0; i < n; i++) { const x0 = w - i * w * 2 / n, x1 = x0 - w * 2 / n; d.quadraticCurveTo((x0 + x1) / 2, 9, x1, 0); } }
  else { d.moveTo(-w, 0); for (let i = 0; i < n; i++) { const x0 = -w + i * w * 2 / n, x1 = x0 + w * 2 / n; d.quadraticCurveTo((x0 + x1) / 2, 10 - Math.abs(i - 3) * .5, x1, 0); } d.bezierCurveTo(w - 4, h * .72, w * .5, h, 0, h); d.bezierCurveTo(-w * .5, h, -w + 4, h * .72, -w, 0); }
  if (up) { const e = new Path2D(`M-17 ${-h + 3}Q-13 ${-h - 9} 0 ${-h - 9}T17 ${-h + 3}Z`); put(c, e, shade(c, -14, -h - 8, 14, -h, '#ffe3f0', '#d877b2'), L, 2.6); }
  d.closePath(); put(c, d, up ? shade(c, -w, -h, w * .6, 4, '#ffe3f0', '#f5a3cb', '#b9549b') : shade(c, -w, 0, w * .5, h, '#ffc4df', '#e07fb6', '#92408a')); c.save(); c.clip(d); c.lineWidth = 2; for (let i = 1; i < n; i++) { const x = -w + i * w * 2 / n; c.strokeStyle = 'rgba(110,34,96,.36)'; c.beginPath(); c.moveTo(x, up ? 6 : 0); c.quadraticCurveTo(x * .84, up ? -h * .6 : h * .6, x * .3, up ? -h : h); c.stroke(); c.strokeStyle = 'rgba(255,240,250,.5)'; c.beginPath(); c.moveTo(x + 2.4, up ? 6 : 0); c.quadraticCurveTo(x * .84 + 2.2, up ? -h * .6 : h * .6, x * .3 + 1, up ? -h : h); c.stroke(); } c.restore(); put(c, d, null, L, 2.8);
};
function clam(c, t, open, joy, look, wob = 0) {   // its lip is the line y = 0
  const lift = 5 + 33 * open, hop = 1.5 * Math.sin(t * 1.4) * open; c.save(); c.scale(1 + wob, 1 - wob);
  // inside the mouth
  const m = new Path2D(`M-76 1Q-80 ${-lift * .7} -66 ${-lift - 2 - hop}H66Q80 ${-lift * .7} 76 1Q0 22 -76 1Z`); put(c, m, shade(c, 0, -lift, 0, 10, '#4a1038', '#8c2556', '#c94a72'), L, 2.4); c.save(); c.clip(m); c.beginPath(); c.ellipse(0, 11, 50, 7 + 11 * open, 0, 0, 7); c.fillStyle = ball(c, 0, 8, 50, '#ffb3bd', '#f77f95', '#d9546f'); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(122,24,60,.6)'; c.stroke(); c.restore();
  c.save(); c.translate(0, -lift - hop); fan(c, true, 47, 80);
  // the face sits on the upper shell
  const shut = (t * .31) % 1 > .96; for (const s of [-1, 1]) { c.save(); c.translate(s * 20, -19); if (shut) lash(c, 0, 0, 10.5, L, 2.8); else { dot(c, 0, 0, 10.5, '#fff', L, 2.3); dot(c, look[0] * 3.4 + s * -.6, look[1] * 3 + .4, 5.9, '#2a1a3a'); dot(c, look[0] * 3.4 - 2.4, look[1] * 3 - 2, 2, '#fff'); dot(c, look[0] * 3.4 + 1.8, look[1] * 3 + 2.4, 1, '#fff'); const lid = .5 * (1 - joy); if (lid > .04) { c.beginPath(); c.arc(0, 0, 10.5, 0, 7); c.save(); c.clip(); c.fillStyle = '#e58cbd'; c.beginPath(); c.moveTo(-12, -12); c.lineTo(12, -12); c.lineTo(12, -10.5 + 21 * lid * (s < 0 ? .7 : 1.1)); c.lineTo(-12, -10.5 + 21 * lid * (s < 0 ? 1.1 : .7)); c.fill(); c.lineWidth = 2; c.strokeStyle = L; c.stroke(); c.restore(); } } c.restore();
    put(c, `M${s * 12} ${-33 - joy * 3 + (1 - joy) * 0}Q${s * 20} ${-37 - joy * 3} ${s * 29} ${-32 + (1 - joy) * 3}`, null, L, 2.6); c.globalAlpha = .3 + .5 * joy; c.fillStyle = '#ff6f6f'; c.beginPath(); c.ellipse(s * 41, -10, 7, 4.4, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
  c.restore(); fan(c, false, 34, 78); c.restore();
}
const EAT = 2.05;
Scenes.add('clam', {
  box: [398, 168, 0],
  start: o => ({ n: o.n, at: 0, has: [], land: [0, 0, 0, 0, 0], eat: null, joy: 0, open: 1, look: [0, 0], drops: [], pics: o.pics, call: 0, party: 0, done: false }),
  set(s, d) { s.at = d.at; s.has = [...d.has]; s.land = s.land.map((_, k) => +s.has.includes(k)); s.eat = null; s.open = 1; s.done = s.at >= s.n; s.joy = Math.min(1, (s.at + s.has.length * .12) / s.n + .1); s.drops = []; },
  spot: (s, i, ev) => [sx(ev?.k ?? 2), sy(ev?.k ?? 2)],
  act: { lay(s, e) { s.land[e.k] = .001; if (e.pearl) { s.eat = { t: 0, n: s.at }; s.at++; s.has = []; } else s.has.push(e.k); s.done = s.at >= s.n; return 420; }, call(s) { s.call = 1; return 600; } },
  won(s) { s.party = .001; }, fin: s => !s.eat && s.party > 1.8, skip(s) { if (s.party) s.party = 1.8; },   // with reduced motion the feast is over at once, and nothing is wished for any more
  goal(c) { c.save(); c.translate(50, 66); c.scale(.56, .62); clam(c, 1, 1, 1, [0, .3]); c.restore(); pearl(c, 50, 61, 13); },
  icon(c, done) { c.save(); c.translate(50, 66); c.scale(.56, .62); clam(c, 1, done ? 1 : .45, done ? 1 : 0, [0, .3]); c.restore(); if (done) pearl(c, 50, 61, 10.5); },
  step(s, dt) {
    s.t += dt; fall(s, dt, FLOOR + 14); let busy = false; s.call = Math.max(0, s.call - dt / .7); s.land = s.land.map((v, k) => { if (v <= 0 || v >= 1) return v; busy = true; const w = Math.min(1, v + dt / .38); if (w >= 1) burst(s, sx(k), sy(k), 4, 34, '#fff3c4', 0); return w; });
    const e = s.eat; if (e) { const was = e.t; e.t += dt; busy = true; const past = v => was < v && e.t >= v; if (past(.86)) burst(s, CX, LIP - 4, 12, 62, '#ffd6e4', 0); if (past(1.36)) burst(s, CX, LIP - 12, 16, 92, '#fff6d8', 0); if (past(EAT)) { const [x, y] = bowl(e.n); burst(s, x, y - 6, 9, 52, '#ffffff', 0); } if (e.t > .5 && was < .5) s.land = s.land.map((_, k) => +s.has.includes(k)); if (e.t > EAT + .1) s.eat = null; }
    const o = !e || e.t < .5 || e.t > 1.3 ? 1 : 0; s.open = near(s.open, o, dt, o ? 11 : 16); s.joy = near(s.joy, s.done || e && e.t > 1.2 ? 1 : Math.min(1, (s.at + s.has.length * .12) / s.n + .1), dt, 3);
    const to = e && e.t > 1.36 ? [cl((bowl(e.n)[0] - CX) / 90, -1, 1), .8] : [.5 * Math.sin(s.t * .5), .35 + .25 * Math.sin(s.t * .37)]; s.look = s.look.map((v, i) => near(v, to[i], dt, 6)); if (s.party) { const was = s.party; s.party += dt; if (s.party > 2 && Math.floor(was / 1.1) < Math.floor(s.party / 1.1)) { const [x, y] = bowl(Math.floor(s.party / 1.1) % s.n); burst(s, x, y - 8, 5, 40, '#fffbe6', 0); } }
    return busy || s.drops.length || s.call || s.party && s.party < 2;
  },
  draw(s, c, { l, r }) {
    const t = s.t, e = s.eat; seabed(c, t, l, r, FLOOR, SAND, '#7a4452', REEF); c.fillStyle = 'rgba(70,24,50,.35)'; c.beginPath(); c.ellipse(CX + 6, FLOOR + 3, 92, 7.5, 0, 0, 7); c.fill();
    const jump = s.party && s.party < 1.8 ? Math.abs(Math.sin(s.party * 5.2)) * 9 * (1 - s.party / 1.8) : s.party ? Math.max(0, Math.sin(s.party * 2.4)) ** 6 * 6 : 0, chew = e && e.t > .62 && e.t < 1.3 ? .035 * Math.sin(e.t * 34) : 0; c.save(); c.translate(CX, LIP - jump); clam(c, t, s.open, s.joy, s.look, chew); c.restore();
    // the places in front of its mouth, one for each piece. When it shuts they go in with what lay on them, and come out again with the open mouth
    const wide = sm(.3, .95, s.open); if (!s.party || s.party < .4) for (let k = 0; k < 5; k++) { const x = sx(k), y = sy(k), v = s.land[k], im = s.pics[k], beg = (s.call && v <= 0 ? 1 + .16 * Math.abs(Math.sin(s.call * Math.PI * 3)) * s.call : 1) * wide * (1 - sm(0, .38, s.party));
      if (e && e.t < .62 && v > 0) { const q = sm(.1 + k * .04, .5 + k * .03, e.t); image(c, im, mix(x, CX, q), mix(y, LIP - 12, q) - Math.sin(q * Math.PI) * 24, 14 * (1 - .75 * q), 1 - sm(.85, 1, q)); if (q < .02) continue; }
      if (beg < .03) continue;
      const full = v > 0 && !(e && e.t < .62); dot(c, x, y, 13.4 * beg, full ? 'rgba(60,20,50,.92)' : 'rgba(48,18,46,.78)', full ? '#ffe27a' : 'rgba(255,240,226,.85)', full ? 2.4 : 1.7); if (full) { const g = v >= 1 ? 1 : spring(v, 2); image(c, im, x, y - (1 - Math.min(1, v * 1.6)) * 8, 11.8 * mix(.5, 1, g) * beg); } else image(c, im, x, y, 10 * beg, .36); }
    // three hollows in the sand for the pearls
    for (let i = 0; i < s.n; i++) { const [x, y] = bowl(i), got = i < s.at && !(e && e.n === i && e.t < EAT); c.beginPath(); c.ellipse(x, y + 5, 15, 5.4, 0, 0, 7); c.fillStyle = 'rgba(104,50,66,.6)'; c.fill(); c.lineWidth = 1.7; c.strokeStyle = 'rgba(255,232,206,.75)'; c.stroke(); if (got) pearl(c, x, y - 3, 9.5); else { c.setLineDash([3, 3]); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(x, y - 3, 8.6, 0, 7); c.stroke(); c.setLineDash([]); } }
    if (e && e.t > 1.3 && e.t < EAT) { const q = cl((e.t - 1.56) / (EAT - 1.56)), [x, y] = bowl(e.n), k = sm(1.3, 1.5, e.t); pearl(c, mix(CX, x, q), mix(LIP - 14, y - 3, q * q) - Math.sin(q * Math.PI) * 30, 9.5 * (1 + .25 * (1 - q)) * k); }
    drops(s);
  },
});
}

// ---------- Turtle Trail: the turtle pulls at the net it is caught in. Snails sit on the rope: whenever one is cleared on the board, they haul it in a little ----------
{
const FLOOR = 136, POST = 30, FLAG = 338, L = '#123d33', MID = 80, tx = v => 146 + v * 156;
function snail(c, x, y, a, t, pull, i) {   // the piece of the board, with a head and a foot; it leans back when it pulls
  const S = '#3a2170'; c.save(); c.translate(x, y); c.rotate(a - pull * .5 + .05 * Math.sin(t * 1.7 + i * 2)); c.scale(1.12, 1.12);
  put(c, `M-9 1.500Q-10 -3 -4 -3H6Q9 -4 9.500 -9Q14 -10.500 14.500 -6Q14 0 8 1.500Z`, shade(c, 0, -8, 0, 2, '#ffe2b8', '#e9b07c'), S, 1.8); for (const d of [0, 3.4]) { put(c, `M${10.3 + d} -9L${11 + d * 1.3} -14`, null, S, 1.6); dot(c, 11 + d * 1.3, -14.4, 1.5, '#fff', S, 1.1); }
  dot(c, 0, -8, 8.4, ball(c, 0, -8, 9, '#dcc4ff', '#a678ea', '#6b3fb8'), S, 2); put(c, 'M.500 -7.500Q3 -9.500 4 -6.500T0 -3.600T-5 -8.500T1.500 -13.200', null, S, 1.7); dot(c, -3, -12, 1.5, 'rgba(255,255,255,.85)'); c.restore();
}
function turtle(c, x, y, t, joy, strain, swim, k = 1) {   // swim: how hard it paddles; strain: pulled back
  c.save(); c.translate(x, y); c.rotate(-.05 - strain * .17 + .03 * Math.sin(t * 1.3)); c.scale(k, k); const w = t * (4 + swim * 0), p = Math.sin(w) * (.5 + .35 * swim), skin = ['#c8f0a8', '#86cc7c', '#3f9468'];
  // far flippers, tail
  c.save(); c.translate(17, 6); c.rotate(.5 - p * .7); put(c, 'M-5 0Q2 20 -9 32Q-16 24 -12 2Z', shade(c, -10, 0, 0, 30, '#79b97a', '#2f7a58'), L, 2.3); c.restore(); c.save(); c.translate(-26, 8); c.rotate(.7 + p * .4); put(c, 'M-4 0Q0 12 -8 19Q-13 12 -9 0Z', '#5fa56c', L, 2.1); c.restore(); put(c, 'M-36 5L-47 9L-35 12Z', '#86cc7c', L, 2);
  // head and neck
  c.save(); c.translate(33, -1); c.rotate(-.12 + strain * .22 + .04 * Math.sin(t * 1.7)); put(c, 'M-8 -7Q4 -9 12 -13Q24 -20 33 -12Q40 -5 35 3Q29 10 17 7Q6 6 -8 10Z', shade(c, 0, -16, 6, 10, ...skin), L, 2.6);
  const blink = (t * .29) % 1 > .96; c.save(); c.translate(24, -7); if (blink) lash(c, 0, 0, 5.4, L, 2.3); else { dot(c, 0, 0, 5.6, '#fff', L, 1.9); dot(c, 1.6 - strain * 2.4, .4, 3.2, '#1a2a3a'); dot(c, .6 - strain * 2.4, -.9, 1.1, '#fff'); } c.restore(); if (strain > .3) put(c, 'M18.500 -11.500L28 -9', null, L, 2.4); else put(c, `M18 ${-14 - joy}Q23 ${-17 - joy} 28 ${-14 - joy * .5}`, null, L, 2); put(c, strain > .3 ? 'M25 3.500Q29 .5 34 2.500' : `M24 1Q29 ${2 + 4 * joy} 34.500 -1`, null, L, 2); c.globalAlpha = .55; dot(c, 19.500, 1.2, 2.8, '#ff9a80'); c.globalAlpha = 1; c.restore();
  // the shell
  const d = new Path2D('M-37 7Q-36 -24 -2 -26Q32 -25 37 6Q20 14 0 14T-37 7Z'); put(c, d, shade(c, -28, -26, 22, 14, '#f0c070', '#b9793c', '#6f4326')); c.save(); c.clip(d); for (const [a, b, r] of [[-1, -12, 11], [-22, -6, 9.5], [20, -7, 9.5], [-11, 7, 8], [10, 7, 8]]) { const h = new Path2D(); for (let i = 0; i < 6; i++) { const q = i / 6 * 6.283 + .5; h.lineTo(a + Math.cos(q) * r * 1.06, b + Math.sin(q) * r * .84); } h.closePath(); put(c, h, 'rgba(255,226,150,.42)', 'rgba(84,44,24,.62)', 1.9); } c.fillStyle = 'rgba(255,250,220,.35)'; c.beginPath(); c.ellipse(-12, -19, 16, 4.4, -.2, 0, 7); c.fill(); c.restore(); put(c, d, null, '#4a2a18', 2.7); put(c, 'M-37.500 7Q-18 15.500 0 15.500T37.500 6', null, '#4a2a18', 5.4); put(c, 'M-37 7Q-18 15 0 15T37 6', null, '#f3d79a', 2.6);
  // near flippers row
  c.save(); c.translate(20, 9); c.rotate(.55 + p); put(c, 'M-7 -3Q8 12 -5 36Q-18 30 -17 2Q-14 -5 -7 -3Z', shade(c, -14, 0, 4, 30, ...skin), L, 2.5); put(c, 'M-10 8Q-6 16 -9 26', null, 'rgba(18,61,51,.35)', 1.6); c.restore(); c.save(); c.translate(-23, 11); c.rotate(.75 - p * .5); put(c, 'M-5 -2Q4 10 -6 21Q-14 14 -12 0Z', shade(c, -10, 0, 2, 18, ...skin), L, 2.3); c.restore();
  c.restore();
}
function net(c, x, y, k, t) {   // over the back of the shell; k: how high it still is. Off the shell it sinks and lies flat on the sand
  c.save(); c.translate(x, y); c.rotate(-.05 * k); c.translate(-30, 18); c.scale(mix(1.15, 1, k), k); c.translate(30, -18); const N = new Path2D(`M-12 -29Q-6 -10 -14 19Q-34 25 -49 10Q-54 1 -47 -10Q-32 -27 -12 -29Z`); c.save(); c.clip(N); c.fillStyle = 'rgba(240,248,255,.16)'; c.fill(N); for (const [w, col] of [[2.6, 'rgba(30,50,70,.7)'], [1.4, '#f2ead2']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (let i = -9; i < 9; i++) { c.moveTo(-60 + i * 9, -34); c.lineTo(-10 + i * 9, 28); c.moveTo(-10 + i * 9, -34); c.lineTo(-60 + i * 9, 28); } c.stroke(); } c.restore(); put(c, N, null, '#4a3a2a', 4); put(c, N, null, '#ecd6a2', 2.2); c.restore();
}
Scenes.add('turtle', {
  box: [398, 168, 0],
  start: o => ({ n: o.n, at: 0, x: 0, pull: 0, swim: 0, joy: 0, free: 0, away: 0, done: false, drops: [], call: 0 }),
  set(s, d) { s.at = d.at; s.x = d.at / s.n; s.pull = 0; s.swim = 0; s.done = d.at >= s.n; s.free = +s.done; s.away = 0; s.joy = s.x; s.drops = []; },
  spot: (s, i, ev) => ev?.bad ? [mix(POST, tx(s.at / s.n) - 44, .5), MID - 4] : [tx(s.at / s.n), MID - 6],
  act: { go(s, e) { s.at = e.at; s.done = e.at >= s.n; if (e.bad) { s.pull = 1; for (let i = 0; i < 3; i++) burst(s, tx(s.x) - 40 + i * 30, MID + 16, 5, 50, '#d8f3ff', 0); } else { s.swim = 1; s.joy = 1; } return 420; }, call(s) { s.call = 1; return 600; } },
  won(s) { s.done = true; }, fin: s => s.away >= 1,
  goal(c) { c.translate(43, 52); c.scale(.96, .96); turtle(c, 0, 0, .35, 1, 0, 0, .8); },
  icon(c, done) { if (done === 'foe') { c.save(); c.translate(44, 80); c.scale(2.7, 2.7); snail(c, 0, 0, 0, 0, 0, 0); c.restore(); return; } c.save(); c.translate(43, 52); c.scale(.96, .96); turtle(c, 0, 0, .35, done ? 1 : .2, done ? 0 : .5, 0, .8); c.scale(.8, .8); if (!done) net(c, 0, 0, 1, 0); c.restore(); },
  // it is away: some time later it comes by again, far behind, on its way round
  tour: s => s.away >= 1 ? ((s.tour0 || 0) % 9) / 9 : -1,
  step(s, dt) {
    s.t += dt; fall(s, dt, FLOOR); const to = s.at / s.n, was = s.x; s.x = near(s.x, to, dt, s.pull > .05 ? 5.2 : 2.4); s.pull = Math.max(0, s.pull - dt / 1.05); s.swim = Math.max(0, s.swim - dt / 1.2); s.joy = near(s.joy, s.swim > 0 || s.done ? 1 : .35 + .3 * to, dt, 3); s.call = Math.max(0, s.call - dt / .7);
    if (s.done && s.free < 1 && s.x > .97) { const f = s.free; s.free = Math.min(1, s.free + dt / 1.5); if (f < .05 && s.free >= .05) burst(s, tx(1) - 30, MID, 14, 80, '#e8f8ff', 0); } if (s.free > .7) s.away = Math.min(1, s.away + dt / 1.9); if (s.away >= 1) s.tour0 = (s.tour0 || 0) + dt; if ((s.swim > 0 || s.away) && s.away < .8 && Math.random() < dt * 12) s.drops.push({ x: s.away ? s.tail : tx(s.x) - 30, y: MID + 14, vx: -26, vy: -40 - Math.random() * 40, r: 1.3 + Math.random() * 1.7, c: '#d8f3ff', l: .7 });
    return Math.abs(s.x - was) > .0004 || s.drops.length || s.pull || s.swim || s.call || s.done && s.away < 1;
  },
  draw(s, c, { l, r }) {
    const t = s.t, strain = sm(0, .25, s.pull), f = s.free * s.free * (3 - 2 * s.free), x = tx(s.x) + f * 10 + (r - tx(1) + 70) * s.away ** 2, y = MID + 3 * Math.sin(t * 1.3) - 16 * Math.sin(f * Math.PI) - 5 * f, back = x - 47;
    seabed(c, t, l, r, FLOOR, SAND, '#7a4452', [[72, 34, 0, '#7be0b8', '#2f9c88', '#12483f'], [310, 30, 2, '#7be0b8', '#2f9c88', '#12483f'], [376, 58, 3, '#7be0b8', '#2f9c88', '#12483f']]);
    { const u = this.tour(s); if (u >= 0) { c.save(); c.translate(mix(r + 40, l - 40, u), 62 - 14 * Math.sin(u * 5)); c.scale(-1, 1); c.globalAlpha = 1; turtle(c, 0, 0, t, 1, 0, 1, .5); c.restore(); } }
    c.fillStyle = 'rgba(60,24,50,.25)'; c.beginPath(); c.ellipse(x, FLOOR + 6, 44, 4.6, 0, 0, 7); c.fill();
    // the way there, as small bubbles, and the flag at the end of it
    for (let q = 0; q < 12; q++) { const a = tx(1) + 36 - q * 17; if (a < x + 64) break; c.globalAlpha = .5; dot(c, a, MID + 2 * Math.sin(t * 1.6 + q), 2.2, null, '#e2f7ff', 1.3); } c.globalAlpha = 1;
    put(c, `M${FLAG - 2} ${FLOOR + 6}L${FLAG - 1.500} 34H${FLAG + 1.500}L${FLAG + 2} ${FLOOR + 6}Z`, shade(c, FLAG - 2, 0, FLAG + 2, 0, '#fff4d8', '#b98a52'), WOOD, 1.9); const v = i => 3.2 * Math.sin(t * 2.4 - i * .09) * i / 30; const fl = new Path2D(); for (let i = 0; i <= 30; i += 3) fl.lineTo(FLAG + 1 + i, 36 + v(i)); for (let i = 30; i >= 0; i -= 3) fl.lineTo(FLAG + 1 + i, 57 + v(i)); fl.closePath(); put(c, fl, '#fffdf4'); c.save(); c.clip(fl); c.fillStyle = '#2f9c88'; for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) if ((a + b) % 2) c.fillRect(FLAG + 1 + a * 6.2, 32 + b * 8 + v(a * 6), 6.4, 8.2); c.restore(); put(c, fl, null, L, 2); dot(c, FLAG, 32, 2.8, '#ffe07a', WOOD, 1.7);
    // the post with the rope round it
    put(c, `M${POST - 8} ${FLOOR + 9}L${POST - 6} 66Q${POST} 61 ${POST + 6} 66L${POST + 8} ${FLOOR + 9}Z`, shade(c, POST - 7, 0, POST + 7, 0, '#d09a62', '#8f5a34', '#54301c'), WOOD, 2.4); for (let i = 0; i < 4; i++) put(c, `M${POST - 7.500} ${80 + i * 4.4}Q${POST} ${84 + i * 4.4} ${POST + 7.500} ${79 + i * 4.4}`, null, i % 2 ? '#d9bd84' : '#f1dfae', 3.6);
    // the rope: slack when the turtle rests, tight when it pulls or is pulled; the snails sit on it and lean back
    const A = [POST + 7, 82], B = [back + 1, y + 1], sag = (1 - Math.max(strain, sm(0, .4, s.swim))) * 13 + 2, at = u => [mix(A[0], B[0], u), mix(A[1], B[1], u) + Math.sin(u * Math.PI) * sag];
    // the knot has come undone: the rope sinks and hangs from its post down to the sand, and the snails sink one after the other, each in its own time, and sit there
    if (!s.free) s.cut = B; const E = s.cut || (s.cut = [tx(1) - 46, MID]), sunk = sm(.02, .8, s.free), lie = u => u < .3 ? [A[0] + 5 * u / .3, mix(A[1], FLOOR + 8, u / .3)] : [A[0] + 5 + (u - .3) * (E[0] - A[0]) * .98, FLOOR + 8 + 1.6 * Math.sin(u * 14)];
    const hang = u => { const [a, b] = s.free ? [mix(A[0], E[0], u), mix(A[1], E[1], u) + Math.sin(u * Math.PI) * 6] : at(u), [p, q] = lie(u); return [mix(a, p, sunk), mix(b, q, sunk)]; };
    { const q = new Path2D(); for (let i = 0; i <= 28; i++) q.lineTo(...hang(i / 28)); c.lineCap = 'round'; put(c, q, null, WOOD, 4.8); put(c, q, null, '#f1dfae', 2.6); c.lineCap = 'butt'; }
    s.tail = x - 40; const gap = Math.min(27, (B[0] - A[0] - 6) / 3); for (let i = 0; i < 3; i++) { const u = (12 + i * gap) / Math.max(40, B[0] - A[0]), [a, b] = at(Math.min(.95, u)), k = s.call ? Math.abs(Math.sin(s.call * 9 + i)) * 4 * s.call : 0; if (!s.free) (s.sit ||= [])[i] = [a, b]; const [p, q] = s.sit?.[i] || [A[0] + 12 + i * 27, 92], d = cl((s.free * 1.5 - .1 - i * .2) / .8), w = d * d * (3 - 2 * d); snail(c, s.free ? p - 6 * Math.sin(d * 6) * (1 - d) : a - strain * 5, (s.free ? mix(q, FLOOR + 7 + i % 2 * 4, w) : b) - 1 - k, s.free ? .5 * Math.sin(d * 7) * (1 - d) : 0, t, strain, i); }
    if (s.free > .1) net(c, tx(1) - f * 26, mix(MID, FLOOR - 10, f * f), 1 - .72 * f, t);
    turtle(c, x + (strain ? Math.sin(t * 38) * .8 * strain : 0), y, t, s.joy, strain, Math.max(s.swim, f && s.away < 1 ? 1 : 0)); if (s.free <= .1) net(c, x, y, 1, t);
    drops(s);
  },
});
}
})(typeof module !== 'undefined' && module.exports ? module.exports : globalThis);
