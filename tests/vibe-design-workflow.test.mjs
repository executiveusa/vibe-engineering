import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const w5 = 'skills/workflows/w5-web-design';
const read = (path) => readFileSync(join(root, path), 'utf8');
const stages = readdirSync(join(root, w5, 'stages')).sort();

test('vibe design runs seven ordered stages, each routed from WORKFLOW.md', () => {
  assert.deepEqual(stages, [
    '01_grill',
    '02_validate',
    '03_references',
    '04_wireframe',
    '05_brand-kit',
    '06_build',
    '07_gauntlet',
  ]);
  const workflow = read(`${w5}/WORKFLOW.md`);
  for (const stage of stages) assert.ok(workflow.includes(`stages/${stage}/CONTEXT.md`), stage);
  assert.ok(workflow.split('\n').length < 60, 'WORKFLOW.md stays a routing file');
});

test('every stage contract names inputs, process, outputs and one check', () => {
  for (const stage of stages) {
    const text = read(`${w5}/stages/${stage}/CONTEXT.md`);
    for (const heading of ['## Inputs', '## Process', '## Outputs', '## Check'])
      assert.ok(text.includes(heading), `${stage} ${heading}`);
    assert.equal(text.match(/^## Check$/gm).length, 1, stage);
    assert.match(text, /check\.md/, `${stage} records its verdict on disk`);
    const inputs = text.split('## Inputs')[1].split('\n## ')[0];
    for (const line of inputs.split('\n').filter((l) => /Reference/i.test(l))) {
      for (const [, path] of line.matchAll(/`([^`\s{}]+)`/g))
        assert.ok(existsSync(join(root, path)), `${stage}: ${path}`);
    }
  }
});

test('one home for the slop rules, and taste never judges', () => {
  const bar = read(`${w5}/_shared/quality-bar.md`);
  assert.match(bar, /## Hard bans/);
  assert.match(bar, /## Ship checklist/);
  assert.match(bar, /\*\*proposed\*\*/);
  const taste = read(`${w5}/_shared/taste-principles.md`);
  assert.match(taste, /never decides whether work passes/);
  assert.match(taste, /MIT licence, Copyright \(c\) 2026 Leonxlnx/);
  for (const stage of stages)
    assert.doesNotMatch(read(`${w5}/stages/${stage}/CONTEXT.md`), /## Hard bans/);
});

test('no credential or bearer token is written into the design workflow', () => {
  const walk = (dir) =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? walk(path) : [path];
    });
  for (const file of walk(join(root, w5))) {
    const text = readFileSync(file, 'utf8');
    for (const [, value] of text.matchAll(/Bearer\s+([^\s"'`]+)/g))
      assert.ok(value.startsWith('$'), `${file} must read the token from the environment`);
  }
});

test('the brand kit contract forbids a raster master logo', () => {
  const kit = read(`${w5}/_shared/brand-kit.md`);
  assert.match(kit, /master logo is vector/i);
  assert.match(kit, /never the master/);
});

test('registry step names match the stage names in WORKFLOW.md', () => {
  const workflow = read(`${w5}/WORKFLOW.md`);
  const tableNames = [...workflow.matchAll(/^\| 0\d\s+\| ([^|]+?)\s+\|/gm)].map((m) => m[1]);
  const registry = JSON.parse(read('skills/workflows/registry.json'));
  const steps = registry.workflows.find((w) => w.id === 'w5-web-design').steps.map((s) => s.name);
  assert.deepEqual(steps, tableNames);
});

test('every stage reads run paths and the verdict format from one file', () => {
  const runs = read(`${w5}/_shared/runs.md`);
  assert.match(runs, /A pass is stale/);
  for (const stage of stages)
    assert.match(read(`${w5}/stages/${stage}/CONTEXT.md`), /_shared\/runs\.md/, stage);
});
