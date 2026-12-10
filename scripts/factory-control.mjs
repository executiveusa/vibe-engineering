#!/usr/bin/env node
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import path from 'node:path';
import process from 'node:process';
import { validateAuditRuns } from './security-audit-gate.mjs';
import { inspectWorkspace, REQUIRED_STAGES } from './factory-doctor.mjs';
import { validateHttpsReceipt } from '../factory/icm/template/shared/https-release-gate.mjs';

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
const exists = async (file) =>
  access(file).then(
    () => true,
    () => false,
  );
const hash = (value) => crypto.createHash('sha256').update(value).digest('hex');
const receiptPath = (root, name) => path.join(root, 'docs', 'evidence', name);

async function git(root, args) {
  const result = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(result.stderr.trim() || `git ${args.join(' ')} failed`);
  return result.stdout.trim();
}

export async function coldWalk(root) {
  const doctor = await inspectWorkspace(root);
  const state = await readJson(path.join(root, '.factory', 'state.json'));
  const visited = [];
  const failures = [...doctor.errors];
  let priorOutput = null;
  for (const stage of REQUIRED_STAGES) {
    const contractPath = `stages/${stage}/CONTEXT.md`;
    const contract = await readFile(path.join(root, contractPath), 'utf8').catch(() => '');
    const exactInputs = [...contract.matchAll(/`([^`]+)`/g)]
      .map((match) => match[1])
      .filter((item) => item.includes('/') || item.endsWith('.md') || item.endsWith('.yaml'));
    const outputNames = [...contract.matchAll(/- `([^`]+)` -> `output\/`/g)].map(
      (match) => match[1],
    );
    const hasOneJob = /One job:/i.test(contract);
    const hasHumanGate = /## Human gate[\s\S]+?(?=\n## |$)/i.test(contract);
    const linksPrior = priorOutput === null || exactInputs.some((item) => item.includes('../'));
    if (!hasOneJob) failures.push(`${contractPath}: missing One job contract`);
    if (!hasHumanGate) failures.push(`${contractPath}: missing human gate`);
    if (!outputNames.length) failures.push(`${contractPath}: no named output files`);
    if (!linksPrior) failures.push(`${contractPath}: cannot trace a prior-stage input`);
    visited.push({
      stage,
      contract: contractPath,
      inputs: exactInputs,
      outputs: outputNames,
      humanGate: hasHumanGate,
    });
    priorOutput = outputNames;
  }
  const current = visited.find((item) => item.stage === state.currentStage);
  if (!current) failures.push(`current stage ${state.currentStage} is not walkable`);
  return {
    schemaVersion: 1,
    test: 'icm-cold-walk',
    status: failures.length ? 'HOLD' : 'PASS',
    project: state.project,
    start: 'repository root',
    currentStage: state.currentStage,
    nextAction: current?.contract ?? null,
    visited,
    failures,
    generatedAt: new Date().toISOString(),
  };
}

export async function recordWalk(root) {
  const result = await coldWalk(root);
  try { result.candidate = await git(root, ['rev-parse', 'HEAD^{commit}']); } catch { result.candidate = null; }
  await mkdir(path.join(root, 'docs', 'evidence'), { recursive: true });
  await writeFile(receiptPath(root, 'icm-cold-walk.json'), `${JSON.stringify(result, null, 2)}\n`);
  return result;
}

