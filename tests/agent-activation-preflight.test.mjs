import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assess } from '../skills/vibe-engineering/scripts/preflight.mjs';
const success = (stdout) => ({ status:0,stdout });
const runtime = (cmd,args) => cmd === 'git' ? success('a'.repeat(40)+'\tHEAD\n') : args[0] === '--version' ? success('bd test fixture') : success('[{"id":"bd-fixture"}]');
test('readiness requires context, visual skill, catalog and actual ready result', () => {
  const result = assess('/fixture',{exists:()=>true,run:runtime});
  assert.equal(result.status,'PREFLIGHT_PASS');
  assert.deepEqual(result.ready,['bd-fixture']);
  assert.equal(result.upstreamStatus,'OBSERVED_NOT_ADOPTED');
});
test('missing beads fails closed', () => {
  const result = assess('/fixture',{exists:()=>true,run:()=>({status:127,stdout:''})});
  assert.equal(result.status,'HOLD');
  assert.deepEqual(result.ready,[]);
});
test('empty, malformed, or failed ready results cannot pass', () => {
  for (const response of [success('[]'),success('{}'),success('[{}]'),{status:1,stdout:'[{"id":"bd-fixture"}]'}]) {
    const result=assess('/fixture',{exists:()=>true,run:(cmd,args)=>cmd==='bd' && args[0]==='ready'?response:runtime(cmd,args)});
    assert.equal(result.status,'HOLD');
  }
});
test('missing context holds even when beads is ready', () => {
  assert.equal(assess('/fixture',{exists:p=>!p.endsWith('ICMR.yaml'),run:runtime}).status,'HOLD');
});
test('offline upstream is explicit and does not install new instructions', () => {
  const r=assess('/fixture',{exists:()=>true,run:(cmd,args)=>cmd==='git'?{status:1,stdout:''}:runtime(cmd,args)});
  assert.equal(r.upstreamStatus,'OFFLINE_OR_UNVERIFIED');
  assert.equal(r.icmObservedRevision,null);
});
