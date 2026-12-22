import assert from 'node:assert/strict';
import { access, cp, mkdir, mkdtemp, readFile, readdir, rm, unlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createWorkspace } from '../scripts/factory-new.mjs';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(testDir, '..');
const createScript = path.join(repoRoot, 'scripts', 'factory-new.mjs');
const doctorScript = path.join(repoRoot, 'scripts', 'factory-doctor.mjs');

function run(script, args) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
}

test('one-click factory creates and validates an ICM workspace safely', async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'vibe-factory-'));
  const target = path.join(tempRoot, 'neighborhood-health-guide');

  try {
    const created = run(createScript, [
      '--name', 'Neighborhood "Health" $& Guide',
      '--target', target,
      '--mode', 'greenfield',
      '--domain', 'health and ecology',
      '--audience', 'urban youth and seniors',
    ]);
    assert.equal(created.status, 0, created.stderr);
    assert.match(created.stdout, /Factory Doctor: PASS/);
    assert.match(created.stdout, /Next stage: stages\/00_intake\/CONTEXT.md/);

    await access(path.join(target, 'stages', '04_verify', 'output', '.gitkeep'));
    const activationFiles = [
      'vibe-engineering/SKILL.md',
      'vibe-engineering/references/activation-spine.md',
      'vibe-engineering/scripts/preflight.mjs',
      'INDEX.md', 'workflows/INDEX.md', 'workflows/registry.json',
      'workflows/humanlayer/show-me/SKILL.md',
      'workflows/humanlayer/PROVENANCE.md', 'workflows/humanlayer/LICENSE',
    ];
    for (const relative of activationFiles) {
      assert.deepEqual(await readFile(path.join(target, '.vibe', 'skills', relative)),
        await readFile(path.join(repoRoot, 'skills', relative)), relative);
    }
    const manifest = JSON.parse(await readFile(path.join(target, '.vibe/manifest.json'), 'utf8'));
    assert.equal(manifest.cascadiaTopology, '.vibe/CASCADIA-OPERATING-TOPOLOGY.md');
    assert.deepEqual(await readFile(path.join(target, manifest.cascadiaTopology)), await readFile(path.join(repoRoot, 'docs/architecture/CASCADIA-OPERATING-TOPOLOGY.md')));
    assert.match(await readFile(path.join(target, 'AGENTS.md'), 'utf8'), /CASCADIA-OPERATING-TOPOLOGY\.md/);
    assert.equal(manifest.houseSkill, '.vibe/skills/vibe-engineering/SKILL.md');
    assert.equal(manifest.mode, 'greenfield');
    assert.ok(manifest.sourceCommit === null || /^[0-9a-f]{40}$/.test(manifest.sourceCommit));
    const { assess } = await import(pathToFileURL(path.join(target, '.vibe/skills/vibe-engineering/scripts/preflight.mjs')).href);
    const result = assess(target, { run: () => ({ status: 127, stdout: '' }) });
    assert.equal(result.checks.activation, true);
    assert.equal(result.checks.showMe, true);
    assert.equal(result.checks.catalog, true);
    assert.equal(result.status, 'HOLD', 'Absent runtime or ledger must not pass');
    await assert.rejects(access(path.join(target, '.beads')), { code: 'ENOENT' });
    const topologyPath = path.join(target, manifest.cascadiaTopology);
    const topologySource = await readFile(topologyPath);
    await unlink(topologyPath);
    assert.notEqual(run(doctorScript, [target]).status, 0, 'Missing map must be detected');
    await writeFile(topologyPath, topologySource);
    const activationPath = path.join(target, '.vibe/skills/vibe-engineering/references/activation-spine.md');
    const activationSource = await readFile(activationPath);
    await unlink(activationPath);
    const brokenActivation = run(doctorScript, [target]);
    assert.notEqual(brokenActivation.status, 0);
    assert.match(brokenActivation.stderr, /Missing required file: .*activation-spine\.md/);
    await writeFile(activationPath, activationSource);

    const projectYaml = await readFile(path.join(target, 'PROJECT.yaml'), 'utf8');
    assert.match(projectYaml, /name: "Neighborhood \\"Health\\" \$& Guide"/);
    const generatedReadme = await readFile(path.join(target, 'README.md'), 'utf8');
    assert.match(generatedReadme, /# Neighborhood "Health" \$& Guide/);
    assert.doesNotMatch(generatedReadme, /\{\{PROJECT_NAME\}\}/);

    const verified = run(doctorScript, [target]);
    assert.equal(verified.status, 0, verified.stderr);
    assert.match(verified.stdout, /Vibe Factory Doctor: PASS/);

    const judgeContract = await readFile(path.join(target, 'stages', '06_judge', 'CONTEXT.md'), 'utf8');
    assert.match(judgeContract, /Return only SHIP or HOLD/);
    assert.doesNotMatch(judgeContract, /SHIP, HOLD, or BLOCKED/);

    const projectControlPath = path.join(target, 'PROJECT.yaml');
    const originalProjectControl = await readFile(projectControlPath, 'utf8');
    await writeFile(
      projectControlPath,
      originalProjectControl.replace('  status: discovery', '  status: structure_ready'),
      'utf8',
    );
    const invalidProjectStatus = run(doctorScript, [target]);
    assert.notEqual(invalidProjectStatus.status, 0);
    assert.match(invalidProjectStatus.stderr, /unsupported project.status: structure_ready/);
    await writeFile(projectControlPath, originalProjectControl, 'utf8');

    await writeFile(
      projectControlPath,
      originalProjectControl.replace(/^project:/m, 'portfolio:'),
      'utf8',
    );
    const missingProjectMapping = run(doctorScript, [target]);
    assert.notEqual(missingProjectMapping.status, 0);
    assert.match(missingProjectMapping.stderr, /top-level project mapping/);
    await writeFile(projectControlPath, originalProjectControl, 'utf8');

    await writeFile(
      projectControlPath,
      originalProjectControl.replace(/^  id:.*$/m, '  id: null # confirm during intake'),
      'utf8',
    );
    const nullProjectId = run(doctorScript, [target]);
    assert.notEqual(nullProjectId.status, 0);
    assert.match(nullProjectId.stderr, /project.id must be a string/);
    assert.match(nullProjectId.stderr, /project.id must be a non-placeholder value/);
    await writeFile(projectControlPath, originalProjectControl, 'utf8');

    await writeFile(
      projectControlPath,
      originalProjectControl.replace('  approved_stack: []', '  approved_stack: react'),
      'utf8',
    );
    const scalarApprovedStack = run(doctorScript, [target]);
    assert.notEqual(scalarApprovedStack.status, 0);
    assert.match(scalarApprovedStack.stderr, /project.approved_stack must be a list/);
    await writeFile(projectControlPath, originalProjectControl, 'utf8');

    const securityPath = path.join(target, 'SECURITY.md');
    const originalSecurity = await readFile(securityPath, 'utf8');
    await writeFile(securityPath, '', 'utf8');
    const emptySecurity = run(doctorScript, [target]);
    assert.notEqual(emptySecurity.status, 0);
    assert.match(emptySecurity.stderr, /Required control file is empty: SECURITY.md/);
    await writeFile(securityPath, originalSecurity, 'utf8');

    await unlink(securityPath);
    const missingSecurity = run(doctorScript, [target]);
    assert.notEqual(missingSecurity.status, 0);
    assert.match(missingSecurity.stderr, /Missing required file: SECURITY.md/);
    await writeFile(securityPath, originalSecurity, 'utf8');

    const statePath = path.join(target, '.factory', 'state.json');
    const originalState = await readFile(statePath, 'utf8');
    await writeFile(statePath, '{not-valid-json', 'utf8');
    const malformedState = run(doctorScript, [target]);
    assert.notEqual(malformedState.status, 0);
    assert.match(malformedState.stderr, /Invalid JSON in \.factory\/state.json/);

    await writeFile(statePath, `${JSON.stringify({
      schemaVersion: 2,
      project: { name: 'Neighborhood Health Guide', slug: 'neighborhood-health-guide' },
    })}\n`, 'utf8');
    const unsupportedState = run(doctorScript, [target]);
    assert.notEqual(unsupportedState.status, 0);
    assert.match(unsupportedState.stderr, /Unsupported factory state schema version: 2/);

    const invalidStageState = JSON.parse(originalState);
    invalidStageState.currentStage = '99_missing';
    await writeFile(statePath, `${JSON.stringify(invalidStageState, null, 2)}\n`, 'utf8');
    const unsupportedCurrentStage = run(doctorScript, [target]);
    assert.notEqual(unsupportedCurrentStage.status, 0);
    assert.match(unsupportedCurrentStage.stderr, /unsupported currentStage: 99_missing/);
    await writeFile(statePath, originalState, 'utf8');

    const visionPath = path.join(target, 'stages', '01_vision', 'CONTEXT.md');
    const originalVision = await readFile(visionPath, 'utf8');
    await writeFile(
      visionPath,
      `${originalVision.replace(/^## Inputs$/m, '')}\n\`\`\`markdown\n\`\`\` trailing text\n## Inputs\n\`\`\`\n`,
      'utf8',
    );
    const trailingFenceText = run(doctorScript, [target]);
    assert.notEqual(trailingFenceText.status, 0);
    assert.match(trailingFenceText.stderr, /Stage 01_vision is missing section: ## Inputs/);

    await writeFile(
      visionPath,
      `${originalVision.replace(/^## Inputs$/m, '')}\n\`\`\`markdown\n    \`\`\`\n## Inputs\n\`\`\`\n`,
      'utf8',
    );
    const overIndentedFence = run(doctorScript, [target]);
    assert.notEqual(overIndentedFence.status, 0);
    assert.match(overIndentedFence.stderr, /Stage 01_vision is missing section: ## Inputs/);
    await writeFile(visionPath, originalVision, 'utf8');

    await unlink(path.join(target, 'references', 'README.md'));
    const missingReferences = run(doctorScript, [target]);
    assert.notEqual(missingReferences.status, 0);
    assert.match(missingReferences.stderr, /Missing required file: references\/README.md/);
    await writeFile(path.join(target, 'references', 'README.md'), '# Project references\n', 'utf8');

    const tokenTarget = path.join(tempRoot, 'token-target');
    const nonCascading = run(createScript, [
      '--name', 'Use {{PROJECT_SLUG}} Now',
      '--target', tokenTarget,
    ]);
    assert.equal(nonCascading.status, 0, nonCascading.stderr);
    const tokenReadme = await readFile(path.join(tokenTarget, 'README.md'), 'utf8');
    assert.match(tokenReadme, /^# Use \{\{PROJECT_SLUG\}\} Now$/m);
    assert.doesNotMatch(tokenReadme, /# Use use-project-slug-now Now/);
    const tokenProjectYaml = await readFile(path.join(tokenTarget, 'PROJECT.yaml'), 'utf8');
    assert.match(tokenProjectYaml, /name: "Use \{\{PROJECT_SLUG\}\} Now"/);

    const typoTarget = path.join(tempRoot, 'typo-target');
    const unknownOption = run(createScript, [
      '--name', 'Typo Guard',
      '--target', typoTarget,
      '--mod', 'brownfield',
    ]);
    assert.notEqual(unknownOption.status, 0);
    assert.match(unknownOption.stderr, /Unknown option: --mod/);
    await assert.rejects(access(typoTarget));

    const overwriteAttempt = run(createScript, [
      '--name', 'Neighborhood Health Guide',
      '--target', target,
    ]);
    assert.notEqual(overwriteAttempt.status, 0);
    assert.match(overwriteAttempt.stderr, /Refusing to overwrite non-empty target/);

    await unlink(path.join(target, 'stages', '04_verify', 'CONTEXT.md'));
    const broken = run(doctorScript, [target]);
    assert.notEqual(broken.status, 0);
    assert.match(broken.stderr, /Missing stage contract: stages\/04_verify\/CONTEXT.md/);
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});

test('failed scaffold is transactional and preserves an existing empty target', async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'vibe-factory-transaction-'));
  const target = path.join(tempRoot, 'empty-target');
  const brokenSource = path.join(tempRoot, 'missing-source');

  try {
    await mkdir(target, { recursive: true });
    await assert.rejects(
      createWorkspace({
        name: 'Broken Factory Example',
        target,
        mode: 'greenfield',
        domain: 'science',
        audience: 'urban youth and seniors',
      }, brokenSource),
    );
    assert.deepEqual(await readdir(target), []);
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});

test('concurrent writes to an initially empty target are preserved', async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'vibe-factory-race-'));
  const target = path.join(tempRoot, 'empty-target');
  const sentinelPath = path.join(target, 'do-not-delete.txt');

  try {
    await mkdir(target, { recursive: true });
    await assert.rejects(
      createWorkspace({
        name: 'Concurrent Write Guard',
        target,
        mode: 'greenfield',
        domain: 'science',
        audience: 'urban youth and seniors',
      }, repoRoot, {
        beforeCommit: async () => {
          await writeFile(sentinelPath, 'owned by another process\n', 'utf8');
        },
      }),
    );
    assert.equal(await readFile(sentinelPath, 'utf8'), 'owned by another process\n');
    assert.deepEqual(await readdir(target), ['do-not-delete.txt']);
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});

