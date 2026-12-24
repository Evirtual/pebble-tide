import test from 'node:test';
import assert from 'node:assert/strict';
import { overLevels, LEVELS } from '../tools/tune.mjs';

test('every level can be won: the bot wins at least a third of 24 games on each', async () => {
  const won = await overLevels('wins', LEVELS.map(l => l.id), 24);
  assert.equal(Object.keys(won).length, LEVELS.length);
  for (const lv of LEVELS) assert.ok(won[lv.id] >= 8, `${lv.id} ${lv.name}: ${won[lv.id]} of 24`);
});
