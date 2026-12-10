import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createWorkspace } from '../scripts/factory-new.mjs';
import { coldWalk, review, shipGate } from '../scripts/factory-control.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function git(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
}


async function writeHardenedReviewReceipts(evidence, candidate) {
  await writeFile(path.join(evidence, 'no-slop-review.json'), JSON.stringify({ schemaVersion: 1, status: 'PASS', candidate, reviewerId: 'slop-reviewer', artifact: 'candidate', categories: { idea: 'PASS', strategy: 'NOT_APPLICABLE', copy: 'NOT_APPLICABLE', ui: 'NOT_APPLICABLE', architecture: 'PASS', code: 'PASS', business: 'NOT_APPLICABLE', production: 'PASS' }, findings: [], evidenceExamined: ['diff', 'tests'], generatedAt: new Date().toISOString() }));
  await writeFile(path.join(evidence, 'subtraction-review.json'), JSON.stringify({ schemaVersion: 1, status: 'NOT_APPLICABLE', applicability: 'NON_USER_FACING', candidate, reviewerId: 'subtraction-reviewer', artifact: 'gate fixture', reason: 'no user-facing surface', generatedAt: new Date().toISOString() }));
  await writeFile(path.join(evidence, 'voice-call-proof.json'), JSON.stringify({ schemaVersion: 1, status: 'NOT_APPLICABLE', applicability: 'NON_VOICE', candidate, reviewerId: 'voice-reviewer', reason: 'no voice or call surface', generatedAt: new Date().toISOString() }));
  await writeSecurityAuditReceipts(evidence, candidate);
}

async function writeSecurityAuditReceipts(evidence, candidate, overrides = {}) {
  const findings = JSON.stringify(overrides.counts?.confirmed?.medium ? [confirmedFinding('medium')] : []);
  await writeFile(path.join(evidence, 'security-audit-findings.json'), findings);
  const runs = await writeRunEvidence(path.dirname(path.dirname(evidence)), candidate, 'docs/evidence/security-audit-findings.json');
  const receipt = {
    schemaVersion: 1,
    test: 'security-audit-gate',
    runs,
    status: 'PASS',
    candidate,
    findingsPath: 'docs/evidence/security-audit-findings.json',
    findingsSha256: createHash('sha256').update(findings).digest('hex'),
    validatorPassed: true,
    runCount: 2,
    auditorId: 'security-auditor-1',
    builderId: 'builder-1',
    counts: { confirmed: { critical: 0, high: 0, medium: 0, low: 0, informational: 0 }, needsValidation: 0, rejected: 0 },
    dispositions: [],
    failures: [],
    generatedAt: new Date().toISOString(),
    ...overrides,
  };
  await writeFile(path.join(evidence, 'security-audit.json'), JSON.stringify(receipt));
}

async function writeRunEvidence(target, candidate, findingsPath) {
  const sha = createHash('sha256').update(await readFile(path.join(target, findingsPath))).digest('hex');
  const refs = [];
  for (let n=1;n<=2;n++) {
    const rel = `audit-run-${n}.json`;
    await writeFile(path.join(target, rel), JSON.stringify({ runId: `run-${n}`, candidate, auditorId: 'auditor-1', status: 'completed', completedAt: new Date().toISOString(), findingsPath, findingsSha256: sha }));
    refs.push(rel);
  }
  const bound = [];
  for (const rel of refs) bound.push({ path: rel, sha256: createHash('sha256').update(await readFile(path.join(target, rel))).digest('hex') });
  await writeFile(path.join(target,'runs.json'), JSON.stringify(refs));
  return bound;
}

function confirmedFinding(severity = 'medium', fingerprint = 'src-handler-missing-check') {
  const source = (kind, file, line) => ({ kind, file, line, scope: 'handle', description: 'Attacker data reaches the operation.' });
  return {
    verdict: 'confirmed',
    fingerprint,
    title: 'Missing ownership check',
    description: 'An attacker can reach an operation without the intended ownership check.',
    root_cause: 'handle omits the ownership check before changing the object.',
    intended_behavior: "Only the object's owner can change it.",
    trace: [source('entrypoint', 'src/handler.c', 10), source('propagation', 'src/model.c', 20), source('sink', 'src/store.c', 30)],
    evidence: [{ file: 'src/handler.c', line: 10, description: 'The source performs the operation without the required check.' }],
    conditions: [],
    execution: {
      attacker_perspective: 'An unprivileged remote user with their own account.',
      payloads: ['An object identifier owned by another user.'],
      instructions: ['Submit the identifier through the public operation.'],
      observed_result: "The other user's object changes.",
    },
    remediation: { strategy: 'Check ownership before the state change.' },
    severity: {
      likelihood: { score: 'medium', reason: 'The operation is directly reachable.' },
      impact: { score: severity, reason: 'The attacker changes one protected object.' },
      overall_severity: severity,
    },
    confidence: { score: 'high', reason: 'The source path and result were reproduced.' },
  };
}