test('sales funnel preset routes a normal ICM workspace to the canonical blueprint', async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'vibe-sales-funnel-'));
  const target = path.join(tempRoot, 'sales-funnel');
  try {
    const generated = run(createScript, [
      '--name', 'Speed to Lead',
      '--mode', 'brownfield',
      '--preset', 'sales-funnel',
      '--target', target,
    ]);
    assert.equal(generated.status, 0, generated.stderr);
    assert.match(generated.stdout, /Sales funnel blueprint: references\/SALES_FUNNEL\.md/);
    const context = await readFile(path.join(target, 'CONTEXT.md'), 'utf8');
    assert.match(context, /\]\(references\/SALES_FUNNEL\.md\)/);
    const copied = await readFile(path.join(target, 'references', 'SALES_FUNNEL.md'), 'utf8');
    const source = await readFile(path.join(repoRoot, 'skills/workflows/w5-web-design/_shared/sales-funnel-blueprint.md'), 'utf8');
    assert.equal(copied, source);
    const state = JSON.parse(await readFile(path.join(target, '.factory', 'state.json'), 'utf8'));
    assert.equal(state.currentStage, '00_intake');
    assert.deepEqual(state.completedStages, []);
    assert.equal(state.project.preset, 'sales-funnel');
    const doctor = run(doctorScript, [target]);
    assert.equal(doctor.status, 0, doctor.stderr);

    const rejectedTarget = path.join(tempRoot, 'rejected');
    const rejected = run(createScript, [
      '--name', 'Invalid preset',
      '--preset', 'unknown',
      '--target', rejectedTarget,
    ]);
    assert.notEqual(rejected.status, 0);
    assert.match(rejected.stderr, /--preset must be sales-funnel/);
    await assert.rejects(access(rejectedTarget), { code: 'ENOENT' });
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});

