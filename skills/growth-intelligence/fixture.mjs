// Pure fixture-only evaluator. No I/O, connector, persistence, scheduler or actuator.
import { createHash } from 'node:crypto';

const assert = (ok, reason) => { if (!ok) throw new TypeError(reason); };
const token = (s) => typeof s === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/.test(s);
const text = (s) => typeof s === 'string' && s.trim().length > 0 && s.length <= 1000;
const integer = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 100_000_000_000;
const lower = (s) => s.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ');
const canonical = (v) => {
  if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
  if (v && typeof v === 'object') {
    assert(Object.getPrototypeOf(v) === Object.prototype, 'plain JSON fixture required');
    return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}';
  }
  assert(v === null || ['string', 'boolean'].includes(typeof v) || (typeof v === 'number' && Number.isFinite(v)), 'plain JSON fixture required');
  return JSON.stringify(v);
};
const digest = (v) => createHash('sha256').update(canonical(v)).digest('hex');
const collection = (a, max, label) => {
  assert(Array.isArray(a) && a.length <= max, label + ' invalid'); return a;
};
const object = (o) => o != null && typeof o === 'object' && !Array.isArray(o);
const only = (obj, keys) => {
  assert(object(obj) && Object.keys(obj).every(k=>keys.includes(k)), 'unexpected fixture field');
};
const timestamp = (s) => {
  assert(typeof s === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s), 'UTC observation required');
  const t = Date.parse(s);
  assert(Number.isFinite(t) && new Date(t).toISOString() === s, 'invalid UTC observation');
  return t;
};
const sameScope = (row, scope) => object(row) && row.tenantId === scope.tenantId && row.clientId === scope.clientId;
const futureAge = (at, now) => {
  const age = now - timestamp(at); assert(age >= 0, 'future evidence is not valid'); return age;
};
const HOUR = 3_600_000, DAY = 24 * HOUR;
const distinct = (rows, key, label) => {
  const map = new Map();
  for (const row of rows) {
    assert(token(row[key]) && !map.has(row[key]), label + ' ID missing or duplicate');
    map.set(row[key], row);
  }
  return map;
};
function attribution(events, scope, angleIds, currency, now) {
  const unique = new Map();
  const payments = new Map();
  const leads = new Map(), deals = new Map();
  for (const row of collection(events, 1000, 'events')) {
    only(row, ['tenantId','clientId','id','kind','leadId','dealId','paymentId','angleId','amountCents','currency','observedAt']);
    assert(sameScope(row, scope), 'cross-scope evidence rejected');
    assert(token(row.id) && token(row.leadId) && angleIds.has(row.angleId) && row.currency === currency && integer(row.amountCents), 'invalid attribution row');
    futureAge(row.observedAt, now);
    assert(['qualified_lead','accepted_deal','settled_payment'].includes(row.kind), 'unknown attribution event');
    if (row.kind === 'qualified_lead') assert(row.dealId === null && row.paymentId === null && row.amountCents === 0, 'lead cannot be revenue');
    if (row.kind === 'accepted_deal') assert(token(row.dealId) && row.paymentId === null && row.amountCents === 0, 'deal cannot be revenue');
    if (row.kind === 'settled_payment') assert(token(row.dealId) && token(row.paymentId) && row.amountCents > 0, 'settled payment needs amount and IDs');
    const key = digest(row);
    if (unique.has(row.id)) { assert(unique.get(row.id) === key, 'conflicting event'); continue; }
    unique.set(row.id, key);
    const { id, ...semantic } = row;
    const bucket = row.kind === 'qualified_lead' ? leads : row.kind === 'accepted_deal' ? deals : payments;
    const dimension = row.kind === 'qualified_lead' ? row.leadId : row.kind === 'accepted_deal' ? row.dealId : row.paymentId;
    if (bucket.has(dimension)) assert(digest(bucket.get(dimension)) === digest(semantic), 'conflicting attribution identity');
    else bucket.set(dimension, semantic);
  }
  const accepted = new Map([...deals].filter(([, row]) => {
    const lead = leads.get(row.leadId);
    return lead && lead.angleId === row.angleId && timestamp(lead.observedAt) <= timestamp(row.observedAt);
  }));
  const settled = [...payments.values()].filter(row => {
    const deal = accepted.get(row.dealId);
    return deal && deal.leadId === row.leadId && deal.angleId === row.angleId &&
      timestamp(deal.observedAt) <= timestamp(row.observedAt);
  });
  const cents = settled.reduce((sum, row) => sum + row.amountCents, 0);
  assert(Number.isSafeInteger(cents), 'attribution amount overflow');
  return {
    evidenceType: 'synthetic-fixture', currency, qualifiedLeads: leads.size,
    acceptedDeals: accepted.size, settledPayments: settled.length,
    settledPaymentCents: cents, unmatchedDeals: deals.size - accepted.size, unmatchedPayments: payments.size - settled.length,
  };
}