async function initRepoWithEvidence(tmp) {
  const target = path.join(tmp, 'repo');
  await mkdir(target);
  git(target, 'init');
  git(target, 'config', 'user.email', 'factory@test.invalid');
  git(target, 'config', 'user.name', 'Factory Test');
  await mkdir(path.join(target, 'docs', 'evidence'), { recursive: true });
  await writeFile(path.join(target, 'a'), 'a');
  git(target, 'add', '.');
  git(target, 'commit', '-m', 'candidate');
  const candidate = git(target, 'rev-parse', 'HEAD');
  const evidence = path.join(target, 'docs', 'evidence');
  await writeHardenedReviewReceipts(evidence, candidate);
  await writeFile(path.join(evidence, 'ultimate-bug-scan.json'), JSON.stringify({ status: 'PASS', candidate, scanStatus: 'ok', exitCode: 0, totals: { critical: 0, warning: 0 } }));
  await writeFile(path.join(evidence, 'open-code-review.json'), JSON.stringify({ status: 'PASS', candidate }));
  await writeFile(path.join(evidence, 'icm-cold-walk.json'), JSON.stringify({ status: 'PASS', candidate }));
  await writeFile(path.join(evidence, 'independent-review.json'), JSON.stringify({ status: 'PASS', candidate, builderId: 'builder', reviewerId: 'reviewer' }));
  await writeFile(path.join(evidence, 'simplicity-review.json'), JSON.stringify({ status: 'PASS', candidate, reviewerId: 'simplicity', frontDoor: 'one chat', before: {}, after: {}, visualEvidence: ['before.png'], functionalEvidence: ['journey'], operatorRecoveryPath: 'runbook' }));
  await writeFile(path.join(evidence, 'judge-verdict.json'), JSON.stringify({ verdict: 'SHIP', candidate }));
  await writeFile(path.join(evidence, 'mission-v2-release.json'), JSON.stringify({ schemaVersion: 2, status: 'NOT_APPLICABLE', applicability: 'NON_WEB', candidate, decision: 'NOT APPLICABLE', reason: 'gate fixture is not a web product', workLog: {}, proofMatrix: {}, unverifiedItems: [], independentReview: {}, rollback: 'git revert', generatedAt: new Date().toISOString() }));
  return { target, candidate, evidence };
}

test('cold ICM walk traverses every one-job stage and emits an actionable next step', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'vibe-hard-gate-'));
  try {
    const target = path.join(tmp, 'project');
    await createWorkspace(
      { name: 'Hard Gate', target, mode: 'brownfield', domain: 'factory', audience: 'owners' },
      root,
    );
    const result = await coldWalk(target);
    assert.equal(result.status, 'PASS', JSON.stringify(result.failures));
    assert.equal(result.visited.length, 9);
    assert.match(result.nextAction, /stages\/00_intake\/CONTEXT\.md/);
    const judge = path.join(target, 'stages', '06_judge', 'CONTEXT.md');
    await writeFile(judge, (await readFile(judge, 'utf8')).replace('One job:', 'Job:'));
    assert.equal((await coldWalk(target)).status, 'HOLD');
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});


test('OCR receipt cannot pass on a zero exit without fresh structured output', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'vibe-ocr-receipt-'));
  try {
    const target = path.join(tmp, 'repo');
    await mkdir(target);
    git(target, 'init');
    git(target, 'config', 'user.email', 'factory@test.invalid');
    git(target, 'config', 'user.name', 'Factory Test');
    await writeFile(path.join(target, 'a'), 'a');
    git(target, 'add', '.');
    git(target, 'commit', '-m', 'base');
    const base = git(target, 'rev-parse', 'HEAD');
    const runner = () => ({ status: 0, stdout: '', stderr: '' });
    const receipt = await review(target, { base, candidate: base, runner });
    assert.equal(receipt.status, 'HOLD');
    assert.equal(receipt.resultFileSha256, null);
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});

