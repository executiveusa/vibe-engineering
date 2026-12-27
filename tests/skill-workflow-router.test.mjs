import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { getSkillSource, getWorkflow, listWorkflows, listSkillSources, routeWorkflow, dispatchIndependentReview, runCompletionReview } from '../src/workflows/skill-router.mjs';
import handler from '../api/v1/workflow-router.mjs';

test('nine existing workflows are indexed without loading procedure text', () => {
  const items = listWorkflows();
  assert.equal(items.length, 9);
  assert.equal(new Set(items.map((item) => item.id)).size, 9);
  assert.ok(items.every((item) => !('steps' in item)));
  for (const item of items) {
    assert.ok(existsSync(item.entry), item.entry);
    assert.ok(getWorkflow(item.id).steps.every((step) => existsSync(step.source)), item.id);
  }
});

test('source registry retains optional and quarantined upstream references', () => {
  const sources = listSkillSources();
  const local = sources.filter((source) => source.kind === 'in-repository');
  const skillFiles = readdirSync('skills', { recursive: true })
    .map((file) => String(file).split(sep).join('/'))
    .filter((file) => file.endsWith('/SKILL.md'))
    .map((file) => 'skills/' + file);
  assert.deepEqual(local.map((source) => source.path).sort(), skillFiles.sort());
  const registry = JSON.parse(readFileSync('skills/workflows/registry.json', 'utf8'));
  assert.equal(registry.sourceCoverage.inRepositorySkills, local.length);
  for (const item of local) {
    assert.ok(item.title.trim() && item.when.trim(), item.id);
    if (item.activation === 'direct-only') {
      assert.equal(item.workflow, undefined, item.id);
      assert.ok(existsSync(item.provenance), item.id);
    } else {
      assert.ok(getWorkflow(item.workflow), item.id);
    }
    const body = readFileSync(item.path, 'utf8');
    const name = body.match(/^name: (\S+)/m)?.[1];
    assert.ok(name === item.id || item.aliases?.includes(name), item.id);
    assert.match(body, /^---\r?\n(?:(?!^---$)[\s\S])*?^description:\s*[^\s]/m, item.id);
  }
  assert.equal(new Set(sources.map((source) => source.id)).size, sources.length);
  assert.equal(sources.find((source) => source.id === 'impeccable').status, 'quarantined');
  assert.equal(sources.find((source) => source.id === 'design-ui-ux').status, 'unavailable');
  assert.ok(sources.some((source) => source.id === 'lauren-verify'));
  assert.ok(sources.some((source) => source.id === 'awwwards-mcp'));
  for (const skill of ['master-mode', 'contagious-campaign-director', 'preserve-standards-forget-style']) {
    assert.ok(local.some((source) => source.id === skill), skill);
  }
});

test('cold CLI route and exact lookup find one source without returning its body', () => {
  const run = (...args) => JSON.parse(execFileSync(process.execPath, ['scripts/vibe.mjs', ...args], { encoding: 'utf8' }));
  const cases = [
    ['Fix a layout shift', 'BUILD', 'w5-web-design', 'fix-layout-shift'],
    ['Review animations', 'PROOF', 'w3-proof-and-review', 'review-animations'],
    ['Find the source for a Vox explainer', 'SPEC', 'w8-media-gen', 'vox-explainer'],
  ];
  for (const [request, stage, workflow, skill] of cases) {
    const route = run('route', request, stage);
    assert.equal(route.workflow.id, workflow);
    assert.equal(route.selection, 'task-match');
    assert.ok(route.availableLocalSkills.some((item) => item.id === skill && item.load === 'on-demand'));
    assert.equal(route.readOrder.filter((file) => file.endsWith('WORKFLOW.md')).length, 1);
    const selected = run('skill-source', skill);
    assert.equal(selected.nextRead, selected.path);
    assert.ok(selected.when && existsSync(selected.nextRead));
    assert.ok(!('steps' in selected) && !('body' in selected));
  }
  assert.equal(run('route', 'obscure unrelated topic').workflow, null);
  assert.equal(getSkillSource('impeccable').nextRead, null);
  assert.equal(getSkillSource('rea').status, 'optional');
  assert.equal(getSkillSource('show-me').activation, 'direct-only');
  assert.equal(getSkillSource('peakcut').nextRead, 'skills/video/peakcut/SKILL.md');
  assert.equal(listSkillSources('w8-media-gen').some((source) => source.id === 'show-me'), false);
  assert.equal(getSkillSource('refero-design').id, 'third-party/refero-design');
  assert.equal(getSkillSource('missing-skill'), null);
  const callable = run('skill', 'grill');
  assert.equal(callable.id, 'grill');
});

