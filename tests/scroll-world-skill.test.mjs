import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const skill = 'skills/scroll-world';
const read = (path) => readFileSync(join(root, path), 'utf8').replace(/\r\n/g, '\n');
const stages = readdirSync(join(root, skill, 'stages')).sort();
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

test('SKILL.md is a valid Agent Skill whose name matches its folder', () => {
  const text = read(`${skill}/SKILL.md`);
  const front = text.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(front, 'front matter');
  assert.match(front[1], /^name: scroll-world$/m);
  const description = front[1].match(/^description: (.+)$/m)[1];
  assert.ok(description.length > 50 && description.length <= 1024, 'description length');
  assert.ok(text.split('\n').length < 70, 'SKILL.md stays a routing file');
});

test('seven ordered stages, each routed from SKILL.md', () => {
  assert.deepEqual(stages, ['01_brief', '02_score', '03_plates', '04_layers', '05_motion', '06_build', '07_verify']);
  const router = read(`${skill}/SKILL.md`);
  for (const stage of stages) assert.ok(router.includes(`stages/${stage}/CONTEXT.md`), stage);
});

test('every stage contract names inputs, process, outputs and one check, and its references exist', () => {
  for (const stage of stages) {
    const text = read(`${skill}/stages/${stage}/CONTEXT.md`);
    for (const heading of ['## Inputs', '## Process', '## Outputs', '## Check'])
      assert.ok(text.includes(heading), `${stage} ${heading}`);
    assert.equal(text.match(/^## Check$/gm).length, 1, stage);
    assert.match(text, /check\.md/, `${stage} records its verdict on disk`);
    assert.match(text, /_shared\/runs\.md/, `${stage} reads run paths from one file`);
    const inputs = text.split('## Inputs')[1].split('\n## ')[0];
    for (const line of inputs.split('\n').filter((l) => /Reference/i.test(l)))
      for (const [, path] of line.matchAll(/`([^`\s{}]+)`/g)) assert.ok(existsSync(join(root, path)), `${stage}: ${path}`);
  }
});

test('model ids live in one home', () => {
  const ids = /gemini-nano-banana-3|gemini-3-pro-image|gemini-nano-banana-2\.1|gemini-3\.1-flash-lite-image/;
  const allowed = new Set([`${skill}/_shared/gemini.md`, `${skill}/scripts/nano-banana.mjs`, `${skill}/PROVENANCE.md`]);
  for (const file of walk(join(root, skill))) {
    const rel = relative(root, file).split('\\').join('/');
    if (rel.includes('/vendor/') || allowed.has(rel)) continue;
    assert.doesNotMatch(readFileSync(file, 'utf8'), ids, `${rel} names a model id; point to _shared/gemini.md`);
  }
});

test('no key is written into the skill, and the script reads it from the environment', () => {
  for (const file of walk(join(root, skill))) {
    const text = readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /AIza[0-9A-Za-z_-]{20,}/, `${file} holds a Google API key`);
    assert.doesNotMatch(text, /GEMINI_API_KEY\s*=\s*['"]?[A-Za-z0-9_-]{12,}/, `${file} sets a key`);
  }
  const script = read(`${skill}/scripts/nano-banana.mjs`);
  assert.match(script, /process\.env\.GEMINI_API_KEY/);
  assert.match(script, /store: Boolean\(opts\.store\)/, 'requests are not stored unless asked');
});

test('the script builds a valid decompose request without a key or a network call', () => {
  // A PNG header is enough: the script reads width and height from IHDR to match the ratio.
  const png = join(mkdtempSync(join(tmpdir(), 'scroll-')), 'plate.png');
  const header = Buffer.alloc(33);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(header, 0);
  header.writeUInt32BE(13, 8);
  header.write('IHDR', 12, 'ascii');
  header.writeUInt32BE(1600, 16);
  header.writeUInt32BE(900, 20);
  writeFileSync(png, header);
  const out = execFileSync(
    process.execPath,
    [join(root, skill, 'scripts/nano-banana.mjs'), 'decompose', '--in', png, '--layer', 'the subject', '--layer', 'the foreground', '--dry-run'],
    { env: { PATH: process.env.PATH }, encoding: 'utf8' },
  );
  const { endpoint, body } = JSON.parse(out);
  assert.equal(endpoint, 'https://generativelanguage.googleapis.com/v1beta/interactions');
  assert.equal(body.store, false);
  assert.equal(body.response_format.mime_type, 'image/png');
  assert.equal(body.response_format.background, undefined, 'layer 0 must keep its pixels');
  assert.equal(body.generation_config.thinking_level, 'high');
  assert.equal(body.response_format.aspect_ratio, '16:9');
  assert.match(body.input[1].text, /^Decompose this image into 3 separate full-canvas registered layers/);
});

test('vendored upstreams keep their licences and load as references, not as extra skills', () => {
  for (const name of ['scroll-craft', 'scroll-world']) {
    assert.match(read(`${skill}/vendor/${name}/LICENSE`), /MIT License/);
    assert.ok(!existsSync(join(root, skill, 'vendor', name, 'SKILL.md')), `${name} must not ship a second SKILL.md`);
    assert.ok(existsSync(join(root, skill, 'vendor', name, 'UPSTREAM-SKILL.md')));
  }
  const provenance = read(`${skill}/PROVENANCE.md`);
  assert.match(provenance, /75d81f74e83692add18cd7a8a8e078b8a887a579/);
  assert.match(provenance, /4c34e4a65763aa2dbdf445bfa554d61f93a5e8d4/);
});

test('W5 stage 06 routes scroll-led pages to this skill', () => {
  assert.match(read('skills/workflows/w5-web-design/stages/06_build/CONTEXT.md'), /skills\/scroll-world\/SKILL\.md/);
  const registry = JSON.parse(read('skills/workflows/registry.json'));
  assert.ok(registry.localSkills.some((s) => s.id === 'scroll-world' && s.path === `${skill}/SKILL.md`));
});

test('every vendored ScrollCraft reference is routed from at least one stage', () => {
  const refs = readdirSync(join(root, skill, 'vendor/scroll-craft/references'));
  const contracts = stages.map((stage) => read(`${skill}/stages/${stage}/CONTEXT.md`)).join('\n');
  for (const ref of refs) assert.ok(contracts.includes(`vendor/scroll-craft/references/${ref}`), ref);
});

test('walker and story engines are routed, parse, and pull in no dependency', () => {
  const router = read(`${skill}/SKILL.md`);
  for (const doc of ['walker.md', 'story-scroll.md']) assert.ok(router.includes(`_shared/${doc}`), doc);
  for (const file of ['walker.js', 'story.js']) {
    execFileSync(process.execPath, ['--check', join(root, skill, 'walker', file)]);
    assert.doesNotMatch(read(`${skill}/walker/${file}`), /\bimport\s|require\(/, `${file} stays dependency-free`);
  }
});