test('source provenance is captured before generating an unignored in-tree workspace', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'vibe-source-pin-'));
  const source = path.join(root, 'source');
  try {
    await mkdir(source);
    for (const rel of ['factory/icm/template', 'factory/vendor/security-audit-skill', 'skills', 'docs/architecture/CASCADIA-OPERATING-TOPOLOGY.md',
      'scripts/factory-doctor.mjs', 'scripts/factory-control.mjs', 'scripts/security-audit-gate.mjs', 'package.json']) {
      await mkdir(path.dirname(path.join(source, rel)), { recursive: true });
      await cp(path.join(repoRoot, rel), path.join(source, rel), { recursive: true });
    }
    const git = (...args) => {
      const r = spawnSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', ...args], { cwd: source, encoding: 'utf8' });
      assert.equal(r.status, 0, r.stderr);
      return r.stdout.trim();
    };
    git('init', '-q');
    git('add', '.');
    git('commit', '-qm', 'fixture');
    const head = git('rev-parse', 'HEAD');
    assert.equal(git('status', '--porcelain'), '');
    const opts = { name: 'Pin test', mode: 'greenfield', domain: 'test', audience: 'test' };
    const first = path.join(source, 'generated');
    await createWorkspace({ ...opts, target: first }, source);
    const pin = JSON.parse(await readFile(path.join(first, '.vibe/manifest.json'), 'utf8'));
    assert.equal(pin.sourceCommit, head);
    assert.equal(pin.pinStatus, 'SOURCE_OBSERVED_APPROVAL_REQUIRED');
    assert.notEqual(git('status', '--porcelain'), '');
    const second = path.join(root, 'dirty-source-output');
    await createWorkspace({ ...opts, target: second }, source);
    const dirty = JSON.parse(await readFile(path.join(second, '.vibe/manifest.json'), 'utf8'));
    assert.equal(dirty.sourceCommit, null);
    assert.equal(dirty.pinStatus, 'UNVERIFIED_SOURCE');
  } finally { await rm(root, { recursive: true, force: true }); }
});