test('PeakCut and Craft Anything parse as separate entries and route to their own workflows', () => {
  const registry = JSON.parse(readFileSync('skills/workflows/registry.json', 'utf8'));
  const cases = [
    ['peakcut', 'w8-media-gen', 'skills/video/peakcut/SKILL.md', 'Use PeakCut to cut a long video into captioned vertical clips'],
    ['craft-anything', 'w5-web-design', 'skills/craft-anything/SKILL.md', 'Use Craft Anything to study an existing site'],
  ];
  for (const [id, workflow, path, request] of cases) {
    const entries = registry.localSkills.filter((entry) => entry.id === id);
    assert.equal(entries.length, 1, `${id} needs its own registry object`);
    assert.deepEqual([entries[0].workflow, entries[0].path], [workflow, path]);
    assert.equal(getSkillSource(id).nextRead, path);
    const route = routeWorkflow({ request });
    assert.equal(route.workflow.id, workflow);
    assert.ok(route.availableLocalSkills.some((entry) => entry.id === id));
  }
});

test('stage selection defaults to canonical ICM mapping, including physical folder names', () => {
  assert.equal(routeWorkflow({}).workflow.id, 'w1-intake-to-spec');
  assert.equal(routeWorkflow({ icmStage: '04_verify' }).workflow.id, 'w3-proof-and-review');
  assert.equal(routeWorkflow({ icmStage: 'SHIP' }).workflow.id, 'w4-ship-and-operate');
});

test('job evidence overrides generic stage match when a specialist task is named', () => {
  assert.equal(routeWorkflow({ request: 'Design a mobile homepage', icmStage: 'BUILD' }).workflow.id, 'w5-web-design');
  assert.equal(routeWorkflow({ request: 'Build a sales funnel', icmStage: 'BUILD' }).workflow.id, 'w5-web-design');
  assert.equal(routeWorkflow({ request: 'Audit checkout usability and user journey', icmStage: 'PROOF' }).workflow.id, 'w3-proof-and-review');
  assert.equal(routeWorkflow({ request: 'Rewrite marketing copy' }).workflow.id, 'w6-copy-and-voice');
  assert.equal(routeWorkflow({ request: 'Create PDF report' }).workflow.id, 'w9-decks-docs');
});

test('routing returns a bounded plan, never all skill bodies or external execution', () => {
  const packet = routeWorkflow({ workflowId: 'w5-web-design', request: 'impeccable design', builderModel: 'Codex' });
  assert.ok(packet.steps.length <= 7);
  assert.ok(packet.specialists.length <= 3);
  assert.ok(packet.specialists.find((source) => source.id === 'impeccable')?.activation === 'blocked');
  assert.deepEqual(packet.readOrder.slice(0, 3), ['AGENTS.md', 'ICMR.yaml', 'CONTEXT.md']);
  assert.equal(packet.review.codeReview.status, 'NOT_EXECUTED');
});

test('required code review is automatically specified for engineering changes', () => {
  const packet = routeWorkflow({ request: 'Refactor module', changedFiles: ['src/App.jsx'], base: 'main', candidate: 'abc123' });
  assert.equal(packet.review.codeReview.required, true);
  assert.match(packet.review.codeReview.command, /ocr review --from main --to abc123/);
  assert.ok(packet.review.codeReview.automaticGate.includes('automatic-gates'));
});

test('untrusted revision names cannot inject shell commands', () => {
  const packet = routeWorkflow({ base: 'main; rm -rf /', candidate: 'branch && whoami' });
  assert.equal(packet.review.codeReview.command, 'ocr review --from <base> --to <candidate>');
  assert.throws(() => routeWorkflow({ workflowId: 'does-not-exist' }), /unknown workflowId/);
  assert.throws(() => routeWorkflow({ request: 'a'.repeat(4001) }), /at most/);
});