test('ship gate blocks missing receipts and stale OCR candidate', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'vibe-ship-gate-'));
  try {
    const target = path.join(tmp, 'repo');
    await mkdir(target);
    git(target, 'init');
    git(target, 'config', 'user.email', 'factory@test.invalid');
    git(target, 'config', 'user.name', 'Factory Test');
    await mkdir(path.join(target, 'docs', 'evidence'), { recursive: true });
    await writeFile(path.join(target, 'a'), 'a');
    git(target, 'add', '.');
    git(target, 'commit', '-m', 'base');
    const base = git(target, 'rev-parse', 'HEAD');
    let result = await shipGate(target, { candidate: base });
    assert.equal(result.status, 'HOLD');
    assert.ok(result.failures.length >= 4);
    const evidence = path.join(target, 'docs', 'evidence');
    await writeHardenedReviewReceipts(evidence, base);
    await writeFile(
      path.join(evidence, 'ultimate-bug-scan.json'),
      JSON.stringify({ status: 'PASS', candidate: base, scanStatus: 'ok', exitCode: 0, totals: { critical: 0, warning: 0 } }),
    );
    await writeFile(
      path.join(evidence, 'open-code-review.json'),
      JSON.stringify({ status: 'PASS', candidate: '0'.repeat(40) }),
    );
    await writeFile(
      path.join(evidence, 'simplicity-review.json'),
      JSON.stringify({ status: 'PASS', candidate: base, reviewerId: 'simplicity-reviewer-1', frontDoor: 'one chat', before: { inputs: 2 }, after: { inputs: 1 }, visualEvidence: ['screenshot.png'], functionalEvidence: ['journey test'], operatorRecoveryPath: 'runbook.md' }),
    );
    await writeFile(
      path.join(evidence, 'mission-v2-release.json'),
      JSON.stringify({ schemaVersion: 2, status: 'NOT_APPLICABLE', applicability: 'NON_WEB', candidate: base, decision: 'NOT APPLICABLE', reason: 'gate fixture is not a web product', workLog: {}, proofMatrix: {}, unverifiedItems: [], independentReview: {}, rollback: 'git revert', generatedAt: new Date().toISOString() }),
    );
    await writeFile(path.join(evidence, 'icm-cold-walk.json'), JSON.stringify({ status: 'PASS', candidate: base }));
    await writeFile(
      path.join(evidence, 'independent-review.json'),
      JSON.stringify({ status: 'PASS', candidate: base, builderId: 'builder-1', reviewerId: 'reviewer-1' }),
    );
    await writeFile(path.join(evidence, 'judge-verdict.json'), JSON.stringify({ verdict: 'SHIP', candidate: base }));
    result = await shipGate(target, { candidate: base });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /stale/);
    await writeFile(
      path.join(evidence, 'open-code-review.json'),
      JSON.stringify({ status: 'PASS', candidate: base }),
    );
    await writeFile(
      path.join(evidence, 'independent-review.json'),
      JSON.stringify({ status: 'PASS', candidate: base, builderId: 'same', reviewerId: 'same' }),
    );
    result = await shipGate(target, { candidate: base });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /builder cannot be the independent reviewer/);
    await writeFile(
      path.join(evidence, 'independent-review.json'),
      JSON.stringify({ status: 'PASS', candidate: base, builderId: 'builder-1', reviewerId: 'reviewer-1' }),
    );
    await writeFile(
      path.join(evidence, 'ultimate-bug-scan.json'),
      JSON.stringify({ status: 'HOLD', candidate: base, scanStatus: 'partial', exitCode: 2, totals: { critical: 0, warning: 0 } }),
    );
    result = await shipGate(target, { candidate: base });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /Ultimate Bug Scanner/);
    await writeFile(
      path.join(evidence, 'ultimate-bug-scan.json'),
      JSON.stringify({ status: 'PASS', candidate: base, scanStatus: 'ok', exitCode: 0, totals: { critical: 0, warning: 0 } }),
    );
    result = await shipGate(target, { candidate: base });
    assert.equal(result.status, 'SHIP');
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});


