import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { getSkillSource, listSkillSources, listWorkflows } from '../src/workflows/skill-router.mjs';

const root = 'skills/world-forge';
const sources = JSON.parse(readFileSync(root + '/sources.json', 'utf8'));
test('World Forge has one direct-only entry, aliases and no new top-level workflow', () => {
  const skill = getSkillSource('world-forge');
  assert.equal(skill.nextRead, root + '/SKILL.md');
  assert.equal(skill.activation, 'direct-only');
  assert.equal(getSkillSource('vibe-world').id, 'world-forge');
  assert.equal(listSkillSources().filter((s) => s.id === 'world-forge').length, 1);
  assert.equal(listWorkflows().length, 9);
  assert.ok(existsSync(skill.provenance));
  assert.equal(
    readdirSync(root, { recursive: true }).filter((p) => p.endsWith('SKILL.md')).length,
    1,
  );
});
test('all twelve source pointers are distinct, pinned and reference-only', () => {
  assert.equal(sources.status, 'reference-only');
  assert.equal(sources.sources.length, 12);
  assert.equal(new Set(sources.sources.map((s) => s.repository)).size, 12);
  for (const source of sources.sources) {
    assert.match(source.repository, /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/);
    assert.match(source.observedCommit, /^[0-9a-f]{40}$/);
    assert.equal(source.mode, 'reference-only');
    assert.ok(source.license && source.licenseSource.includes(source.observedCommit));
    assert.ok(existsSync(root + '/stages/' + source.stage + '/CONTEXT.md'));
  }
});
test('each stage has a context and the router walks the six stages', () => {
  const router = readFileSync(root + '/SKILL.md', 'utf8');
  for (const stage of [
    '01-brief',
    '02-assets',
    '03-camera',
    '04-experience',
    '05-audio',
    '06-proof',
  ]) {
    assert.ok(router.includes('stages/' + stage + '/CONTEXT.md'));
    assert.ok(existsSync(root + '/stages/' + stage + '/CONTEXT.md'));
  }
  assert.match(router, /No new classifier/);
  assert.match(router, /No automatic dependency installation/);
  assert.match(
    readFileSync(root + '/PROVENANCE.md', 'utf8'),
    /do not replace pins or install\/run code automatically/,
  );
});