test('independent reviewer must be a different model family', () => {
  assert.equal(routeWorkflow({ builderModel: 'GPT-6', reviewerModel: 'Codex' }).review.independent.state, 'INDEPENDENCE_UNVERIFIED');
  assert.equal(routeWorkflow({ builderModel: 'Claude Sonnet', reviewerModel: 'Claude Opus' }).review.independent.state, 'INDEPENDENCE_UNVERIFIED');
  assert.equal(routeWorkflow({ builderModel: 'GPT-6', reviewerModel: 'Claude Sonnet' }).review.independent.state, 'READY_FOR_DISPATCH');
  assert.equal(routeWorkflow({ builderModel: 'GPT-6' }).review.independent.state, 'PICK_REVIEW_MODEL');
});

test('subagent is never claimed as dispatched without an authorized adapter', async () => {
  const ready = routeWorkflow({ request: 'Audit repository', builderModel: 'Codex', reviewerModel: 'Gemini', candidate: 'a'.repeat(40) });
  const pending = await dispatchIndependentReview(ready);
  assert.equal(pending.status, 'PENDING_ADAPTER');
  let calls = 0;
  const dispatched = await dispatchIndependentReview(ready, async (task) => { calls++; return { accepted: true, role: task.role }; });
  assert.equal(dispatched.status, 'DISPATCH_REQUESTED');
  assert.equal(dispatched.verdict, 'HOLD');
  assert.equal(calls, 1);
  const missingCandidate = await dispatchIndependentReview(routeWorkflow({ request: 'Review code', builderModel: 'Codex', reviewerModel: 'Gemini' }));
  assert.equal(missingCandidate.status, 'HOLD');
  assert.equal(missingCandidate.reason, 'EXACT_CANDIDATE_REQUIRED');
  const blocked = await dispatchIndependentReview(routeWorkflow({ builderModel: 'GPT-6', reviewerModel: 'Codex' }), async () => { calls++; });
  assert.equal(blocked.status, 'HOLD');
  assert.equal(calls, 1);
});

function mockResponse() {
  return { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k] = v; return this; },
    status(code) { this.statusCode = code; return this; }, json(data) { this.data = data; return this; } };
}

test('public API returns metadata, rejects invalid mutations and never executes work', async () => {
  const resGet = mockResponse();
  await handler({ method: 'GET' }, resGet);
  assert.equal(resGet.data.workflows.length, 9);
  const exact = mockResponse();
  await handler({ method: 'GET', query: { skill: 'cook' } }, exact);
  assert.equal(exact.statusCode, 200);
  assert.deepEqual(Object.keys(exact.data), ['source']);
  assert.equal(exact.data.source.nextRead, 'skills/cook/SKILL.md');
  const nested = mockResponse();
  await handler({ method: 'GET', query: { skill: 'third-party/refero-design' } }, nested);
  assert.equal(nested.data.source.id, 'third-party/refero-design');
  const missing = mockResponse();
  await handler({ method: 'GET', query: { skill: 'unknown' } }, missing);
  assert.equal(missing.statusCode, 404);
  const invalid = mockResponse();
  await handler({ method: 'GET', query: { skill: '../AGENTS.md' } }, invalid);
  assert.equal(invalid.statusCode, 400);
  const resPost = mockResponse();
  await handler({ method: 'POST', body: { request: 'UX audit', icmStage: 'PROOF' } }, resPost);
  assert.equal(resPost.statusCode, 200);
  assert.equal(resPost.data.workflow.id, 'w3-proof-and-review');
  assert.equal(resPost.data.review.codeReview.status, 'NOT_EXECUTED');
  const unmatched = mockResponse();
  await handler({ method: 'POST', body: { request: 'obscure unrelated topic' } }, unmatched);
  assert.equal(unmatched.data.selection, 'unmatched');
  assert.match(unmatched.data.next, /^No workflow matched/);
  const rejected = mockResponse();
  await handler({ method: 'POST', body: { request: 'go', executeShell: 'rm -rf /' } }, rejected);
  assert.equal(rejected.statusCode, 400);
});


