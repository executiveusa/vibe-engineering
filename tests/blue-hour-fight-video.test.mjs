import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';

const dir = 'skills/video/blue-hour-world/fight-video';

test('fight-video recipe ships code only, no art or audio', async () => {
  const files = (await readdir(dir)).sort();
  assert.deepEqual(files, ['RECIPE.md', 'fight.example.json', 'make.py', 'plates.mjs']);
});

test('fight-video example config stays generic and has no bundled music', async () => {
  const config = JSON.parse(await readFile(`${dir}/fight.example.json`, 'utf8'));
  assert.equal(config.music, null);
  assert.equal(config.voice, null);
  assert.equal(config.hero.name, 'THE TIGER');
});

test('blue hour skill routes to the recipe', async () => {
  const skill = await readFile('skills/video/blue-hour-world/SKILL.md', 'utf8');
  assert.match(skill, /fight-video\/RECIPE\.md/);
});
