import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto(new URL('og.html', import.meta.url).href); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
await p.screenshot({ path: 'og-image.jpg', type: 'jpeg', quality: 86 }); await b.close();