test('authorized completion invokes existing OpenCodeReview gate and leaves Judge on HOLD', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vibe-skill-review-'));
  try {
    let executed = 0;
    const result = await runCompletionReview({
      root, candidate: 'a'.repeat(40), builderModel: 'Codex', reviewerModel: 'Gemini',
      commandRunner: async (executable, args) => {
        executed++;
        assert.match(executable, /ocr/);
        assert.deepEqual(args, ['review', '--commit', 'a'.repeat(40)]);
        return { ok: true, exitCode: 0, stdout: 'mock OCR clean', stderr: '' };
      },
      dispatchAdapter: async (job) => ({ queued: true, model: job.reviewerModel }),
    });
    assert.equal(executed, 1);
    assert.equal(result.status, 'PENDING_INDEPENDENT_RECEIPT');
    assert.equal(result.judge, 'HOLD');
    assert.ok(result.evidence.some((file) => file.includes('open-code-review-pass')));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('completion never launches OCR without an exact candidate hash', async () => {
  assert.deepEqual(await runCompletionReview({ candidate: 'main' }), {
    status: 'HOLD', reason: 'EXACT_CANDIDATE_REQUIRED',
  });
});

test('automated PR review requires exact-head independent code and security receipts', () => {
  const workflow = readFileSync('.github/workflows/vibe-code-review.yml', 'utf8');
  for (const required of [
    'chatgpt-codex-connector[bot]', 'codex-pull-request-review-summary',
    'codex-review-state:v1', 'code.commit_sha !== head',
    "code.status !== 'completed'", 'code.has_any_findings !== false',
    'code.has_unresolved_findings !== false',
    'security.commit_sha !== head', "security.status !== 'completed'",
    'security.has_unresolved_findings !== false',
    'vendor/picomatch/', "core.setFailed('HOLD:",
  ]) assert.ok(workflow.includes(required), required);
  assert.ok(!workflow.includes('continue-on-error: true'));
});

test('relevant in-repo skill paths are exposed as metadata without loading their bodies', () => {
  const design = routeWorkflow({ workflowId: 'w5-web-design' });
  assert.ok(design.availableLocalSkills.some((skill) => skill.id === 'icm-awwwards-taste-gauntlet-audit'));
  assert.ok(design.availableLocalSkills.some((skill) => skill.id === 'cook'));
  assert.ok(design.availableLocalSkills.every((skill) => skill.load === 'on-demand'));
  const proof = routeWorkflow({ workflowId: 'w3-proof-and-review' });
  assert.ok(proof.availableLocalSkills.some((skill) => skill.id === 'multiverse-proof'));
  assert.ok(proof.availableLocalSkills.some((skill) => skill.id === 'project-review'));
});

test('Bob is optional metadata for media only and does not add an execution step', () => {
  const id = 'bob-local-3d';
  const media = routeWorkflow({ request: 'Render a 3D wordmark' });
  assert.equal(media.workflow.id, 'w8-media-gen');
  const bob = media.availableLocalSkills.find((skill) => skill.id === id);
  assert.equal(bob?.load, 'on-demand');
  assert.equal(bob?.source, 'skills/video/bob/SKILL.md');
  assert.equal(listSkillSources().find((source) => source.id === id)?.status, 'optional');
  assert.ok(!media.steps.some((step) => JSON.stringify(step).includes(id)));
  assert.ok(!media.specialists.some((source) => source.id === id));
  assert.ok(!routeWorkflow({ workflowId: 'w5-web-design' }).availableLocalSkills.some((skill) => skill.id === id));
});

test('gray-box animatic is found by the words people use for it and stays on-demand', () => {
  for (const request of ['Make an animatic from this shot list', 'Previs the chase before we pay for video']) {
    const route = routeWorkflow({ request });
    assert.equal(route.workflow.id, 'w8-media-gen', request);
    const skill = route.availableLocalSkills.find((item) => item.id === 'graybox-animatic');
    assert.equal(skill?.load, 'on-demand');
    assert.equal(skill?.source, 'skills/video/graybox-animatic/SKILL.md');
    assert.ok(!route.steps.some((step) => JSON.stringify(step).includes('graybox-animatic')));
  }
});

test('all nine workflows end in the same OpenCodeReview gate exposed by the router', () => {
  const closeout = 'skills/workflows/REVIEW-CLOSEOUT.md';
  assert.ok(existsSync(closeout));
  for (const { id, entry } of listWorkflows()) {
    assert.match(readFileSync(entry, 'utf8').trim(), /## Final review gate\s+Complete the shared \[OpenCodeReview closeout\]\(\.\.\/REVIEW-CLOSEOUT\.md\)\.$/, id);
    const packet = routeWorkflow({ workflowId: id, changedFiles: ['.github/workflows/release.yml'] });
    assert.deepEqual(packet.review.closeout, { order: 'final', source: closeout, state: 'REVIEW_REQUIRED' });
    assert.equal(packet.review.codeReview.required, true);
    assert.equal(packet.review.codeReview.status, 'NOT_EXECUTED');
  }
});

test('closeout distinguishes unverified scope from artifact-only work and executable instructions', () => {
  const check = (changedFiles) => routeWorkflow({ workflowId: 'w8-media-gen', changedFiles }).review.closeout.state;
  assert.equal(check(), 'CHANGE_SCOPE_UNVERIFIED');
  assert.equal(routeWorkflow({ workflowId: 'w8-media-gen' }).review.codeReview.required, true);
  for (const changedFiles of [[], ['deck.pdf', 'notes/brief.md'], ['poster.png']]) {
    assert.equal(check(changedFiles), 'VERIFY_ARTIFACT_ONLY_SCOPE');
  }
  for (const file of ['package-lock.json', 'Dockerfile', 'AGENTS.md', 'skills/x/SKILL.md', 'assets/view.svg', 'src/player.ts']) {
    assert.equal(check([file]), 'REVIEW_REQUIRED', file);
  }
  const ship = routeWorkflow({ workflowId: 'w4-ship-and-operate', changedFiles: [] });
  assert.equal(ship.review.closeout.state, 'REVIEW_REQUIRED');
  assert.equal(ship.review.codeReview.status, 'NOT_EXECUTED');
});

test('personal tutor is opt-in, has pinned upstream provenance and is not a workflow step', () => {
  const tutor = getSkillSource('socratic-tutor');
  assert.equal(tutor.nextRead, 'skills/socratic-tutor/SKILL.md');
  assert.equal(tutor.activation, 'direct-only');
  assert.equal(tutor.status, 'project-only');
  assert.ok(existsSync(tutor.provenance));
  assert.ok(existsSync('skills/socratic-tutor/LICENSE.md'));
  assert.match(readFileSync(tutor.nextRead, 'utf8'), /disable-model-invocation: true/);
  assert.match(readFileSync('skills/socratic-tutor/references/JANE-STREET-SKILL.md', 'utf8'), /# Socratic Tutor/);
  for (const workflow of listWorkflows()) {
    assert.equal(listSkillSources(workflow.id).some((item) => item.id === tutor.id), false);
  }
});

test('tutor composes four pinned methods without installing competing skills or leaking answers', () => {
  const tutor = readFileSync('skills/socratic-tutor/SKILL.md', 'utf8');
  const provenance = readFileSync('skills/socratic-tutor/PROVENANCE.md', 'utf8');
  for (const path of [
    'skills/workflows/humanlayer/show-me/SKILL.md',
    'skills/socratic-tutor/references/eli5/UPSTREAM.md',
    'skills/socratic-tutor/references/eli5/LICENSE',
    'skills/socratic-tutor/references/i-have-adhd/UPSTREAM.md',
    'skills/socratic-tutor/references/i-have-adhd/LICENSE',
    'skills/socratic-tutor/references/LESSON-EXAMPLE.md',
  ]) assert.ok(existsSync(path), path);
  assert.match(tutor, /One teaching loop, four complementary skills/);
  assert.match(tutor, /ask exactly one concrete question and stop/i);
  assert.match(tutor, /no answer-first rule during a diagnostic or assessment/i);
  assert.match(tutor, /not a diagnosis/i);
  assert.match(tutor, /never commit personal learning history/i);
  assert.match(provenance, /a766623b062331fdde53467001379b4ddf3acc2f/);
  assert.match(provenance, /658a9d0ff51e087300d864d8fa3569426337f997/);
  assert.equal(getSkillSource('socratic-tutor').activation, 'direct-only');
  assert.equal(getSkillSource('adhd').status, 'reference');
});
