import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { installVibe } from '../scripts/install-vibe.mjs';
import { buildGrowthFixture } from '../skills/growth-intelligence/fixture.mjs';
import { getSkillSource, routeWorkflow } from '../src/workflows/skill-router.mjs';

import { makeInput, scoped } from '../skills/growth-intelligence/synthetic-example.mjs';
test('cold lookup resolves one existing workflow and the new skill', () => {
  assert.equal(getSkillSource('growth-intelligence').nextRead, 'skills/growth-intelligence/SKILL.md');
  assert.equal(routeWorkflow({ request: 'Prepare growth intelligence' }).workflow.id, 'w1-intake-to-spec');
});
test('portable House installation copies and executes synthetic proof, with no runtime dispatch', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'vibe-growth-fixture-'));
  try {
    await installVibe({ target: dir, skills: true }, process.cwd());
    const proof = JSON.parse(execFileSync(process.execPath, [join(dir, '.vibe/skills/growth-intelligence/proof.mjs')], { cwd: dir, encoding: 'utf8' }));
    assert.equal(proof.draft.status, 'PENDING_REVIEW');
    assert.equal(proof.reviewed.status, 'REVIEWED_FIXTURE');
    assert.equal(proof.reviewed.execution, 'NOT_EXECUTED');
    assert.equal(proof.reviewed.liveAllowed, false);
  } finally { await rm(dir, { recursive: true, force: true }); }
});
test('fixture packet is repeatable, not a dispatch, and holds all live actions', () => {
  const input = makeInput();
  const a = buildGrowthFixture(input), b = buildGrowthFixture(input);
  assert.deepEqual(a, b);
  assert.equal(a.status, 'PENDING_REVIEW');
  assert.equal(a.execution, 'NOT_EXECUTED');
  assert.equal(a.liveAllowed, false);
  assert.equal(a.spendCents, 0);
  assert.equal(a.plan.angles.length, 3);
  assert.equal(a.plan.pauseProposals[0].adId, 'ad-1');
  assert.equal(a.plan.negativeProposals[0].matchType, 'exact');
  assert.equal(a.plan.negativeProposals.length, 1);
  assert.equal(a.plan.attribution.settledPaymentCents, 50000);
  assert.equal(a.plan.attribution.qualifiedLeads, 1);
});
test('wrong tenant or sandbox, unauthorized actor, and non-fixture all fail closed', () => {
  const mutations = [
    x => x.principal.tenantId='studio-b', x => x.principal.sandboxId='other',
    x => x.principal.actorId='intruder', x => x.mode='live', x => x.task.budgetCents=1,
    x => x.approvedClaims[0].tenantId='studio-b', x => x.signals[0].tenantId='studio-b', x => x.account.clientId='another',
    x => x.ads[0].clientId='other', x => x.events[2].tenantId='other',
    x => x.searchTerms[0].tenantId='other', x => x.membership.push({...x.membership[0]}),
  ];
  for (const mutate of mutations) { const x=makeInput(); mutate(x); assert.throws(() => buildGrowthFixture(x)); }
});
test('never match existing customer/open deal/opt-out, stale signal or unsupported claim', () => {
  for (const mutate of [
    x => x.account.lifecycle='customer', x => x.account.lifecycle='open_deal',
    x => x.account.optedOut=true, x => x.signals[0].observedAt='2026-11-12T12:00:00.000Z',
    x => x.angles[1].claimId='not-approved', x => x.angles[1].title=x.angles[0].title,
    x => x.destination='https://live-company.com/offer',
  ]) { const x=makeInput(); mutate(x); assert.throws(() => buildGrowthFixture(x)); }
});
test('review receipt exact-scope/digest and distinct assigned reviewer, never live approval', () => {
  const x=makeInput(); const plan=buildGrowthFixture(x);
  x.review=scoped({actorId:'review-a', taskId:x.task.taskId, runId:x.task.runId, digest:plan.digest, decision:'accept_fixture'});
  assert.equal(buildGrowthFixture(x).status,'REVIEWED_FIXTURE');
  for(const mutate of [y=>y.review.actorId='worker-a',y=>y.review.tenantId='studio-b',y=>y.review.runId='other',y=>y.angles[0].title='changed']) {
    const changed=structuredClone(x); mutate(changed); assert.throws(()=>buildGrowthFixture(changed));
  }
  assert.equal(buildGrowthFixture(x).liveAllowed,false);
});
test('converters, fresh ads, stale metrics, insufficient samples, unknown intent and protected terms never proposed', () => {
  const x=makeInput(); x.ads[0].startAt='2026-12-18T12:00:00.000Z';
  x.searchTerms[0].classification='unknown';
  assert.equal(buildGrowthFixture(x).plan.pauseProposals.length,0);
  assert.equal(buildGrowthFixture(x).plan.negativeProposals.length,0);
  const stale=makeInput(); stale.ads[0].observedAt='2026-12-17T12:00:00.000Z'; stale.searchTerms[0].observedAt='2026-12-17T12:00:00.000Z';
  assert.equal(buildGrowthFixture(stale).plan.pauseProposals.length,0);
  assert.equal(buildGrowthFixture(stale).plan.negativeProposals.length,0);
  const sparse=makeInput(); sparse.ads[0].impressions=100;
  assert.equal(buildGrowthFixture(sparse).plan.pauseProposals.length,0);
});
test('attribution deduplicates event IDs and payment IDs, does not count unmatched or conflicting records', () => {
  const x=makeInput(); x.events.push(structuredClone(x.events[2]), {...x.events[2], id:'ev-4'});
  assert.equal(buildGrowthFixture(x).plan.attribution.settledPaymentCents,50000);
  const y=makeInput(); y.events[2].dealId='unmatched';
  assert.equal(buildGrowthFixture(y).plan.attribution.settledPaymentCents,0);
  const z=makeInput(); z.events.push({...z.events[2], amountCents:123});
  assert.throws(()=>buildGrowthFixture(z));
  const z2=makeInput(); z2.events.push({...z2.events[2], id:'ev-4', amountCents:999});
  assert.throws(()=>buildGrowthFixture(z2));
});