test('ship gate requires exact-candidate Instinct simplicity evidence for software', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'vibe-simplicity-gate-'));
  try {
    const target = path.join(tmp, 'repo');
    await mkdir(target);
    git(target, 'init');
    git(target, 'config', 'user.email', 'factory@test.invalid');
    git(target, 'config', 'user.name', 'Factory Test');
    await mkdir(path.join(target, 'docs', 'evidence'), { recursive: true });
    await writeFile(path.join(target, 'a'), 'a');
    git(target, 'add', '.');
    git(target, 'commit', '-m', 'candidate');
    const candidate = git(target, 'rev-parse', 'HEAD');
    const evidence = path.join(target, 'docs', 'evidence');
    await writeHardenedReviewReceipts(evidence, candidate);
    await writeFile(path.join(evidence, 'ultimate-bug-scan.json'), JSON.stringify({ status: 'PASS', candidate, scanStatus: 'ok', exitCode: 0, totals: { critical: 0, warning: 0 } }));
    await writeFile(path.join(evidence, 'open-code-review.json'), JSON.stringify({ status: 'PASS', candidate }));
    await writeFile(path.join(evidence, 'icm-cold-walk.json'), JSON.stringify({ status: 'PASS', candidate }));
    await writeFile(path.join(evidence, 'independent-review.json'), JSON.stringify({ status: 'PASS', candidate, builderId: 'builder', reviewerId: 'reviewer' }));
    await writeFile(path.join(evidence, 'judge-verdict.json'), JSON.stringify({ verdict: 'SHIP', candidate }));
    await writeFile(path.join(evidence, 'mission-v2-release.json'), JSON.stringify({ schemaVersion: 2, status: 'NOT_APPLICABLE', applicability: 'NON_WEB', candidate, decision: 'NOT APPLICABLE', reason: 'simplicity fixture is not a web product', workLog: {}, proofMatrix: {}, unverifiedItems: [], independentReview: {}, rollback: 'git revert', generatedAt: new Date().toISOString() }));
    let result = await shipGate(target, { candidate });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /simplicity-review|Simplicity Review/);
    await writeFile(path.join(evidence, 'simplicity-review.json'), JSON.stringify({ status: 'PASS', candidate: '0'.repeat(40), reviewerId: 'simplicity-reviewer', frontDoor: 'one chat', before: {}, after: {}, visualEvidence: ['before.png'], functionalEvidence: ['journey'], operatorRecoveryPath: 'runbook' }));
    result = await shipGate(target, { candidate });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /stale/);
    await writeFile(path.join(evidence, 'simplicity-review.json'), JSON.stringify({ status: 'PASS', candidate, reviewerId: 'simplicity-reviewer', frontDoor: 'one chat', before: { surfaces: 3 }, after: { surfaces: 1 }, visualEvidence: ['before.png', 'after.png'], functionalEvidence: ['primary journey'], operatorRecoveryPath: 'runbook' }));
    result = await shipGate(target, { candidate });
    assert.equal(result.status, 'SHIP');
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});


test('MISSION v2 is the final exact-candidate web release gate', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'vibe-mission-v2-gate-'));
  try {
    const target = path.join(tmp, 'repo');
    await mkdir(target);
    git(target, 'init');
    git(target, 'config', 'user.email', 'factory@test.invalid');
    git(target, 'config', 'user.name', 'Factory Test');
    await mkdir(path.join(target, 'docs', 'evidence'), { recursive: true });
    await writeFile(path.join(target, 'a'), 'a');
    git(target, 'add', '.'); git(target, 'commit', '-m', 'candidate');
    const candidate = git(target, 'rev-parse', 'HEAD');
    const evidence = path.join(target, 'docs', 'evidence');
    await writeHardenedReviewReceipts(evidence, candidate);
    await writeFile(path.join(evidence, 'ultimate-bug-scan.json'), JSON.stringify({ status: 'PASS', candidate, scanStatus: 'ok', exitCode: 0, totals: { critical: 0, warning: 0 } }));
    await writeFile(path.join(evidence, 'open-code-review.json'), JSON.stringify({ status: 'PASS', candidate }));
    await writeFile(path.join(evidence, 'icm-cold-walk.json'), JSON.stringify({ status: 'PASS', candidate }));
    await writeFile(path.join(evidence, 'independent-review.json'), JSON.stringify({ status: 'PASS', candidate, builderId: 'builder', reviewerId: 'reviewer' }));
    await writeFile(path.join(evidence, 'simplicity-review.json'), JSON.stringify({ status: 'PASS', candidate, reviewerId: 'simplicity', frontDoor: 'one chat', before: {}, after: {}, visualEvidence: ['before.png'], functionalEvidence: ['journey'], operatorRecoveryPath: 'runbook' }));
    await writeFile(path.join(evidence, 'judge-verdict.json'), JSON.stringify({ verdict: 'SHIP', candidate }));
    const receipt = { schemaVersion: 2, status: 'PASS', applicability: 'WEB', candidate, decision: 'PREVIEW VERIFIED', workLog: { mode: 'brownfield', outcome: 'usable site', target: 'mobile visitor', constraints: ['preserve copy'], contentPolicy: 'LOCKED', proof: ['viewports'], ownership: 'owner/repo/host', commercialValue: 'time saved' }, proofMatrix: { staticAndRoutes: 'PASS', browserViewports: 'PASS', interactions: 'PASS', visualEvidence: 'PASS', accessibility: 'PASS', performance: 'PASS', deployment: 'NOT_YET_RELEASED' }, unverifiedItems: [{ item: 'unknown social link', handling: 'BLOCKS_RELEASE' }], independentReview: { reviewerId: 'mission-reviewer', score: 9, p0Remaining: 0, p1Remaining: 0 }, rollback: 'candidate~1', generatedAt: new Date().toISOString() };
    await writeFile(path.join(evidence, 'mission-v2-release.json'), JSON.stringify(receipt));
    let result = await shipGate(target, { candidate });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /UNVERIFIED/);
    receipt.unverifiedItems[0].handling = 'PRESERVED_CURRENT_WORKING_DESTINATION';
    await writeFile(path.join(evidence, 'mission-v2-release.json'), JSON.stringify(receipt));
    result = await shipGate(target, { candidate });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /HTTPS release gate/);
    const origin = 'https://site.example';
    await writeFile(path.join(target, 'docs', 'release-https-origins.json'), JSON.stringify([origin]));
    await writeFile(path.join(evidence, 'https-release.json'), JSON.stringify({
      status: 'PASS', candidate, checkedAt: new Date().toISOString(),
      checks: [{ origin, finalOrigin: origin, ok: true, httpStatus: 308, expiresAt: new Date(Date.now() + 86400000).toISOString() }],
    }));
    await writeFile(path.join(evidence, 'mission-v2-release.json'), JSON.stringify(receipt));
    result = await shipGate(target, { candidate });
    assert.equal(result.status, 'SHIP');
    receipt.workLog.contentPolicy = '';
    await writeFile(path.join(evidence, 'mission-v2-release.json'), JSON.stringify(receipt));
    result = await shipGate(target, { candidate });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /contentPolicy|content policy/);
  } finally { await rm(tmp, { recursive: true, force: true }); }
});


