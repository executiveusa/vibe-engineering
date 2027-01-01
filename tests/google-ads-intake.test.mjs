import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {draftIntake,stageRoute} from '../skills/google-ads/lib/intake.mjs';
const scope={businessKey:'example-roofing',authenticated:true,sourceVerified:true,sourceReceipt:'a'.repeat(64)};
const data={businessKey:scope.businessKey,model:'local-service',objective:'qualified-leads',policyClass:'standard',currency:'USD',netUnitRevenueCents:100000,variableUnitCostCents:60000,paidConversionRateBps:2500,retainedMarginBps:2500,testBudgetCents:30000,capacityUnits:20,sourceReceipt:scope.sourceReceipt};
const r=(p={},s=scope)=>draftIntake({...data,...p},{scope:s});
test('every canonical stage one path, no authority automatically',()=>{for(const stage of ['INTENT','SPEC','PLAN','BUILD','PROOF','COUNCIL','JUDGE','SHIP','OPERATE']){const x=stageRoute(stage);assert.ok(x);assert.equal(x.transitionAuthorized,false);assert.ok(existsSync(x.nextRead));assert.ok(x.nextRead.endsWith('/CONTEXT.md'));assert.equal(Object.keys(x).includes('body'),false)}assert.equal(stageRoute('unknown'),null);assert.equal(stageRoute('00_intake').id,'INTENT')});
test('local service unit math',()=>{const x=r();assert.equal(x.status,'DRAFT');assert.equal(x.economics.breakEvenCPACents,40000);assert.equal(x.economics.targetCPACents,30000);assert.equal(x.economics.breakEvenCPLCents,10000);assert.equal(x.economics.targetCPLCents,7500);assert.equal(x.liveActionsAllowed,false);assert.equal(x.costCents,0)});
test('commerce order economics require settled purchase',()=>{const x=r({model:'ecommerce',objective:'settled-sales',netUnitRevenueCents:10000,variableUnitCostCents:6000,paidConversionRateBps:null,testBudgetCents:3000});assert.equal(x.status,'DRAFT');assert.equal(x.economics.breakEvenROAS,2.5);assert.equal(x.economics.targetROAS,10000/3000);assert.equal(x.economics.targetCPLCents,null);assert.equal(r({model:'ecommerce'}).status,'HOLD')});
test('B2B uses paid qualified lead cohort',()=>assert.equal(r({model:'b2b-lead'}).economics.breakEvenCPLCents,10000));
test('subscriptions require retained cohort outcome',()=>{assert.equal(r({model:'subscription'}).status,'HOLD');assert.equal(r({model:'subscription',objective:'retained-subscriber'}).status,'DRAFT')});
test('nonprofit app and awareness have objective path no fabricated ROI',()=>{for(const model of ['app','nonprofit','awareness']){const x=r({model,objective:'qualified-action'});assert.equal(x.status,'HOLD');assert.equal(x.economics,null);assert.ok(x.guide)}});
test('unknown business can enter discovery but not scale',()=>assert.equal(r({model:'unknown',objective:'unknown'}).reason,'business-objective-unknown'));
test('unauthenticated and other tenant blocked',()=>{assert.equal(r({},null).reason,'scope-required');assert.equal(r({}, {...scope,businessKey:'other'}).reason,'scope-required')});
test('untrusted or mismatched evidence holds',()=>{assert.equal(r({}, {...scope,sourceVerified:false}).reason,'unverified-economics');assert.equal(r({sourceReceipt:'b'.repeat(64)}).reason,'unverified-economics')});
test('regulated and unknown policies not silently cleared',()=>{assert.equal(r({policyClass:'regulated'}).reason,'policy-review-required');assert.equal(r({policyClass:'unknown'}).reason,'policy-review-required')});
test('no arbitrary PII keys',()=>assert.equal(r({patientName:'Example'}).reason,'input-shape'));
test('null never zero and zero denominator never infinite',()=>{assert.equal(r({variableUnitCostCents:null}).reason,'missing-metric');assert.equal(r({paidConversionRateBps:0}).reason,'lead-to-paid-rate-or-objective-required');assert.equal(r({netUnitRevenueCents:0}).reason,'nonpositive-contribution-budget-capacity')});
test('negative margin and malformed rates denied',()=>{assert.equal(r({variableUnitCostCents:-1}).reason,'invalid-numeric');assert.equal(r({paidConversionRateBps:10001}).reason,'invalid-rate');assert.equal(r({variableUnitCostCents:100001}).reason,'nonpositive-contribution-budget-capacity')});
test('unaffordable capacity mismatch holds',()=>assert.equal(r({testBudgetCents:1000000,capacityUnits:1}).reason,'target-or-capacity-mismatch'));
test('owner target with no contribution room holds',()=>assert.equal(r({retainedMarginBps:10000}).reason,'no-acquisition-room'));
test('stage and input cannot turn on live actions',()=>{assert.equal(r({liveActionsAllowed:true}).status,'HOLD');assert.equal(r().liveActionsAllowed,false);assert.equal(stageRoute('SHIP').transitionAuthorized,false)});

test('large amounts use exact fixed-point multiplication',()=>{const x=r({netUnitRevenueCents:999999999999,variableUnitCostCents:0,retainedMarginBps:1,testBudgetCents:30000});assert.equal(x.economics.targetCPACents,Number(999999999999n*9999n/10000n))});
test('invalid currency refused',()=>assert.equal(r({currency:'ZZZ'}).reason,'currency'));
test('complete metadata-only topic index, no private document IDs, no transcript text',()=>{const j=JSON.parse(readFileSync('skills/google-ads/references/ben-heath-topic-index.json','utf8'));assert.equal(j.records.length,245);assert.equal(new Set(j.records.map(r=>r.videoId)).size,245);assert.deepEqual(j.coverage,{full:240,partial:4,missing:1});for(const row of j.records){assert.deepEqual(Object.keys(row).sort(),['date','title','topics','transcriptStatus','videoId'].sort());assert.match(row.videoId,/^[\w-]{11}$/)}})
