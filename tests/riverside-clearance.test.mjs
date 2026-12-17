import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const skills = new URL('../skills/video/riverside/skills/', import.meta.url);
const read = (skill) => readFileSync(new URL(skill + '/SKILL.md', skills), 'utf8');

for (const name of ['transcript-to-written', 'clip-selection']) {
  test(name + ' stops for missing clearance before retrieving any transcript', () => {
    const workflow = read(name).split('## Workflow\n')[1].split('## Riverside tools')[0];
    const gate = workflow.match(
      /^\d+\. \*\*Verify clearance before reading\.\*\*[\s\S]*?(?=^\d+\. )/m,
    )?.[0];
    assert.ok(gate, 'missing preflight');
    for (const scope of ['internal', 'public'])
      assert.ok(gate.includes('clearance-check SLUG ' + scope));
    assert.match(gate, /exact (source recording\/take|recording\/take)/i);
    assert.match(gate, /non-zero exit[\s\S]*?STOP before/i);
    for (const tool of ['editing_read_aligned_transcript', 'platform_get_transcript']) {
      const first = workflow.indexOf(tool);
      if (first !== -1) assert.ok(first > workflow.indexOf(gate) + gate.length, tool);
    }
    assert.doesNotMatch(workflow, /list each speaker label with one sample line/i);
    assert.doesNotMatch(workflow, /search_recording_transcripts_exact/);
  });
}

test('existing Riverside clearance script denies unknown or refused use, and keeps internal permission private', (t) => {
  const workspace = mkdtempSync(join(tmpdir(), 'riverside-clearance-'));
  t.after(() => rmSync(workspace, { recursive: true, force: true }));
  const path = fileURLToPath(new URL('riverside-skills/scripts/clearance-check', skills));
  const run = (slug, use) =>
    spawnSync('bash', [path, slug, use], {
      encoding: 'utf8',
      env: { ...process.env, RIVERSIDE_WORKSPACE: workspace },
    });
  const episode = join(workspace, 'episodes', 'sample');
  const save = (s) => writeFileSync(join(episode, 'clearance.md'), s + '\n');

  assert.equal(run('sample', 'internal').status, 2);
  mkdirSync(episode, { recursive: true });
  for (const status of ['pending', 'refused', '']) {
    save('status: ' + status);
    assert.equal(run('sample', 'internal').status, 3);
    assert.equal(run('sample', 'public').status, 3);
  }
  save('status: internal-only\nscope: internal\nrestrictions: no figures');
  const internal = run('sample', 'internal');
  assert.equal(internal.status, 0, internal.stderr);
  assert.match(internal.stdout, /Restrictions: no figures/);
  assert.equal(run('sample', 'public').status, 3);
  save('status: cleared\nscope: public');
  assert.equal(run('sample', 'public').status, 3);
  save(
    'status: cleared\nscope: public\napproved_by: Synthetic Approver\napproved_on: 2026-12-17\nevidence: fixture',
  );
  assert.equal(run('sample', 'public').status, 0);
  assert.equal(run('different-take', 'public').status, 2);
});
