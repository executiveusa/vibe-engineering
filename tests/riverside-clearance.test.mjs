import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../skills/video/riverside/', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const bashAvailable = spawnSync('bash', ['--version'], { encoding: 'utf8' }).status === 0;

test('Riverside draft routes require exact-source clearance before transcript reads', () => {
  const clip = read('skills/clip-selection/SKILL.md');
  const written = read('skills/transcript-to-written/SKILL.md');
  for (const [body, gate] of [
    [clip, 'Clear the exact source before reading.'],
    [written, 'Pin and clear the source before retrieving content.'],
  ]) {
    const workflow = body.slice(body.indexOf('## Workflow'), body.indexOf('## Riverside tools'));
    const clearance = workflow.indexOf(gate);
    assert.ok(clearance >= 0);
    assert.ok(workflow.indexOf('clearance-check SLUG internal', clearance) > clearance);
    assert.ok(workflow.indexOf('STOP', clearance) < workflow.indexOf('editing_read_aligned_transcript', clearance));
    assert.ok(workflow.indexOf('editing_read_aligned_transcript') > clearance);
    assert.ok(body.includes('../../PROVENANCE.md'));
  }
  assert.match(read('PROVENANCE.md'), /before any transcript retrieval, content search, local read, speaker sampling/);
});

test('clearance script fails closed for missing, refused and wrong-scope recordings', { skip: !bashAvailable }, () => {
  const workspace = mkdtempSync(join(tmpdir(), 'vibe-clearance-'));
  try {
    const slug = 'fixture-call';
    const folder = join(workspace, 'episodes', slug);
    const script = join(root, 'skills/riverside-skills/scripts/clearance-check');
    const check = (source, use) =>
      spawnSync('bash', [script, source, use], {
        encoding: 'utf8',
        env: { ...process.env, RIVERSIDE_WORKSPACE: workspace },
      });
    assert.equal(check(slug, 'internal').status, 2);
    assert.equal(check('../outside', 'internal').status, 64);
    mkdirSync(folder, { recursive: true });
    const file = join(folder, 'clearance.md');
    writeFileSync(file, 'status: refused\nscope: internal\n');
    assert.equal(check(slug, 'internal').status, 3);
    writeFileSync(file, 'status: internal-only\nscope: internal\nrestrictions: role only\n');
    assert.equal(check(slug, 'internal').status, 0);
    assert.match(check(slug, 'internal').stdout, /Restrictions: role only/);
    assert.equal(check(slug, 'public').status, 3);
    writeFileSync(file, 'status: cleared\nscope: public\napproved_by: fixture\napproved_on: 2026-12-16\nevidence: fixture-only\n');
    assert.equal(check(slug, 'public').status, 0);
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
});