test('distinct journey stages and bounded hypothetical native CBO plan are review only', () => {
  const x = makeInput(), plan = buildGrowthFixture(x);
  assert.deepEqual(plan.plan.angles.map(a=>a.journeyStage), ['discovery','consideration','decision']);
  assert.deepEqual(plan.plan.angles.map(a=>a.intentHypothesis), ['problem_awareness','learn_or_compare','quote_or_book']);
  assert.equal(plan.plan.budgetReview.recommendation,'NATIVE_ALLOCATION_REVIEW_ONLY');
  assert.equal(plan.plan.budgetReview.sampleSpendCents,42000);
  assert.equal(plan.plan.budgetReview.sampleOnly,true);
  assert.equal(plan.spendCents,0);
  x.campaignBudget.hypotheticalCeilingCents=40000;
  assert.equal(buildGrowthFixture(x).plan.budgetReview.recommendation,'HOLD_CEILING_REACHED');
  x.campaignBudget.hypotheticalCeilingCents=50000;
  x.campaignBudget.mode='single_ad_set';
  assert.equal(buildGrowthFixture(x).plan.budgetReview.recommendation,'SINGLE_AD_SET_REVIEW_ONLY');
  for (const mutate of [
    p=>p.angles[1].journeyStage='discovery',p=>p.angles[1].journeyStage='customer',
    p=>p.campaignBudget.autoIncrease=true,p=>p.campaignBudget.platform='google',
    p=>p.campaignBudget.campaignId='cross-scope',p=>p.campaignBudget.optimizationEvent='click',
    p=>p.campaignBudget.hypotheticalCeilingCents=-1,p=>p.task.budgetCents=1,
  ]) { const changed=makeInput(); mutate(changed); assert.throws(()=>buildGrowthFixture(changed)); }
});

test('protects positive scoped CRM intent despite platform zero; never claims individual intent', () => {
  const x=makeInput();
  x.events.forEach(e=>e.angleId='angle-1');
  const {plan}=buildGrowthFixture(x);
  assert.equal(plan.pauseProposals.length,0);
  assert.ok(plan.pauseHolds.some(h=>h.adId==='ad-1' && h.reason==='RECONCILE_ATTRIBUTED_INTENT'));
  assert.equal(plan.intentEvidence.basis,'aggregate-scoped-fixture-not-individual-prediction');
  assert.equal(plan.intentEvidence.settledPayments,1);
});

test('cross-campaign rule uses exact same creative and strictly over 3x CAC while protecting conversion and grace',()=>{
  const x=makeInput();
  x.ads[0].spendCents=16000;
  const other={...x.ads[0],id:'ad-3',campaignId:'camp-2',spendCents:15000};
  x.ads.push(other);
  assert.equal(buildGrowthFixture(x).plan.pauseProposals[0].reason,'ZERO_CONVERSION_CREATIVE_OVER_3X_CAC_ACROSS_CAMPAIGNS');
  assert.equal(buildGrowthFixture(x).plan.budgetReview.sampleSpendCents,37000);
  other.spendCents=14000;
  assert.equal(buildGrowthFixture(x).plan.pauseProposals.length,0);
  other.spendCents=15000;
  other.conversions=1;
  assert.equal(buildGrowthFixture(x).plan.pauseProposals.length,0);
  other.conversions=0;
  other.startAt='2026-12-18T12:00:00.000Z';
  assert.equal(buildGrowthFixture(x).plan.pauseProposals.length,0);
  other.startAt=x.ads[0].startAt;
  other.attributionSettled=false;
  assert.equal(buildGrowthFixture(x).plan.pauseProposals.length,0);
  other.attributionSettled=true;
  other.creativeId='different-exact-creative';
  assert.equal(buildGrowthFixture(x).plan.pauseProposals.length,0);
});

test('hourly Google exact negative triage is distinct from Meta, respects ambiguity and AI Max two-week window',()=>{
  const x=makeInput();
  assert.equal(buildGrowthFixture(x).plan.googleReview.cadence,'hourly-read-only');
  assert.equal(buildGrowthFixture(x).plan.negativeProposals.length,1);
  x.searchTerms[0].intentScore=6;
  assert.equal(buildGrowthFixture(x).plan.negativeProposals.length,0);
  x.searchTerms[0].intentScore=1;
  x.googleSearch.aiMaxEnabledAt='2026-12-18T00:00:00.000Z';
  assert.equal(buildGrowthFixture(x).plan.negativeProposals.length,0);
  x.googleSearch.aiMaxEnabledAt='2026-12-01T00:00:00.000Z';
  x.searchTerms[0].campaignId='camp-1';
  assert.throws(()=>buildGrowthFixture(x));
});