test('hardening receipts fail closed and voice proof enforces consent, latency, QA, and escalation', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'vibe-hardening-receipts-'));
  try {
    const target = path.join(tmp, 'repo');
    await mkdir(target); git(target, 'init'); git(target, 'config', 'user.email', 'factory@test.invalid'); git(target, 'config', 'user.name', 'Factory Test');
    await mkdir(path.join(target, 'docs', 'evidence'), { recursive: true });
    await writeFile(path.join(target, 'a'), 'a'); git(target, 'add', '.'); git(target, 'commit', '-m', 'candidate');
    const candidate = git(target, 'rev-parse', 'HEAD'); const evidence = path.join(target, 'docs', 'evidence');
    await writeFile(path.join(evidence, 'ultimate-bug-scan.json'), JSON.stringify({ status: 'PASS', candidate, scanStatus: 'ok', exitCode: 0, totals: { critical: 0, warning: 0 } }));
    await writeFile(path.join(evidence, 'open-code-review.json'), JSON.stringify({ status: 'PASS', candidate }));
    await writeFile(path.join(evidence, 'icm-cold-walk.json'), JSON.stringify({ status: 'PASS', candidate }));
    await writeFile(path.join(evidence, 'independent-review.json'), JSON.stringify({ status: 'PASS', candidate, builderId: 'builder', reviewerId: 'reviewer' }));
    await writeFile(path.join(evidence, 'simplicity-review.json'), JSON.stringify({ status: 'PASS', candidate, reviewerId: 'simplicity', frontDoor: 'voice call', before: {}, after: {}, visualEvidence: ['call-state.png'], functionalEvidence: ['call journey'], operatorRecoveryPath: 'runbook' }));
    await writeFile(path.join(evidence, 'mission-v2-release.json'), JSON.stringify({ schemaVersion: 2, status: 'NOT_APPLICABLE', applicability: 'NON_WEB', candidate, decision: 'NOT APPLICABLE', reason: 'voice fixture is not web', workLog: {}, proofMatrix: {}, unverifiedItems: [], independentReview: {}, rollback: 'git revert', generatedAt: new Date().toISOString() }));
    await writeFile(path.join(evidence, 'judge-verdict.json'), JSON.stringify({ verdict: 'SHIP', candidate }));
    let result = await shipGate(target, { candidate });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /no-slop|Subtraction|Voice \/ Call/);
    await writeHardenedReviewReceipts(evidence, candidate);
    result = await shipGate(target, { candidate }); assert.equal(result.status, 'SHIP');
    const noSlop = JSON.parse(await readFile(path.join(evidence, 'no-slop-review.json'))); noSlop.candidate = '0'.repeat(40); await writeFile(path.join(evidence, 'no-slop-review.json'), JSON.stringify(noSlop));
    result = await shipGate(target, { candidate }); assert.equal(result.status, 'HOLD'); assert.match(result.failures.join('\n'), /no-slop.*stale/);
    noSlop.candidate = candidate; await writeFile(path.join(evidence, 'no-slop-review.json'), JSON.stringify(noSlop));
    const voice = { schemaVersion: 1, status: 'PASS', applicability: 'CALL_OR_VOICE', candidate, reviewerId: 'voice-reviewer', reason: 'candidate has a live call surface', consent: { identityDisclosure: 'PASS', recordingDisclosure: 'NOT_RECORDED', affirmativeConsent: 'PASS', revocationTest: 'PASS' }, recordingAndTranscripts: { policy: 'NOT_RECORDED', storage: 'NOT_RECORDED', access: 'NOT_RECORDED', retention: 'NOT_RECORDED', redaction: 'NOT_RECORDED', deletionOrExport: 'NOT_RECORDED' }, turnTaking: 'PASS', latency: { status: 'PASS', p50Ms: 700, p95Ms: 2600, budgetMs: 2000 }, interruptionHandling: 'PASS', voiceQa: { intelligibility: 'PASS', identityAndTone: 'PASS', noiseAndDeviceMatrix: 'PASS', failureDisclosure: 'PASS' }, callEscalation: { humanHandoff: 'PASS', emergencyBoundary: 'PASS', failedTransferRecovery: 'PASS', hangupControl: 'PASS' }, evidenceRefs: ['audio-fixture', 'latency-log'], generatedAt: new Date().toISOString() };
    await writeFile(path.join(evidence, 'voice-call-proof.json'), JSON.stringify(voice));
    result = await shipGate(target, { candidate }); assert.equal(result.status, 'HOLD'); assert.match(result.failures.join('\n'), /latency/);
    voice.latency.p95Ms = 1800; voice.consent.affirmativeConsent = 'FAIL'; await writeFile(path.join(evidence, 'voice-call-proof.json'), JSON.stringify(voice));
    result = await shipGate(target, { candidate }); assert.equal(result.status, 'HOLD'); assert.match(result.failures.join('\n'), /consent/);
    voice.consent.affirmativeConsent = 'PASS'; await writeFile(path.join(evidence, 'voice-call-proof.json'), JSON.stringify(voice));
    result = await shipGate(target, { candidate }); assert.equal(result.status, 'SHIP');
  } finally { await rm(tmp, { recursive: true, force: true }); }
});

