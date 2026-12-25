// Drops, waves, rings and beams, on one canvas over everything. Where the browser can, this file runs as a worker: a thread of its
// own, so an explosion keeps flowing while the page is busy with the pieces. Elsewhere the page runs the very same code itself.
function Fx(canvas) {
const cx = canvas.getContext('2d'); let bits = [], rafOn = false, lastT = 0, k = 1;
function size(w, h, scale) { canvas.width = w * scale; canvas.height = h * scale; k = scale; }
function add(b) { if (bits.length > 420) return; bits.push({ age: 0, ...b }); if (!rafOn) { rafOn = true; lastT = performance.now(); requestAnimationFrame(frame); } }
function frame(now) {
  const dt = Math.min(.04, (now - lastT) / 1000); lastT = now;
  cx.setTransform(k, 0, 0, k, 0, 0); cx.clearRect(0, 0, 9999, 9999);
  bits = bits.filter(b => (b.age += dt) < b.life);
  for (const b of bits) {
    if (b.age < 0) continue;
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
        const g = cx.createLinearGradient(0, 0, s * L, 0); [0, .6, 1].forEach((p, i) => g.addColorStop(p, b.front[i]));
        if (b.beam) {   // in space: a straight beam with a pointed head
          for (const [w, o] of [[.62, .45], [.26, 1]]) { cx.globalAlpha *= o; cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, -h * w); cx.lineTo(s * Math.max(0, L - h), -h * w); cx.lineTo(s * L, 0); cx.lineTo(s * Math.max(0, L - h), h * w); cx.lineTo(0, h * w); cx.closePath(); cx.fill(); cx.globalAlpha /= o; }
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
  cx.globalAlpha = 1;
  if (bits.length) requestAnimationFrame(frame); else { cx.clearRect(0, 0, 9999, 9999); rafOn = false; }
}
return { size, add };
}
if (typeof document === 'undefined') { let fx; onmessage = ({ data: d }) => { if (d.canvas) fx = Fx(d.canvas); else if (d.size) fx.size(...d.size); else d.forEach(fx.add); }; }
