import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SKILLS } from '../src/skills/index.mjs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const json = p => JSON.parse(read(p));
test('character studio ships with the versioned marketplace plugin', () => {
  const dir = 'skills/video/character-studio';
  assert.equal(json('.claude-plugin/plugin.json').version, json('package.json').version);
  assert.ok(json('.claude-plugin/marketplace.json').plugins[0].skills.includes('./' + dir));
  assert.equal(SKILLS.filter(s => s.id === 'character-studio').length, 1);
  for (const file of ['build.py', 'proof.py', 'SKILL.md']) assert.ok(read(dir + '/' + file).length);
  assert.equal(json(dir + '/example.json').nick, 0);
});