test('Claude and Codex plugin releases point at the same Vibe core version', async () => {
  const pkg = JSON.parse(await readFile(path.join(root, 'package.json')));
  const claude = JSON.parse(await readFile(path.join(root, '.claude-plugin', 'plugin.json')));
  const codex = JSON.parse(
    await readFile(path.join(root, '.agents', 'plugins', 'marketplace.json')),
  );
  assert.equal(pkg.version, claude.version);
  assert.equal(codex.plugins[0].source.path, './plugins/vibe-engineering');
});

test('ship gate enforces the security audit receipt on the exact candidate', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'vibe-security-gate-'));
  try {
    const { target, candidate, evidence } = await initRepoWithEvidence(tmp);
    let result = await shipGate(target, { candidate });
    assert.equal(result.status, 'SHIP', JSON.stringify(result.failures));
    await rm(path.join(evidence, 'security-audit.json'));
    result = await shipGate(target, { candidate });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /missing security-audit\.json/);
    await writeSecurityAuditReceipts(evidence, candidate, { candidate: '0'.repeat(40) });
    result = await shipGate(target, { candidate });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /security audit receipt is stale/);
    await writeSecurityAuditReceipts(evidence, candidate, { auditorId: 'builder-1' });
    result = await shipGate(target, { candidate });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /builder cannot be the security auditor/);
    await writeSecurityAuditReceipts(evidence, candidate, { runCount: 1 });
    result = await shipGate(target, { candidate });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /at least twice/);
    await writeSecurityAuditReceipts(evidence, candidate, {
      counts: { confirmed: { critical: 1, high: 0, medium: 0, low: 0, informational: 0 }, needsValidation: 0, rejected: 0 },
    });
    result = await shipGate(target, { candidate });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /confirmed critical or high/);
    await writeSecurityAuditReceipts(evidence, candidate, {
      counts: { confirmed: { critical: 0, high: 0, medium: 1, low: 0, informational: 0 }, needsValidation: 0, rejected: 0 },
      dispositions: [{ fingerprint: 'src-handler-missing-check', severity: 'medium', disposition: 'OPEN' }],
    });
    result = await shipGate(target, { candidate });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /FIXED or WAIVED/);
    await writeSecurityAuditReceipts(evidence, candidate, { findingsSha256: '0'.repeat(64) });
    result = await shipGate(target, { candidate });
    assert.equal(result.status, 'HOLD');
    assert.match(result.failures.join('\n'), /does not match the receipt hash/);
    await writeSecurityAuditReceipts(evidence, candidate, {
      counts: { confirmed: { critical: 0, high: 0, medium: 1, low: 0, informational: 0 }, needsValidation: 0, rejected: 0 },
      dispositions: [{ fingerprint: 'src-handler-missing-check', severity: 'medium', disposition: 'WAIVED', note: 'accepted by owner' }],
    });
    result = await shipGate(target, { candidate });
    assert.equal(result.status, 'SHIP', JSON.stringify(result.failures));
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});

