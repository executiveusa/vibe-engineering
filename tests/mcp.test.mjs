import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import process from 'node:process';
import { compileArtifacts, loadArtifacts } from '../src/truth/compiler.mjs';
import { createTruthApi } from '../src/truth/api.mjs';
import { handleMcpRpc, PROTOCOL_VERSION, validateMcpHeaders } from '../src/mcp/core.mjs';

async function createApi() {
  const artifacts = await loadArtifacts(path.join(process.cwd(), 'truth', 'sources'));
  return createTruthApi(compileArtifacts(artifacts, { sourceCommit: 'test' }));
}

test('MCP discovery advertises current stateless protocol and tools', async () => {
  const api = await createApi();
  const response = await handleMcpRpc(api, { jsonrpc: '2.0', id: 1, method: 'server/discover' });
  assert.equal(response.result.resultType, 'complete');
  assert.deepEqual(response.result.supportedVersions, [PROTOCOL_VERSION]);
  assert.equal(response.result._meta['io.modelcontextprotocol/serverInfo'].name, 'vibe-engineering');

  const tools = await handleMcpRpc(api, { jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.deepEqual(tools.result.tools.map((tool) => tool.name), [
    'vibe_icm_map',
    'vibe_walk',
    'vibe_method',
    'vibe_skills',
    'vibe_skill',
    'vibe_run_skill',
    'vibe_truth',
    'vibe_workflow',
    'vibe_context',
    'vibe_detect',
    'vibe_compile_icmr',
    'vibe_validate_icmr',
    'vibe_registry',
    'vibe_skill_source',
    'vibe_route_workflow',
  ]);
});

test('ICM MCP tools expose a walkable backend map', async () => {
  const api = await createApi();
  const mapped = await handleMcpRpc(api, { jsonrpc: '2.0', id: 30, method: 'tools/call', params: { name: 'vibe_icm_map', arguments: {} } });
  assert.equal(mapped.result.structuredContent.id, 'vibe-engineering-backend');
  assert.deepEqual(mapped.result.structuredContent.lifecycle, ['DEFINE', 'PLAN', 'BUILD', 'VERIFY', 'REVIEW', 'SHIP']);

  const walked = await handleMcpRpc(api, { jsonrpc: '2.0', id: 31, method: 'tools/call', params: { name: 'vibe_walk', arguments: {} } });
  assert.equal(walked.result.structuredContent.test, 'vibe-icm-walk');
  assert.equal(walked.result.structuredContent.ok, true);
});

test('vibe skill tools expose and run canonical procedures', async () => {
  const api = await createApi();
  const listed = await handleMcpRpc(api, { jsonrpc: '2.0', id: 20, method: 'tools/call', params: { name: 'vibe_skills', arguments: {} } });
  assert.ok(listed.result.structuredContent.skills.some((skill) => skill.id === 'stop-slop'));
  const fetched = await handleMcpRpc(api, { jsonrpc: '2.0', id: 21, method: 'tools/call', params: { name: 'vibe_skill', arguments: { id: 'grill' } } });
  assert.equal(fetched.result.structuredContent.id, 'grill');
  const run = await handleMcpRpc(api, { jsonrpc: '2.0', id: 22, method: 'tools/call', params: { name: 'vibe_run_skill', arguments: { id: 'human-voice', input: { text: 'hello' } } } });
  assert.equal(run.result.structuredContent.skill.id, 'human-voice');
});

test('vibe_method returns the approved Vibe Engineering v2 truth artifact', async () => {
  const api = await createApi();
  const response = await handleMcpRpc(api, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'vibe_method', arguments: {} } });
  assert.equal(response.result.structuredContent.artifact.id, 'method.vibe-engineering-v2');
});

test('vibe_context preserves Truth API validation', async () => {
  const api = await createApi();
  const response = await handleMcpRpc(api, {
    jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'vibe_context', arguments: { project: { repository: 'executiveusa/vibe-engineering', mode: 'brownfield' }, task: { type: 'software-change', consequenceLevel: 'high' } } },
  });
  assert.equal(response.result.resultType, 'complete');
  assert.ok(response.result.structuredContent.truth.bundleHash);
});

test('ICMR MCP tools detect, compile, and validate the same runtime contract', async () => {
  const api = await createApi();
  const input = { title: 'Grant Operations Agent', description: 'An AI orchestrator routes grant research through reviewers and human approval before submission.', roles: ['orchestrator', 'researcher', 'reviewer'], constraints: ['no submission without human approval'], commercialValue: 'reduce grant preparation time' };
  const detected = await handleMcpRpc(api, { jsonrpc: '2.0', id: 10, method: 'tools/call', params: { name: 'vibe_detect', arguments: input } });
  assert.equal(detected.result.structuredContent.valid, true);
  const compiled = await handleMcpRpc(api, { jsonrpc: '2.0', id: 11, method: 'tools/call', params: { name: 'vibe_compile_icmr', arguments: input } });
  assert.equal(compiled.result.structuredContent.icmr.icmr_version, '1.0');
  const validated = await handleMcpRpc(api, { jsonrpc: '2.0', id: 12, method: 'tools/call', params: { name: 'vibe_validate_icmr', arguments: { icmr: compiled.result.structuredContent.icmr } } });
  assert.equal(validated.result.structuredContent.valid, true);
});

test('MCP HTTP headers cannot disagree with the JSON-RPC request', () => {
  const request = { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'vibe_method', arguments: {} } };
  assert.equal(validateMcpHeaders({ 'mcp-protocol-version': PROTOCOL_VERSION, 'mcp-method': 'tools/call', 'mcp-name': 'vibe_method' }, request).valid, true);
  assert.equal(validateMcpHeaders({ 'mcp-method': 'tools/list' }, request).valid, false);
  assert.equal(validateMcpHeaders({ 'mcp-name': 'other_tool' }, request).valid, false);
});