export function buildGrowthFixture(input) {
  only(input, ['mode','principal','membership','task','account','signals','approvedClaims','destination','angles','policy','ads','searchTerms','events','campaignBudget','review']);
  const { mode, principal: scope, membership, task, account, signals, approvedClaims, destination, angles, policy, ads, searchTerms, events, campaignBudget, review } = input;
  assert(mode === 'fixture', 'only synthetic fixture mode is implemented');
  only(scope, ['tenantId','clientId','actorId','sandboxId','role']);
  assert([scope.tenantId,scope.clientId,scope.actorId,scope.sandboxId].every(token) && scope.role === 'worker','worker scope required');
  const members = collection(membership, 100, 'membership');
  const membershipKeys = new Set();
  for (const member of members) {
    only(member,['tenantId','clientId','actorId','role','sandboxId']);
    assert([member.tenantId,member.clientId,member.actorId].every(token) && ['worker','reviewer'].includes(member.role), 'invalid fixture membership');
    if (member.role === 'worker') assert(token(member.sandboxId), 'worker sandbox required');
    else assert(member.sandboxId === undefined, 'reviewer cannot inherit worker sandbox');
    const key = canonical([member.tenantId,member.clientId,member.actorId]);
    assert(!membershipKeys.has(key), 'ambiguous membership');
    membershipKeys.add(key);
  }
  assert(members.some(member => sameScope(member, scope) && member.actorId === scope.actorId && member.role === 'worker' && member.sandboxId === scope.sandboxId), 'worker not assigned');
  only(task,['tenantId','clientId','taskId','runId','beadId','sandboxId','observedAt','budgetCents']);
  assert(sameScope(task,scope) && scope.sandboxId === task.sandboxId && [task.taskId,task.runId,task.beadId].every(token) && task.budgetCents === 0, 'fixture task scope or zero-budget required');
  const now = timestamp(task.observedAt);
  only(account,['tenantId','clientId','domain','lifecycle','optedOut']);
  assert(sameScope(account,scope) && account.lifecycle === 'prospect' && account.optedOut === false, 'account excluded');
  assert(typeof account.domain === 'string' && /^[a-z0-9][a-z0-9.-]*\.example$/.test(account.domain), 'fixture domain required');
  assert(typeof destination === 'string' && /^https:\/\/example\.test\/[a-z0-9/_-]*$/i.test(destination), 'fixture landing destination required');
  const signalMap = distinct(collection(signals,25,'signals'),'id','signal');
  for (const signal of signalMap.values()) {
    only(signal,['tenantId','clientId','id','source','observedAt','statement']);
    assert(sameScope(signal,scope) && text(signal.source) && text(signal.statement) && futureAge(signal.observedAt,now) <= 7*DAY, 'fresh scoped source required');
  }
  const claims = distinct(collection(approvedClaims,25,'claims'),'id','claim');
  for (const claim of claims.values()) {
    only(claim,['tenantId','clientId','id','statement']); assert(sameScope(claim,scope) && text(claim.statement), 'scoped claim fact required');
  }
  const angleMap = distinct(collection(angles,3,'angles'),'id','angle');
  assert(angleMap.size === 3,'exactly three angles required');
  const titles = new Set(), stages = new Set();
  const intentByStage = { discovery: 'problem_awareness', consideration: 'learn_or_compare', decision: 'quote_or_book' };
  for (const angle of angleMap.values()) {
    only(angle,['id','title','signalId','claimId','journeyStage']);
    assert(Object.hasOwn(intentByStage, angle.journeyStage) && !stages.has(angle.journeyStage), 'one distinct acquisition journey stage required');
    stages.add(angle.journeyStage);
    assert(text(angle.title) && signalMap.has(angle.signalId) && claims.has(angle.claimId), 'angle needs existing signal and approved fact');
    assert(!titles.has(lower(angle.title)), 'angle titles must differ'); titles.add(lower(angle.title));
  }
  only(policy,['graceDays','targetCacCents','maxMetricAgeHours','minImpressions','maxPauseProposals','maxNegativeProposals','protectedTerms','currency']);
  assert(Number.isInteger(policy.graceDays) && policy.graceDays >= 14 && policy.graceDays <= 90 && integer(policy.targetCacCents) && policy.targetCacCents > 0 &&
    Number.isInteger(policy.maxMetricAgeHours) && policy.maxMetricAgeHours > 0 && policy.maxMetricAgeHours <= 24 &&
    integer(policy.minImpressions) && policy.minImpressions >= 1000 &&
    Number.isInteger(policy.maxPauseProposals) && policy.maxPauseProposals >= 0 && policy.maxPauseProposals <= 3 &&
    Number.isInteger(policy.maxNegativeProposals) && policy.maxNegativeProposals >= 0 && policy.maxNegativeProposals <= 3 &&
    typeof policy.currency === 'string' && /^[A-Z]{3}$/.test(policy.currency), 'conservative fixture policy required');
  const protectedTerms = collection(policy.protectedTerms,50,'protected terms'); assert(protectedTerms.length > 0 && protectedTerms.every(text), 'explicit protected terms required');
  const protectedNormalized = protectedTerms.map(lower);
  // A simulated lifetime campaign ceiling is a planning assumption, not authority to spend.
  only(campaignBudget,['platform','campaignId','mode','hypotheticalCeilingCents','optimizationEvent','autoIncrease']);
  assert(campaignBudget.platform === 'meta' && token(campaignBudget.campaignId) &&
    ['campaign_budget','single_ad_set'].includes(campaignBudget.mode) && integer(campaignBudget.hypotheticalCeilingCents) &&
    campaignBudget.hypotheticalCeilingCents > 0 && campaignBudget.optimizationEvent === 'qualified_lead' &&
    campaignBudget.autoIncrease === false, 'bounded hypothetical campaign plan required');
  const measured = attribution(events,scope,angleMap,policy.currency,now);
  // Even a lead attributed at angle level is enough to hold a pause for reconciliation.
  // It is not a claim that a particular ad converted, nor that a prospect is identifiable.
  const protectedAngles = new Set(events.map(event=>event.angleId));
  const adMap = distinct(collection(ads,200,'ads'),'id','ad');
  const pauseCandidates = [], pauseHolds = [], campaigns = new Set();
  for (const ad of adMap.values()) {
    only(ad,['tenantId','clientId','id','campaignId','angleId','startAt','observedAt','impressions','spendCents','conversions','status']);
    assert(sameScope(ad,scope) && token(ad.campaignId) && angleMap.has(ad.angleId) && [ad.impressions,ad.spendCents,ad.conversions].every(integer) && ['active','paused'].includes(ad.status), 'invalid scoped ad evidence');
    campaigns.add(ad.campaignId);
    const age = futureAge(ad.startAt, now), lag = futureAge(ad.observedAt, now);
    assert(timestamp(ad.startAt) <= timestamp(ad.observedAt), 'ad observation precedes start');
    const reason = ad.status !== 'active' ? 'NOT_ACTIVE' : ad.conversions > 0 ? 'PRESERVE_CONVERTER' : protectedAngles.has(ad.angleId) ? 'RECONCILE_ATTRIBUTED_INTENT' : lag > policy.maxMetricAgeHours*HOUR ? 'STALE_METRICS' : age < policy.graceDays*DAY ? 'GRACE_PERIOD' : ad.impressions < policy.minImpressions ? 'INSUFFICIENT_SAMPLE' : ad.spendCents < policy.targetCacCents * 2 ? 'BELOW_LOSS_THRESHOLD' : null;
    if (reason) pauseHolds.push({adId:ad.id,reason});
    else pauseCandidates.push({adId:ad.id,campaignId:ad.campaignId,reason:'ZERO_CONVERSION_SPEND_AT_LEAST_2X_CAC',spendCents:ad.spendCents});
  }
  assert(campaigns.size === 1 && campaigns.has(campaignBudget.campaignId), 'single campaign budget scope required');
  const sampleSpendCents = [...adMap.values()].reduce((sum, ad)=>sum+ad.spendCents,0);
  assert(Number.isSafeInteger(sampleSpendCents), 'sample spend overflow');
  const budgetRecommendation = sampleSpendCents >= campaignBudget.hypotheticalCeilingCents ? 'HOLD_CEILING_REACHED' :
    campaignBudget.mode === 'campaign_budget' ? 'NATIVE_ALLOCATION_REVIEW_ONLY' : 'SINGLE_AD_SET_REVIEW_ONLY';
  pauseCandidates.sort((a,b)=>b.spendCents-a.spendCents||a.adId.localeCompare(b.adId,'en'));
  for (const row of pauseCandidates.slice(policy.maxPauseProposals)) pauseHolds.push({adId:row.adId,reason:'PROPOSAL_CAP'});
  const negatives = [], negativeHolds = [], termRules = new Map();
  for (const row of collection(searchTerms,200,'search terms')) {
    only(row,['tenantId','clientId','campaignId','term','classification','observedAt','impressions','conversions','rationale']);
    assert(sameScope(row,scope) && campaigns.has(row.campaignId) && text(row.term) && text(row.rationale) && ['irrelevant','relevant','unknown'].includes(row.classification) && integer(row.impressions) && integer(row.conversions), 'invalid scoped search evidence');
    const term = lower(row.term);
    const lag = futureAge(row.observedAt,now);
    const key = canonical([row.campaignId,term]);
    if (termRules.has(key)) { assert(termRules.get(key) === digest(row), 'conflicting search-term evidence'); continue; }
    termRules.set(key,digest(row));
    const reason = row.conversions > 0 ? 'PRESERVE_CONVERTER' : lag > policy.maxMetricAgeHours*HOUR ? 'STALE_METRICS' : row.impressions === 0 ? 'NO_SAMPLE' :
      row.classification !== 'irrelevant' ? 'NOT_EXPLICITLY_IRRELEVANT' :
      protectedNormalized.some(p=>term.includes(p)||p.includes(term)) ? 'PROTECTED_TERM' :
      !/^[a-z0-9 ]{1,80}$/.test(term) || term.split(' ').length>10 ? 'UNSAFE_OR_UNSUPPORTED_TERM' : null;
    if (reason) negativeHolds.push({campaignId:row.campaignId,term,reason});
    else negatives.push({campaignId:row.campaignId,term,matchType:'exact',reason:row.rationale});
  }
  negatives.sort((a,b)=>a.campaignId.localeCompare(b.campaignId,'en')||a.term.localeCompare(b.term,'en'));
  for (const row of negatives.slice(policy.maxNegativeProposals)) negativeHolds.push({campaignId:row.campaignId,term:row.term,reason:'PROPOSAL_CAP'});
  // Bind the entire request, policy and all evidence, not just the selected result.
  const { review: _review, ...candidate } = input;
  const fingerprint = digest(candidate);
  if (review != null) {
    only(review,['tenantId','clientId','actorId','taskId','runId','digest','decision']);
    assert(sameScope(review,scope) && review.taskId===task.taskId && review.runId===task.runId && review.digest===fingerprint &&
      review.actorId!==scope.actorId && review.decision==='accept_fixture' && members.some(m=>sameScope(m,scope)&&m.role==='reviewer'&&m.actorId===review.actorId), 'fixture approval scope, actor or digest mismatch');
  }
  return {
    mode:'fixture', status:review ? 'REVIEWED_FIXTURE' : 'PENDING_REVIEW', execution:'NOT_EXECUTED', liveAllowed:false, spendCents:0, digest:fingerprint,
    receipt:{tenantId:scope.tenantId,clientId:scope.clientId,actorId:scope.actorId,sandboxId:scope.sandboxId,taskId:task.taskId,runId:task.runId,beadId:task.beadId,observedAt:task.observedAt,reviewerId:review?.actorId??null,source:'synthetic-fixture',nextAction:'HOLD_LIVE'},
    plan:{account:account.domain,destination,angles:angles.map(a=>({...a,intentHypothesis:intentByStage[a.journeyStage],approvedFact:claims.get(a.claimId).statement})),
      budgetReview:{...campaignBudget, sampleSpendCents, sampleOnly:true, recommendation:budgetRecommendation, execution:'NOT_EXECUTED', observedCurrency:policy.currency},
      intentEvidence:{basis:'aggregate-scoped-fixture-not-individual-prediction', qualifiedLeads:measured.qualifiedLeads, acceptedDeals:measured.acceptedDeals, settledPayments:measured.settledPayments, protectionAngleIds:[...protectedAngles].sort()},
      pauseProposals:pauseCandidates.slice(0,policy.maxPauseProposals),pauseHolds,negativeProposals:negatives.slice(0,policy.maxNegativeProposals),negativeHolds,attribution:measured}
  };
}