test('security audit gate evaluator validates findings and writes the receipt', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'vibe-security-evaluator-'));
  try {
    const target = path.join(tmp, 'repo');
    await mkdir(target);
    git(target, 'init');
    git(target, 'config', 'user.email', 'factory@test.invalid');
    git(target, 'config', 'user.name', 'Factory Test');
    await writeFile(path.join(target, 'a'), 'a');
    git(target, 'add', '.');
    git(target, 'commit', '-m', 'candidate');
    const candidate = git(target, 'rev-parse', 'HEAD');
    const script = path.join(root, 'scripts', 'security-audit-gate.mjs');
    const run = (...args) => spawnSync('node', [script, target, '--runs', 'runs.json', ...args], { encoding: 'utf8' });
    await writeFile(path.join(target, 'findings.json'), JSON.stringify([]));
    await writeRunEvidence(target, candidate, 'findings.json');
    let result = run('--findings', 'findings.json', '--auditor', 'auditor-1', '--builder', 'builder-1');
    assert.equal(result.status, 0, result.stderr);
    let receipt = JSON.parse(await readFile(path.join(target, 'docs', 'evidence', 'security-audit.json'), 'utf8'));
    assert.equal(receipt.status, 'PASS');
    assert.equal(receipt.candidate, candidate);
    assert.equal(receipt.validatorPassed, true);
    const medium = [confirmedFinding('medium')];
    await writeFile(path.join(target, 'findings.json'), JSON.stringify(medium));
    await writeRunEvidence(target, candidate, 'findings.json');
    result = run('--findings', 'findings.json', '--auditor', 'auditor-1', '--builder', 'builder-1');
    assert.equal(result.status, 1);
    receipt = JSON.parse(await readFile(path.join(target, 'docs', 'evidence', 'security-audit.json'), 'utf8'));
    assert.equal(receipt.status, 'HOLD');
    assert.match(receipt.failures.join('\n'), /no recorded FIXED or WAIVED disposition/);
    assert.equal(receipt.counts.confirmed.medium, 1);
    await writeFile(path.join(target, 'dispositions.json'), JSON.stringify([{ fingerprint: 'src-handler-missing-check', disposition: 'FIXED', note: 'fixed in candidate' }]));
    result = run('--findings', 'findings.json', '--auditor', 'auditor-1', '--builder', 'builder-1', '--dispositions', 'dispositions.json');
    assert.equal(result.status, 0, result.stderr);
    receipt = JSON.parse(await readFile(path.join(target, 'docs', 'evidence', 'security-audit.json'), 'utf8'));
    assert.equal(receipt.status, 'PASS');
    await writeFile(path.join(target, 'findings.json'), JSON.stringify([confirmedFinding('critical')]));
    await writeRunEvidence(target, candidate, 'findings.json');
    result = run('--findings', 'findings.json', '--auditor', 'auditor-1', '--builder', 'builder-1', '--dispositions', 'dispositions.json');
    assert.equal(result.status, 1);
    receipt = JSON.parse(await readFile(path.join(target, 'docs', 'evidence', 'security-audit.json'), 'utf8'));
    assert.match(receipt.failures.join('\n'), /confirmed critical/);
    await writeFile(path.join(target, 'findings.json'), '{not json');
    result = run('--findings', 'findings.json', '--auditor', 'auditor-1', '--builder', 'builder-1');
    assert.equal(result.status, 1);
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});

