// Draws the Android icon, start screen icon and store icon from the game's own art. node icons.mjs (needs Microsoft Edge)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const here = import.meta.dirname, res = path.join(here, 'android/app/src/main/res');
const { chromium } = createRequire(path.join(here, '../node_modules/arcade-kit/package.json'))('playwright-core');
const b = await chromium.launch(process.env.EXE ? { executablePath: process.env.EXE } : { channel: 'msedge' }), p = await b.newPage();
const font = fs.readFileSync(path.join(here, 'node_modules/@fontsource/bungee/files/bungee-latin-400-normal.woff2')).toString('base64');
await p.setContent(`<style>@font-face{font-family:Bungee;src:url(data:font/woff2;base64,${font})}</style>`);
await p.addScriptTag({ path: path.join(here, '../js/art.js') });
await p.evaluate(() => document.fonts.load('40px Bungee'));
// k: how big the drawing is in the square. Android masks the outer third of the layers away, so they use a smaller one.
const draw = (size, layer, k) => p.evaluate(async ([s, layer, k]) => {
  const c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'), at = v => .5 + (v - .5) * k;
  const back = layer === 'back' || layer === 'all', front = layer === 'front' || layer === 'all';
  if (back) { const bg = g.createLinearGradient(0, 0, 0, s); for (const [v, col] of [[-.2, '#6b4279'], [.42, '#e8908a'], [.56, '#ffc48f'], [.565, '#2a8ba3']]) bg.addColorStop(Math.max(0, at(v)), col); g.fillStyle = bg; g.fillRect(0, 0, s, s); }
  const wave = (y, a, col, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, s); for (let x = 0; x <= s; x += s / 180) g.lineTo(x, s * at(y) + Math.sin((x / s - .5) / k * Math.PI * 4 + ph) * s * a * k); g.lineTo(s, s); g.fill(); };
  if (back) wave(.6, .02, '#2a8ba3', 0);
  const zoom = f => { g.save(); g.translate(s / 2, s / 2); g.scale(k, k); g.translate(-s / 2, -s / 2); f(); g.restore(); };
  // Nook the hermit crab, the game's guide, wading in at sunset (the same picture as the web icon)
  const nook = new Image(); nook.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Art.nook().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="100" ')); await nook.decode();
  const crab = () => g.drawImage(nook, s * .13, s * .23, s * .74, s * .74 * 100 / 140);
  if (layer === 'mono') {   // one colour: Nook's outline, with his eyes, smile and shell lines cut out so he keeps his face
    zoom(crab); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, s, s);
    const cut = new Image(); cut.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="100" viewBox="0 0 140 100" fill="none" stroke="#000" stroke-linecap="round">'
      + '<path d="M70 9C67 20 67 30 68 36M48 16C44 26 44 34 45 40M92 16C96 26 96 34 95 40" stroke-width="5"/>'
      + '<circle cx="60.5" cy="50" r="5" fill="#000" stroke="none"/><circle cx="79.5" cy="50" r="5" fill="#000" stroke="none"/><path d="M63 78Q70 84 77 78" stroke-width="4"/></svg>'); await cut.decode();
    g.globalCompositeOperation = 'destination-out'; zoom(() => g.drawImage(cut, s * .13, s * .23, s * .74, s * .74 * 100 / 140));
    return c.toDataURL('image/png');
  }
  if (front || layer === 'splash') zoom(() => { g.shadowColor = '#0007'; g.shadowBlur = s * .04 * k; g.shadowOffsetY = s * .02 * k; crab(); });
  if (front) { wave(.76, .018, '#1f7893cc', 1.6); wave(.86, .02, '#0f4a68', 3.4); }
  return c.toDataURL('image/png');
}, [size, layer, k]);
const put = (f, url) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); };
for (const [d, m] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  for (const l of ['back', 'front', 'mono']) put(path.join(res, 'mipmap-' + d, `ic_launcher_${l}.png`), await draw(108 * m, l, .668));
  put(path.join(res, 'mipmap-' + d, 'ic_launcher.png'), await draw(48 * m, 'all', .9));
}
put(path.join(res, 'drawable-xxhdpi/splash_icon.png'), await draw(864, 'splash', .78));
put(path.join(here, 'store/icon-512.png'), await draw(512, 'all', .92));
await b.close();
