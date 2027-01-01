/** Pure offline planning helper; no account, network, or authorization mechanism. */
import stageMap from '../stage-map.json' with { type:'json' };
const MODELS=new Set(['local-service','b2b-lead','ecommerce','subscription','app','nonprofit','awareness','unknown']);
const OBJECTIVES=new Set(['qualified-leads','settled-sales','retained-subscriber','in-app-action','qualified-action','measured-lift','unknown']);
const POLICY=new Set(['standard','regulated','unknown']);
const inputKeys=['businessKey','model','objective','policyClass','currency','netUnitRevenueCents','variableUnitCostCents','paidConversionRateBps','retainedMarginBps','testBudgetCents','capacityUnits','sourceReceipt'];
const BASE='skills/google-ads/';
const safe = x=>x===null||(Number.isSafeInteger(x)&&x>=0&&x<=1e12);
const mulBps=(amount,bps)=>Number(BigInt(amount)*BigInt(bps)/10000n);
const safeBps = x=>x===null||(Number.isSafeInteger(x)&&x>=0&&x<=10000);
const hold=reason=>({status:'HOLD',reason,liveActionsAllowed:false,costCents:0,candidate:null});
const isRecord=x=>x&&Object.getPrototypeOf(x)===Object.prototype;
export function stageRoute(stage) {
  const entry=stageMap.stages.find(x=>x.id===stage||x.folder===stage);
  return entry?{id:entry.id,nextRead:BASE+'stages/'+entry.folder+'/CONTEXT.md',artifact:entry.artifact,next:entry.next,transitionAuthorized:false}:null;
}
export function draftIntake(input,{scope=null}={}) {
  if(!isRecord(input)||Object.keys(input).some(k=>!inputKeys.includes(k)))return hold('input-shape');
  if(!scope||scope.authenticated!==true||typeof scope.businessKey!=='string'||scope.businessKey!==input.businessKey)return hold('scope-required');
  if(!/^[a-z0-9][a-z0-9-]{0,79}$/.test(input.businessKey??'')||!MODELS.has(input.model)||!OBJECTIVES.has(input.objective)||!POLICY.has(input.policyClass))return hold('classification-required');
  if(input.currency!==null&&input.currency!==undefined&&(!/^[A-Z]{3}$/.test(input.currency)||!Intl.supportedValuesOf('currency').includes(input.currency)))return hold('currency');
  const fields=['netUnitRevenueCents','variableUnitCostCents','testBudgetCents','capacityUnits'];
  for(const k of fields)if(!safe(input[k]??null))return hold('invalid-numeric');
  if(!safeBps(input.paidConversionRateBps??null)||!safeBps(input.retainedMarginBps??null))return hold('invalid-rate');
  const verified=scope.sourceVerified===true&&scope.sourceReceipt===input.sourceReceipt&&typeof input.sourceReceipt==='string'&&/^[0-9a-f]{64}$/.test(input.sourceReceipt);
  const financial=['local-service','b2b-lead','ecommerce','subscription'].includes(input.model);
  const modelGuide={
    'local-service':'Search high intent, location and capacity; qualified lead to paid appointment',
    'b2b-lead':'Search specific intent, qualified lead to closed contract; account for sales-cycle lag',
    'ecommerce':'Search or Shopping after feed/stock and margin validation; PMax only after signal proof',
    'subscription':'Search where intent fit; retained cohort contribution and payback first',
    'app':'App campaign only with verified app outcome, store eligibility and privacy proof; otherwise discovery',
    'nonprofit':'Qualified mission action or approved donation outcome under applicable grant/policy constraints',
    'awareness':'Reach/lift objective with verified baseline; do not invent financial conversion value',
    'unknown':'Discover offer, customer and measurable outcome before channel choice'
  };
  const base={status:'HOLD',businessKey:input.businessKey,guide:modelGuide[input.model],economics:null,liveActionsAllowed:false,costCents:0,candidate:null,sourceVerified:verified};
  if(input.policyClass!=='standard')return {...base,reason:'policy-review-required'};
  if(input.model==='unknown'||input.objective==='unknown')return {...base,reason:'business-objective-unknown'};
  if(!financial)return {...base,reason:'measurement-objective-specific-review'};
  if(!verified)return {...base,reason:'unverified-economics'};
  const {netUnitRevenueCents:rev,variableUnitCostCents:cost,paidConversionRateBps:rate,retainedMarginBps:margin,testBudgetCents:budget,capacityUnits:cap}=input;
  if([rev,cost,margin,budget,cap,input.currency].some(x=>x===null||x===undefined))return {...base,reason:'missing-metric'};
  if(!rev||rev<=cost||!budget||!cap)return {...base,reason:'nonpositive-contribution-budget-capacity'};
  const contribution=rev-cost;
  const targetCPA=mulBps(contribution,10000-margin);
  if(!targetCPA)return {...base,reason:'no-acquisition-room'};
  const lead=input.model==='local-service'||input.model==='b2b-lead';
  if(lead&&(!rate||input.objective!=='qualified-leads'))return {...base,reason:'lead-to-paid-rate-or-objective-required'};
  if(input.model==='ecommerce'&&input.objective!=='settled-sales')return {...base,reason:'purchase-objective-required'};
  if(input.model==='subscription'&&input.objective!=='retained-subscriber')return {...base,reason:'retained-cohort-objective-required'};
  const economics={currency:input.currency,contributionPerPaidUnitCents:contribution,breakEvenCPACents:contribution,
    targetCPACents:targetCPA,
    breakEvenCPLCents:lead?mulBps(contribution,rate):null,
    targetCPLCents:lead?mulBps(targetCPA,rate):null,
    breakEvenROAS:lead?null:rev/contribution,
    targetROAS:lead?null:rev/targetCPA,
    scenarioPaidUnitsAtTarget:budget/targetCPA,
    testBudgetCents:budget,capacityUnits:cap};
  if((lead&&economics.targetCPLCents===0)||economics.scenarioPaidUnitsAtTarget>cap)return {...base,economics,reason:'target-or-capacity-mismatch'};
  // A viable model of economics does not prove measurement, permission, policy approval or campaign fit.
  return {...base,status:'DRAFT',economics,candidate:'one bounded offer hypothesis; validate conversion and current policy at PLAN',reason:'draft-only-economics'};
}