export async function review(root, { base, candidate, runner = spawnSync } = {}) {
  if (!base || !candidate)
    throw new Error('review requires --base and --candidate exact revisions');
  const resolvedBase = await git(root, ['rev-parse', `${base}^{commit}`]);
  const resolvedCandidate = await git(root, ['rev-parse', `${candidate}^{commit}`]);
  const dirty = await git(root, ['status', '--porcelain']);
  if (dirty) throw new Error('refusing exact-revision review with a dirty workspace');
  const resultFile = receiptPath(root, 'open-code-review-result.json');
  await mkdir(path.join(root, 'docs', 'evidence'), { recursive: true });
  await rm(resultFile, { force: true });
  const args = ['review', '--from', resolvedBase, '--to', resolvedCandidate, '--format', 'json', '--output', resultFile];
  const result = runner(process.platform === 'win32' ? 'ocr.cmd' : 'ocr', args, {
    cwd: root,
    encoding: 'utf8',
  });
  const receipt = {
    schemaVersion: 1,
    engine: 'executiveusa/open-code-review',
    engineRevision: '152cc6d585043d40c3674d9637a7a06bbd950610',
    base: resolvedBase,
    candidate: resolvedCandidate,
    command: `ocr ${args.join(' ')}`,
    status: result.status === 0 && await exists(resultFile) ? 'PASS' : 'HOLD',
    exitCode: result.status,
    resultFile: 'docs/evidence/open-code-review-result.json',
    resultFileSha256: await exists(resultFile) ? hash(await readFile(resultFile)) : null,
    outputSha256: hash(`${result.stdout ?? ''}\n${result.stderr ?? ''}`),
    generatedAt: new Date().toISOString(),
  };
  await mkdir(path.join(root, 'docs', 'evidence'), { recursive: true });
  await writeFile(
    receiptPath(root, 'open-code-review.json'),
    `${JSON.stringify(receipt, null, 2)}\n`,
  );
  return receipt;
}

