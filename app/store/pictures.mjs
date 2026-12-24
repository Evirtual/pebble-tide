// Makes the Google Play pictures from the real game: node app/store/pictures.mjs (needs npm run serve and Microsoft Edge)
import path from 'node:path';
import { createRequire } from 'node:module';
const here = import.meta.dirname, { chromium } = createRequire(path.join(here, '../../node_modules/arcade-kit/package.json'))('playwright-core');
const b = await chromium.launch(process.env.EXE ? { executablePath: process.env.EXE } : { channel: 'msedge' }), out = f => path.join(here, f);
const p = await b.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });   // 1080 x 1920
await p.goto('http://localhost:5196/?test'); await p.evaluate(() => document.fonts.ready);
const shot = async (n, f, wait = 900) => { await p.evaluate(f); await p.waitForTimeout(wait); await p.screenshot({ path: out(`phone-${n}.png`) }); };
await shot(1, () => { for (const l of __pt.LEVELS) if (l.id < 4) __pt.S.best[l.id] = { score: 12000, stars: 3 }; __pt.goMap(1); });
await shot(2, () => { for (const l of __pt.LEVELS) if (l.area < 4) __pt.S.best[l.id] = { score: 12000, stars: 3 }; __pt.begin(16, 5); });
await shot(3, () => __pt.begin(104, 3));
await shot(4, () => { __pt.S.through = true; __pt.begin(22, 3); });
await shot(5, () => { __pt.goMap(1); __pt.celebrate(__pt.byId(3), 14250, 3, null); }, 2600);
const g = await b.newPage({ viewport: { width: 1200, height: 586 }, deviceScaleFactor: 1024 / 1200 });
await g.goto('file:///' + path.join(here, '../../tools/og.html').replace(/\\/g, '/')); await g.evaluate(() => document.fonts.ready); await g.waitForTimeout(500);
// Google allows no price words such as "free" on store graphics
if (!await g.evaluate(() => { const w = document.createTreeWalker(document.body, 4); let hit = 0; while (w.nextNode()) if (w.currentNode.data.includes('A free match-3')) { w.currentNode.data = w.currentNode.data.replace('A free match-3', 'A match-3'); hit++; } return hit; })) throw new Error('the line under the title was not found');
await g.screenshot({ path: out('feature-1024x500.jpg'), type: 'jpeg', quality: 90 });
await b.close();
