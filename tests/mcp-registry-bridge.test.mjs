import test from 'node:test';
import assert from 'node:assert/strict';
import { compileArtifacts, loadArtifacts } from '../src/truth/compiler.mjs';
import { createTruthApi } from '../src/truth/api.mjs';
import { handleMcpRpc } from '../src/mcp/core.mjs';
import { listSkillSources } from '../src/workflows/skill-router.mjs';

const PIN = 'a'.repeat(40);
const api = createTruthApi(compileArtifacts(await loadArtifacts('truth/sources'), { sourceCommit: PIN }));
const call = (name, args = {}, target = api) => handleMcpRpc(target, { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } });
const value = (r) => r.result.structuredContent;

test('registry paginates the same complete metadata source without loading skill bodies', async () => {
  let offset = 0;
  const seen = [];
  do {
    const res = value(await call('vibe_registry', { offset, limit: 30, houseCommit: PIN }));
    assert.equal(res.pinStatus, 'MATCH');
    assert.equal(res.execution, 'NOT_EXECUTED');
    assert.equal(res.workflows.length, 9);
    assert.deepEqual(res.coverage, { local: 70, external: 31, total: 101 });
    assert.match(res.registryHash, /^[a-f0-9]{64}$/);
    assert.deepEqual(res.readOrder.slice(0, 3), ['AGENTS.md','ICMR.yaml','CONTEXT.md']);
    for (const item of res.sources) {
      assert.equal(Object.hasOwn(item, 'steps'), false);
      assert.equal(Object.hasOwn(item, 'url'), false);
      seen.push(item.id);
    }
    offset = res.nextOffset;
  } while (offset !== null);
  assert.equal(seen.length, new Set(seen).size);
  assert.deepEqual(seen, listSkillSources().map((s) => s.id));
});

test('exact pinned lookup exposes new media and standalone skills; denied references stay denied', async () => {
  for (const id of ['blue-hour-world','graybox-animatic','show-me']) {
    const res = value(await call('vibe_skill_source', { id, houseCommit: PIN }));
    assert.equal(res.source.id, id);
    assert.ok(res.source.url.includes('/blob/' + PIN + '/'));
    assert.ok(res.source.nextRead.startsWith('skills/'));
  }
  const blocked = value(await call('vibe_skill_source', { id: 'impeccable', houseCommit: PIN }));
  assert.equal(blocked.source.status, 'quarantined');
  assert.equal(blocked.source.nextRead, null);
  assert.equal((await call('vibe_skill_source', { id: 'does-not-exist', houseCommit: PIN })).error.code, -32004);
});

test('source mismatch prevents routing or body lookup and discovery reports drift', async () => {
  const other = 'b'.repeat(40);
  assert.equal(value(await call('vibe_registry', { houseCommit: other })).pinStatus, 'DRIFT');
  assert.equal(value(await call('vibe_registry')).pinStatus, 'PIN_REQUIRED');
  for (const [tool,args] of [['vibe_route_workflow',{request:'blue hour world',icmStage:'PLAN'}],['vibe_skill_source',{id:'show-me'}]]) {
    const res = await call(tool, { ...args, houseCommit: other });
    assert.equal(res.error.code, -32041);
    assert.equal(res.error.data.execution, 'NOT_EXECUTED');
    assert.equal(res.result, undefined);
  }
  assert.equal((await call('vibe_skill_source', { id: 'show-me' })).error.code, -32602);
  const unverified = createTruthApi(compileArtifacts(await loadArtifacts('truth/sources'), { sourceCommit: 'local' }));
  assert.equal(value(await call('vibe_registry', {}, unverified)).pinStatus, 'SOURCE_UNVERIFIED');
  assert.equal((await call('vibe_skill_source', { id:'show-me', houseCommit:PIN }, unverified)).error.code, -32041);
});

test('route uses existing ICM stage and one selected workflow, never executes', async () => {
  const res = value(await call('vibe_route_workflow',{request:'Create blue hour world neon scene',icmStage:'PLAN',houseCommit:PIN}));
  assert.equal(res.packet.workflow.id,'w8-media-gen');
  assert.equal(res.packet.icmStage,'PLAN');
  assert.ok(res.packet.availableLocalSkills.some((s) => s.id === 'blue-hour-world'));
  assert.equal(res.packet.review.codeReview.status,'NOT_EXECUTED');
  assert.equal(res.packet.review.independent.state,'PICK_REVIEW_MODEL');
  assert.equal(res.execution,'NOT_EXECUTED');
  for (const args of [
    {request:'',icmStage:'PLAN',houseCommit:PIN},
    {request:'review',icmStage:'unknown',houseCommit:PIN},
    {request:'review',icmStage:'PLAN',houseCommit:PIN,workflowId:'fake'},
    {request:'review',icmStage:'PROOF',houseCommit:PIN,execute:true},
    {request:'x'.repeat(4001),icmStage:'PLAN',houseCommit:PIN},
  ]) assert.equal((await call('vibe_route_workflow',args)).error.code,-32602);
  for (const args of [{offset:-1},{limit:51},{workflowId:'fake'},{houseCommit:'main'},{extra:true}]) {
    assert.equal((await call('vibe_registry',args)).error.code,-32602);
  }
});