export async function shipGate(root, { candidate } = {}) {
  const resolvedCandidate = await git(root, ['rev-parse', `${candidate ?? 'HEAD'}^{commit}`]);
  const required = [
    'ultimate-bug-scan.json',
    'no-slop-review.json',
    'subtraction-review.json',
    'voice-call-proof.json',
    'open-code-review.json',
    'simplicity-review.json',
    'mission-v2-release.json',
    'icm-cold-walk.json',
    'independent-review.json',
    'judge-verdict.json',
    'security-audit.json',
  ];
  const failures = [];
  const receipts = {};
  for (const name of required) {
    const file = receiptPath(root, name);
    if (!(await exists(file))) {
      failures.push(`missing ${name}`);
      continue;
    }
    try {
      receipts[name] = await readJson(file);
    } catch {
      failures.push(`invalid ${name}`);
    }
  }
  const noSlop = receipts['no-slop-review.json'];
  if (noSlop?.status !== 'PASS') failures.push('no-slop review did not PASS');
  if (noSlop?.candidate !== resolvedCandidate) failures.push('no-slop review receipt is stale for candidate');
  if (!noSlop?.reviewerId || !noSlop?.artifact) failures.push('no-slop review identity or artifact is missing');
  const slopCategories = ['idea', 'strategy', 'copy', 'ui', 'architecture', 'code', 'business', 'production'];
  for (const category of slopCategories) if (!['PASS', 'NOT_APPLICABLE'].includes(noSlop?.categories?.[category])) failures.push(`no-slop ${category} category is unresolved`);
  if (!Array.isArray(noSlop?.findings) || noSlop.findings.some((finding) => !['FIXED', 'FALSE_POSITIVE_WITH_PROOF', 'AUTHORIZED_ACCEPTANCE'].includes(finding?.disposition))) failures.push('no-slop findings are unresolved');
  if (!Array.isArray(noSlop?.evidenceExamined) || !noSlop.evidenceExamined.length) failures.push('no-slop evidence is missing');

  const subtraction = receipts['subtraction-review.json'];
  if (!['PASS', 'NOT_APPLICABLE'].includes(subtraction?.status)) failures.push('Subtraction Gauntlet did not PASS');
  if (subtraction?.candidate !== resolvedCandidate) failures.push('Subtraction Gauntlet receipt is stale for candidate');
  if (!subtraction?.reviewerId || !subtraction?.artifact) failures.push('Subtraction Gauntlet identity or artifact is missing');
  if (subtraction?.applicability === 'NON_USER_FACING') {
    if (subtraction?.status !== 'NOT_APPLICABLE' || !subtraction?.reason) failures.push('Subtraction Gauntlet non-user-facing exception is incomplete');
  } else if (subtraction?.applicability === 'USER_FACING') {
    const dispositions = ['keep', 'merge', 'infer', 'defer', 'move', 'remove'];
    for (const disposition of dispositions) if (!Array.isArray(subtraction?.dispositions?.[disposition])) failures.push(`Subtraction Gauntlet ${disposition} disposition is missing`);
    if (!subtraction?.largestRemainingGap || !subtraction?.protectedQuality) failures.push('Subtraction Gauntlet stopping evidence is missing');
    if (subtraction?.accessibilityRegression !== false || subtraction?.trustOrControlRegression !== false) failures.push('Subtraction Gauntlet has a protected-quality regression');
    if (!Array.isArray(subtraction?.evidenceExamined) || !subtraction.evidenceExamined.length) failures.push('Subtraction Gauntlet evidence is missing');
  } else failures.push('Subtraction Gauntlet applicability is missing');

  const voice = receipts['voice-call-proof.json'];
  if (!['PASS', 'NOT_APPLICABLE'].includes(voice?.status)) failures.push('Voice / Call Proof did not PASS');
  if (voice?.candidate !== resolvedCandidate) failures.push('Voice / Call Proof receipt is stale for candidate');
  if (!voice?.reviewerId || !voice?.reason) failures.push('Voice / Call Proof reviewer or reason is missing');
  if (voice?.applicability === 'NON_VOICE') {
    if (voice?.status !== 'NOT_APPLICABLE') failures.push('Voice / Call Proof non-voice exception is incomplete');
  } else if (voice?.applicability === 'CALL_OR_VOICE') {
    if (voice?.status !== 'PASS') failures.push('Voice / Call Proof applicable candidate did not PASS');
    if (voice?.consent?.identityDisclosure !== 'PASS' || !['PASS', 'NOT_RECORDED'].includes(voice?.consent?.recordingDisclosure) || voice?.consent?.affirmativeConsent !== 'PASS' || voice?.consent?.revocationTest !== 'PASS') failures.push('Voice / Call Proof consent failed');
    const recordingFields = ['policy', 'storage', 'access', 'retention', 'redaction', 'deletionOrExport'];
    for (const field of recordingFields) if (!['PASS', 'NOT_RECORDED'].includes(voice?.recordingAndTranscripts?.[field])) failures.push(`Voice / Call Proof recording/transcript ${field} failed`);
    if (voice?.turnTaking !== 'PASS') failures.push('Voice / Call Proof turn-taking failed');
    if (voice?.latency?.status !== 'PASS' || typeof voice?.latency?.p50Ms !== 'number' || typeof voice?.latency?.p95Ms !== 'number' || typeof voice?.latency?.budgetMs !== 'number' || voice.latency.p95Ms > voice.latency.budgetMs) failures.push('Voice / Call Proof latency failed');
    if (voice?.interruptionHandling !== 'PASS') failures.push('Voice / Call Proof interruption handling failed');
    const voiceQaFields = ['intelligibility', 'identityAndTone', 'noiseAndDeviceMatrix', 'failureDisclosure'];
    for (const field of voiceQaFields) if (voice?.voiceQa?.[field] !== 'PASS') failures.push(`Voice / Call Proof voice QA ${field} failed`);
    const escalationFields = ['humanHandoff', 'emergencyBoundary', 'failedTransferRecovery', 'hangupControl'];
    for (const field of escalationFields) if (voice?.callEscalation?.[field] !== 'PASS') failures.push(`Voice / Call Proof escalation ${field} failed`);
    if (!Array.isArray(voice?.evidenceRefs) || !voice.evidenceRefs.length) failures.push('Voice / Call Proof evidence is missing');
  } else failures.push('Voice / Call Proof applicability is missing');

  if (receipts['ultimate-bug-scan.json']?.status !== 'PASS')
    failures.push('Ultimate Bug Scanner did not PASS');
  if (receipts['ultimate-bug-scan.json']?.candidate !== resolvedCandidate)
    failures.push('Ultimate Bug Scanner receipt is stale for candidate');
  if (receipts['ultimate-bug-scan.json']?.scanStatus !== 'ok' || receipts['ultimate-bug-scan.json']?.exitCode !== 0)
    failures.push('Ultimate Bug Scanner scan was incomplete or failed');
  if (receipts['ultimate-bug-scan.json']?.totals?.critical !== 0 || receipts['ultimate-bug-scan.json']?.totals?.warning !== 0)
    failures.push('Ultimate Bug Scanner has unresolved findings');
  const mission = receipts['mission-v2-release.json'];
  if (!['PASS', 'NOT_APPLICABLE'].includes(mission?.status))
    failures.push('MISSION v2 final release gate did not PASS');
  if (mission?.candidate !== resolvedCandidate)
    failures.push('MISSION v2 release receipt is stale for candidate');
  if (mission?.applicability === 'NON_WEB') {
    if (mission?.status !== 'NOT_APPLICABLE' || mission?.decision !== 'NOT APPLICABLE' || !mission?.reason)
      failures.push('MISSION v2 non-web exception is incomplete');
  } else if (mission?.applicability === 'WEB') {
    const httpsOrigins = await readJson(path.join(root, 'docs', 'release-https-origins.json')).catch(() => null);
    const httpsReceipt = await readJson(receiptPath(root, 'https-release.json')).catch(() => null);
    if (!validateHttpsReceipt(httpsReceipt, httpsOrigins, resolvedCandidate))
      failures.push('HTTPS release gate did not PASS for every approved public origin on this exact candidate');
    const workLogFields = ['mode', 'outcome', 'target', 'constraints', 'contentPolicy', 'proof', 'ownership', 'commercialValue'];
    for (const field of workLogFields) if (!mission?.workLog?.[field]) failures.push(`MISSION v2 work log missing ${field}`);
    if (!['LOCKED', 'REDUCE_WITH_APPROVAL', 'REWRITE_WITH_APPROVAL'].includes(mission?.workLog?.contentPolicy))
      failures.push('MISSION v2 content policy is not declared');
    const proofFields = ['staticAndRoutes', 'browserViewports', 'interactions', 'visualEvidence', 'accessibility', 'performance'];
    for (const field of proofFields) if (mission?.proofMatrix?.[field] !== 'PASS') failures.push(`MISSION v2 proof matrix ${field} did not PASS`);
    if (!['PASS', 'NOT_YET_RELEASED'].includes(mission?.proofMatrix?.deployment)) failures.push('MISSION v2 deployment proof state is invalid');
    if (!Array.isArray(mission?.unverifiedItems)) failures.push('MISSION v2 UNVERIFIED register is missing');
    else if (mission.unverifiedItems.some((item) => !['RESOLVED', 'REMOVED_FROM_SCOPE', 'PRESERVED_CURRENT_WORKING_DESTINATION'].includes(item?.handling)))
      failures.push('MISSION v2 has an unresolved UNVERIFIED release item');
    if (!mission?.independentReview?.reviewerId || mission?.independentReview?.score < 8.5 || mission?.independentReview?.p0Remaining !== 0 || mission?.independentReview?.p1Remaining !== 0)
      failures.push('MISSION v2 independent review did not clear the release floor');
    if (!mission?.rollback) failures.push('MISSION v2 rollback target is missing');
  } else failures.push('MISSION v2 applicability is missing');
  if (receipts['simplicity-review.json']?.status !== 'PASS')
    failures.push('Instinct Simplicity Review did not PASS');
  if (receipts['simplicity-review.json']?.candidate !== resolvedCandidate)
    failures.push('Instinct Simplicity Review receipt is stale for candidate');
  if (!receipts['simplicity-review.json']?.reviewerId)
    failures.push('Instinct Simplicity Review reviewer identity is missing');
  if (!receipts['simplicity-review.json']?.frontDoor)
    failures.push('Instinct Simplicity Review front door is missing');
  if (!receipts['simplicity-review.json']?.before || !receipts['simplicity-review.json']?.after)
    failures.push('Instinct Simplicity Review journey burden is missing');
  if (!Array.isArray(receipts['simplicity-review.json']?.visualEvidence) || !receipts['simplicity-review.json'].visualEvidence.length)
    failures.push('Instinct Simplicity Review visual evidence is missing');
  if (!Array.isArray(receipts['simplicity-review.json']?.functionalEvidence) || !receipts['simplicity-review.json'].functionalEvidence.length)
    failures.push('Instinct Simplicity Review functional evidence is missing');
  if (!receipts['simplicity-review.json']?.operatorRecoveryPath)
    failures.push('Instinct Simplicity Review operator recovery path is missing');
  if (receipts['open-code-review.json']?.status !== 'PASS')
    failures.push('Open Code Review did not PASS');
  if (receipts['open-code-review.json']?.candidate !== resolvedCandidate)
    failures.push('Open Code Review receipt is stale for candidate');
  if (receipts['icm-cold-walk.json']?.status !== 'PASS')
    failures.push('ICM cold walk did not PASS');
  if (receipts['icm-cold-walk.json']?.candidate !== resolvedCandidate)
    failures.push('ICM cold walk receipt is stale for candidate');
  if (receipts['independent-review.json']?.status !== 'PASS')
    failures.push('independent review did not PASS');
  if (receipts['independent-review.json']?.candidate !== resolvedCandidate)
    failures.push('independent review receipt is stale for candidate');
  if (!receipts['independent-review.json']?.reviewerId || !receipts['independent-review.json']?.builderId)
    failures.push('independent review identities are missing');
  if (receipts['independent-review.json']?.reviewerId && receipts['independent-review.json']?.reviewerId === receipts['independent-review.json']?.builderId)
    failures.push('builder cannot be the independent reviewer');
  const security = receipts['security-audit.json'];
  if (security?.status !== 'PASS')
    failures.push('security audit gate did not PASS');
  if (security?.candidate !== resolvedCandidate)
    failures.push('security audit receipt is stale for candidate');
  if (!security?.auditorId || !security?.builderId)
    failures.push('security audit identities are missing');
  if (security?.auditorId && security?.auditorId === security?.builderId)
    failures.push('builder cannot be the security auditor');
  if (security?.validatorPassed !== true)
    failures.push('security audit findings did not pass the vendored validator');
  const runCheck = await validateAuditRuns(root, security?.runs, resolvedCandidate, security?.builderId);
  failures.push(...runCheck.failures);
  if (!Number.isInteger(security?.runCount) || security.runCount < 2 || security.runCount !== runCheck.verified.length)
    failures.push('security audit must run at least twice on the candidate');
  if (security?.counts?.confirmed?.critical !== 0 || security?.counts?.confirmed?.high !== 0)
    failures.push('security audit has confirmed critical or high findings');
  if (!Array.isArray(security?.dispositions) || security.dispositions.some((entry) => ['critical', 'high', 'medium'].includes(entry?.severity) && !['FIXED', 'WAIVED'].includes(entry?.disposition)))
    failures.push('security audit has a confirmed medium-or-above finding without a FIXED or WAIVED disposition');
  if (typeof security?.findingsPath !== 'string' || !security.findingsPath) {
    failures.push('security audit findings path is missing');
  } else {
    const resolvedFindings = path.resolve(root, security.findingsPath);
    if (resolvedFindings !== root && !resolvedFindings.startsWith(`${root}${path.sep}`)) {
      failures.push('security audit findings path escapes the workspace');
    } else if (!(await exists(resolvedFindings))) {
      failures.push('security audit findings file is missing');
    } else if (!/^[0-9a-f]{64}$/.test(security?.findingsSha256 ?? '')) {
      failures.push('security audit findings hash is missing');
    } else {
      const bytes = await readFile(resolvedFindings);
      if (hash(bytes) !== security.findingsSha256) failures.push('security audit findings file does not match the receipt hash');
      const validator = path.join(path.dirname(new URL(import.meta.url).pathname), '../factory/vendor/security-audit-skill/validate-findings.cjs');
      if (spawnSync(process.execPath, [validator, resolvedFindings]).status !== 0) failures.push('security audit findings failed live validator');
      try {
        const findings = JSON.parse(bytes);
        if (!Array.isArray(findings)) throw new Error('not array');
        const actualCounts = Object.fromEntries(['critical','high','medium','low','informational'].map(x => [x,0]));
        const entries = new Map((security.dispositions || []).map(x => [x.fingerprint, x]));
        for (const finding of findings) {
          if (finding?.verdict !== 'confirmed') continue;
          const severity = finding?.severity?.overall_severity;
          actualCounts[severity] = (actualCounts[severity] || 0) + 1;
          if (['critical','high'].includes(severity)) failures.push('security audit findings contain confirmed critical or high');
          const entry = entries.get(finding.fingerprint);
          if (['critical','high','medium'].includes(severity) && (entry?.severity !== severity || !['FIXED','WAIVED'].includes(entry?.disposition))) failures.push('security audit confirmed medium-or-above missing FIXED or WAIVED disposition');
        }
        const finalConfirmed = new Map(findings.filter(x => x?.verdict === 'confirmed').map(x => [x.fingerprint, x.severity?.overall_severity]));
        for (const finding of runCheck.findings) {
          if (finding?.verdict !== 'confirmed') continue;
          const severity = finding?.severity?.overa…3165 tokens truncated…XED or WAIVED disposition, and the receipt binds the exact candidate SHA and findings hash. Sandbox targets only; existing apps get audit-only runs first, never live-target attacks.

Ship only the exact proven revision. Production release requires authorized human approval where the project contract requires it. After release, verify the live target before claiming production success.

## OPERATE

Compare the promise with actual use. Measure user/customer outcomes, cost, incidents, accessibility, revenue/savings/validated learning, ownership health, and why people stay or leave.

Production signals may open a new `INTENT`, but consequential remediation follows the same gates. Autonomous maintenance does not bypass Council, Judge, ownership, or rollback.

## No-slop rule

AI slop is any important output that exists because the model defaulted to it instead of because the project chose it.

Check strategy, copy, UI, architecture, code, business logic, and production output. Ask:

**What part of this exists because we chose it, and what part exists because the model defaulted to it?**

A detector or banned-pattern list is evidence to inspect, not a substitute for judgment.

## Reference and rights rule

When taste or comparative quality matters, the bar must be named, fetchable, and comparable.

Record material external methods, code, text, design references, datasets, images, audio, and other third-party inputs with source, owner, license/terms, what was used, what changed, and distribution impact.

Possessing a media file is not by itself permission to publish it.

## Ownership rule

Before release, the owner should be able to find and control the code, data, repository, deployment, domain, billing, critical accounts, export path, documentation, and rollback. Another competent builder or agent should be able to continue without reconstructing the system from chat history.

## Invocation contract

Equivalent entry instructions:

- `Use Vibe Engineering.`
- `HOUSE this project.`
- `LOCK this into the Vibe House architecture.`
- `Continue from current ICM state on the pinned House version.`

The skill decides the current stage from repository state. It does not restart completed work or ask the user to repeat context already present in the filesystem.

## Finish format

For major work, report:

- `DECISION`
- `CHANGES`
- `PROOF`
- `STATUS`
- `COMMERCIAL IMPACT`
- `RISKS`
- `ROLLBACK`
- `NEXT`
- `HUMAN APPROVAL` when required

Do not claim SHIP or production success without the evidence required by the current stage.

Security audit evidence rule: use sandboxed source/local checks only, no production credentials or live-target attacks. Require two distinct completed audit-run evidence files for the exact candidate SHA, each binding its findings file SHA-256, auditor identity, and completion time. The final gate re-runs the pinned validator and derives severity counts and fingerprint disposition coverage from findings bytes; a claimed runCount or receipt assertion alone never passes.
