import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { overLevels, LEVELS } from '../tools/tune.mjs';

test('every level can be won: the bot wins at least a third of 24 games on each', async () => {
  const won = await overLevels('wins', LEVELS.map(l => l.id), 24);
  assert.equal(Object.keys(won).length, LEVELS.length);
  for (const lv of LEVELS) assert.ok(won[lv.id] >= 8, `${lv.id} ${lv.name}: ${won[lv.id]} of 24`);
});

// what people and search engines read outside the game. The game itself is read in ui.html
const file = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), page = file('index.html'), about = [...page.matchAll(/<meta (?:name|property)="[^"]*description" content="([^"]*)"/g)].map(m => m[1]);
test('no text says "boss": the ones who wait at the end of a place are guardians', () => {
  const texts = { page: page.replace(/<(script|style)[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, '').replace(/ (?:id|class|for|href|src|aria-(?:controls|labelledby))="[^"]*"/g, ''), manifest: file('manifest.webmanifest'), readme: file('README.md'), listing: file('app/store/listing.md'), privacy: file('privacy.html') };
  for (const [name, t] of Object.entries(texts)) assert.doesNotMatch(t, /boss/i, name);
});
test('what describes the game does not count its levels, battles or guardians: there will be more', () => {
  const intro = t => t.replace(/\r/g, '').split('\n## ')[0], listing = file('app/store/listing.md').replace(/\r/g, '').split('\n# Answers')[0]; assert.equal(about.length, 2);
  for (const t of [...about, JSON.parse(file('manifest.webmanifest')).description, JSON.parse(file('package.json')).description, intro(file('README.md')), listing]) assert.doesNotMatch(t, /\b(\d+|four|five|six|seven|eight|nine|ten|twelve|sixteen|twenty|thirty|forty|fifty|sixty|hundred)( \w+)? (levels?|battles?|guardians?|places?|stops?|waters?|worlds?)\b/i);
});