test('security gate blocks medium findings with omitted dispositions and unsupported run claims', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'vibe-security-regression-'));
  try {
    const { target, candidate, evidence } = await initRepoWithEvidence(tmp);
    const findings = JSON.stringify([confirmedFinding('medium')]);
    await writeFile(path.join(evidence, 'security-audit-findings.json'), findings);
    const receipt = JSON.parse(await readFile(path.join(evidence, 'security-audit.json')));
    receipt.findingsSha256 = createHash('sha256').update(findings).digest('hex');
    receipt.counts.confirmed.medium=1; receipt.dispositions=[];
    receipt.runs=await writeRunEvidence(target,candidate,receipt.findingsPath);
    await writeFile(path.join(evidence,'security-audit.json'),JSON.stringify(receipt));
    let result=await shipGate(target,{candidate});
    assert.equal(result.status,'HOLD'); assert.match(result.failures.join('\n'),/missing FIXED or WAIVED/);
    receipt.dispositions=[{ fingerprint:'src-handler-missing-check',severity:'medium',disposition:'FIXED' }];
    await writeFile(path.join(evidence,'security-audit-findings.json'), JSON.stringify([confirmedFinding('high')]));
    receipt.findingsSha256=createHash('sha256').update(await readFile(path.join(evidence,'security-audit-findings.json'))).digest('hex');
    receipt.counts.confirmed={critical:0,high:0,medium:0,low:0,informational:0};receipt.dispositions=[];
    receipt.runs=await writeRunEvidence(target,candidate,receipt.findingsPath);
    await writeFile(path.join(evidence,'security-audit.json'),JSON.stringify(receipt));
    result=await shipGate(target,{candidate});
    assert.equal(result.status,'HOLD'); assert.match(result.failures.join('\n'),/counts do not match findings/); assert.match(result.failures.join('\n'),/contain confirmed critical or high/);
    await writeFile(path.join(evidence,'security-audit-findings.json'),findings);
    receipt.findingsSha256=createHash('sha256').update(findings).digest('hex');receipt.counts.confirmed.medium=1;
    receipt.dispositions=[{ fingerprint:'src-handler-missing-check',severity:'medium',disposition:'FIXED' }];
    receipt.runs=[]; receipt.runCount=2;
    await writeFile(path.join(evidence,'security-audit.json'),JSON.stringify(receipt));
    result=await shipGate(target,{candidate});
    assert.equal(result.status,'HOLD'); assert.match(result.failures.join('\n'),/run evidence/);
    const script=path.join(root,'scripts','security-audit-gate.mjs');
    const r=spawnSync('node',[script,target,'--findings',receipt.findingsPath,'--auditor','a','--builder','b','--run-count','2'],{encoding:'utf8'});
    assert.equal(r.status,1);
    assert.equal(JSON.parse(r.stdout).runCount,0);
    assert.match(JSON.parse(r.stdout).failures.join('\n'),/run evidence/);
  } finally { await rm(tmp,{recursive:true,force:true}); }
});

test('confirmed run findings cannot disappear from the final audit', async () => {
  const tmp=await mkdtemp(path.join(os.tmpdir(),'vibe-audit-union-'));
  try {
    const {target,candidate,evidence}=await initRepoWithEvidence(tmp);
    const script=path.join(root,'scripts','security-audit-gate.mjs');
    for (const severity of ['high','medium']) {
      await writeFile(path.join(target,'run-findings.json'),JSON.stringify([confirmedFinding(severity)]));
      const refs=await writeRunEvidence(target,candidate,'run-findings.json');
      const validation=spawnSync('node',[path.join(root,'factory/vendor/security-audit-skill/validate-findings.cjs'),path.join(target,'run-findings.json')],{encoding:'utf8'});
      assert.equal(validation.status,0,validation.stdout+validation.stderr);
      let r=spawnSync('node',[script,target,'--findings','docs/evidence/security-audit-findings.json','--auditor','a','--builder','b','--runs','runs.json'],{encoding:'utf8'});
      assert.equal(r.status,1);assert.match(JSON.parse(r.stdout).failures.join('\n'),/disappeared/);
      await writeSecurityAuditReceipts(evidence,candidate);
      const receipt=JSON.parse(await readFile(path.join(evidence,'security-audit.json')));
      await writeFile(path.join(target,'run-findings.json'),JSON.stringify([confirmedFinding(severity)]));
      receipt.runs=await writeRunEvidence(target,candidate,'run-findings.json');
      await writeFile(path.join(evidence,'security-audit.json'),JSON.stringify(receipt));
      const result=await shipGate(target,{candidate});assert.equal(result.status,'HOLD');assert.match(result.failures.join('\n'),/disappeared/);
    }
  } finally { await rm(tmp,{recursive:true,force:true}); }
});

test('generated workspaces include executable audit tooling and pinned validator', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'vibe-audit-scaffold-'));
  try {
    const target=path.join(tmp,'project');
    await createWorkspace({name:'Audit scaffold',target,mode:'brownfield',domain:'factory',audience:'owners'},root);
    for (const rel of ['scripts/security-audit-gate.mjs','factory/vendor/security-audit-skill/validate-findings.cjs','factory/vendor/security-audit-skill/report-schema.json','factory/vendor/security-audit-skill/LICENSE','factory/vendor/security-audit-skill/PROVENANCE.md']) assert.deepEqual(await readFile(path.join(target,rel)),await readFile(path.join(root,rel)));
    const check=spawnSync('node',['--check',path.join(target,'scripts/factory-control.mjs')],{encoding:'utf8'});assert.equal(check.status,0,check.stderr);
    await writeFile(path.join(target,'empty-findings.json'),'[]');
    const validation=spawnSync('node',[path.join(target,'factory/vendor/security-audit-skill/validate-findings.cjs'),path.join(target,'empty-findings.json')],{encoding:'utf8'});assert.equal(validation.status,0,validation.stdout+validation.stderr);
  } finally { await rm(tmp,{recursive:true,force:true}); }
});
