import { getSkill, listSkills, runSkill } from '../skills/index.mjs';
import { getIcmBackendMap } from '../../icm/backend/map.mjs';
import { runIcmWalk } from '../../icm/backend/walk.mjs';
import { handleRegistryTool } from './registry-bridge.mjs';

const PROTOCOL_VERSION = '2026-07-28';
const SERVER_INFO = { name: 'vibe-engineering', version: '2.4.0' };
const METHOD_ID = 'method.vibe-engineering-v2';
const HOUSE_PIN = { type: 'string', pattern: '^[0-9a-fA-F]{40}$' };

function complete(id, result) {
  return {
    jsonrpc: '2.0', id,
    result: { resultType: 'complete', ...result, _meta: { ...(result?._meta ?? {}), 'io.modelcontextprotocol/serverInfo': SERVER_INFO } },
  };
}

function error(id, code, message, data) {
  return { jsonrpc: '2.0', id: id ?? null, error: { code, message, ...(data === undefined ? {} : { data }) } };
}

function textResult(id, value) {
  return complete(id, { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }], structuredContent: value });
}

const WORK_INPUT_PROPERTIES = {
  title: { type: 'string' }, description: { type: 'string', minLength: 1 }, target: { type: 'string' }, commercialValue: { type: 'string' }, repository: { type: 'string' },
  mode: { type: 'string', enum: ['greenfield', 'brownfield'] }, roles: { type: 'array', items: { type: 'string' } }, constraints: { type: 'array', items: { type: 'string' } },
  approvals: { type: 'array', items: { type: 'string' } }, rollbackPoint: { type: 'string' },
};

function toolCatalog() {
  return [
    { name: 'vibe_icm_map', title: 'Get Vibe ICM Backend Map', description: 'Return the canonical walkable map of backend domains, interfaces, lifecycle, and authority.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
    { name: 'vibe_walk', title: 'Run Vibe ICM Walk Test', description: 'Verify that a fresh agent can traverse the mapped backend structure and find required interfaces and governance anchors.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
    { name: 'vibe_method', title: 'Get Vibe Engineering Method', description: 'Read the canonical Vibe Engineering method.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
    { name: 'vibe_skills', title: 'List Vibe Skills', description: 'List the open Vibe Engineering skill catalog. Use this when deciding which procedure fits a task.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
    { name: 'vibe_skill', title: 'Get Vibe Skill', description: 'Read one Vibe skill by id or alias.', inputSchema: { type: 'object', properties: { id: { type: 'string', minLength: 1 } }, required: ['id'], additionalProperties: false } },
    { name: 'vibe_run_skill', title: 'Run Vibe Skill', description: 'Return the canonical execution packet for one Vibe skill with caller-supplied context. The caller or agent executes the procedure; this tool does not silently perform external side effects.', inputSchema: { type: 'object', properties: { id: { type: 'string', minLength: 1 }, input: { type: 'object' } }, required: ['id'], additionalProperties: false } },
    { name: 'vibe_truth', title: 'Get Vibe Truth Artifact', description: 'Read one approved truth artifact by id from the Vibe Engineering control plane.', inputSchema: { type: 'object', properties: { id: { type: 'string', minLength: 1 } }, required: ['id'], additionalProperties: false } },
    { name: 'vibe_workflow', title: 'Get Vibe Workflow', description: 'Read one approved workflow artifact by id.', inputSchema: { type: 'object', properties: { id: { type: 'string', minLength: 1 } }, required: ['id'], additionalProperties: false } },
    { name: 'vibe_context', title: 'Resolve Vibe Context', description: 'Resolve the smallest approved Vibe context set for a project and task.', inputSchema: { type: 'object', properties: { project: { type: 'object', properties: { repository: { type: ['string', 'null'] }, mode: { type: 'string', enum: ['greenfield', 'brownfield'] } }, required: ['mode'], additionalProperties: false }, task: { type: 'object', properties: { type: { type: 'string', minLength: 1 }, consequenceLevel: { type: 'string', enum: ['low', 'medium', 'high'] } }, required: ['type', 'consequenceLevel'], additionalProperties: false } }, required: ['project', 'task'], additionalProperties: false } },
    { name: 'vibe_detect', title: 'Detect ICMR Topology', description: 'Classify arbitrary work before planning.', inputSchema: { type: 'object', properties: WORK_INPUT_PROPERTIES, required: ['description'], additionalProperties: false } },
    { name: 'vibe_compile_icmr', title: 'Compile ICMR', description: 'Compile arbitrary work into the canonical ICM Runtime Representation.', inputSchema: { type: 'object', properties: WORK_INPUT_PROPERTIES, required: ['description'], additionalProperties: false } },
    { name: 'vibe_validate_icmr', title: 'Validate ICMR', description: 'Validate an ICMR object or compiled YAML against Vibe Step 0 invariants.', inputSchema: { type: 'object', properties: { icmr: { oneOf: [{ type: 'object' }, { type: 'string', minLength: 1 }] } }, required: ['icmr'], additionalProperties: false } },
    { name: 'vibe_registry', title: 'Discover ICM Skill Registry', description: 'List local and external reference metadata, workflow families, source provenance and House pin status. Does not load skill bodies or authorize execution.', inputSchema: { type: 'object', properties: { offset: { type: 'integer', minimum: 0 }, limit: { type: 'integer', minimum: 1, maximum: 50 }, workflowId: { type: 'string' }, houseCommit: HOUSE_PIN }, additionalProperties: false } },
    { name: 'vibe_skill_source', title: 'Resolve One Pinned Skill Source', description: 'Resolve one skill or reference against the caller-approved House pin. Block stale or unknown pins and retain blocked-source status; no external source is fetched.', inputSchema: { type: 'object', properties: { id: { type: 'string', minLength: 1, maxLength: 80 }, houseCommit: HOUSE_PIN }, required: ['id','houseCommit'], additionalProperties: false } },
    { name: 'vibe_route_workflow', title: 'Route a Current ICM Stage', description: 'Select one workflow and return a lazy-loading packet at the caller-approved House pin. No code, spend, review, task claim, or deployment occurs.', inputSchema: { type: 'object', properties: { request: { type: 'string', minLength: 1, maxLength: 4000 }, icmStage: { type: 'string', enum: ['INTENT','SPEC','PLAN','BUILD','PROOF','COUNCIL','JUDGE','SHIP','OPERATE'] }, workflowId: { type: 'string' }, houseCommit: HOUSE_PIN }, required: ['request','icmStage','houseCommit'], additionalProperties: false } },

  ];
}

export async function handleMcpRpc(api, request = {}) {
  const { id, method, params = {} } = request;
  if (request.jsonrpc !== '2.0' || !method) return error(id, -32600, 'Invalid Request');

  if (method === 'server/discover') {
    return complete(id, {
      supportedVersions: [PROTOCOL_VERSION], capabilities: { tools: {} },
      instructions: 'Start with vibe_icm_map or vibe_walk when repository orientation is needed. Before substantial work, read the applicable AGENTS.md and lifecycle references. Follow DEFINE → PLAN → BUILD → VERIFY → REVIEW → SHIP. Start Step 0 with vibe_detect, compile with vibe_compile_icmr, and validate with vibe_validate_icmr before planning or execution. Then use vibe_registry for metadata and pin status, vibe_skill_source for one exact source, and vibe_route_workflow for one ICM stage. vibe_skills remains the legacy callable procedure catalog. Use stop-slop and proof before a done claim. Use ship only after an explicit authorized SHIP decision. No Vibe tool authorizes production release by itself.',
      ttlMs: 300000, cacheScope: 'public',
    });
  }

  if (method === 'tools/list') return complete(id, { tools: toolCatalog(), ttlMs: 300000, cacheScope: 'public' });
  if (method !== 'tools/call') return error(id, -32601, 'Method not found');

  const name = params?.name;
  const args = params?.arguments ?? {};

  if (name === 'vibe_icm_map') return textResult(id, getIcmBackendMap());
  if (name === 'vibe_walk') {
    try { return textResult(id, await runIcmWalk()); }
    catch (walkError) { return error(id, -32050, 'ICM walk test failed', { message: walkError?.message ?? 'Unknown walk failure' }); }
  }
  if (name === 'vibe_method') {
    const result = api.truth(METHOD_ID);
    return result.status === 200 ? textResult(id, result.body) : error(id, -32004, 'Vibe method not found');
  }
  if (name === 'vibe_skills') return textResult(id, { skills: listSkills() });
  if (name === 'vibe_skill') {
    if (typeof args.id !== 'string' || !args.id) return error(id, -32602, 'vibe_skill requires a non-empty id');
    const found = getSkill(args.id);
    return found ? textResult(id, found) : error(id, -32004, 'Vibe skill not found', { id: args.id });
  }
  if (name === 'vibe_run_skill') {
    if (typeof args.id !== 'string' || !args.id) return error(id, -32602, 'vibe_run_skill requires a non-empty id');
    if (args.input !== undefined && (args.input === null || Array.isArray(args.input) || typeof args.input !== 'object')) return error(id, -32602, 'vibe_run_skill input must be an object');
    const result = runSkill(args.id, args.input ?? {});
    return result ? textResult(id, result) : error(id, -32004, 'Vibe skill not found', { id: args.id });
  }
  if (name === 'vibe_truth') {
    if (typeof args.id !== 'string' || !args.id) return error(id, -32602, 'vibe_truth requires a non-empty id');
    const result = api.truth(args.id);
    return result.status === 200 ? textResult(id, result.body) : error(id, -32004, 'Truth artifact not found', { id: args.id });
  }
  if (name === 'vibe_workflow') {
    if (typeof args.id !== 'string' || !args.id) return error(id, -32602, 'vibe_workflow requires a non-empty id');
    const result = api.workflow(args.id);
    return result.status === 200 ? textResult(id, result.body) : error(id, -32004, 'Workflow not found', { id: args.id });
  }
  if (name === 'vibe_context') {
    const result = api.resolve(args);
    return result.status === 200 ? textResult(id, result.body) : error(id, -32602, 'Context request rejected', result.body);
  }
  if (name === 'vibe_detect') {
    const result = api.detect(args);
    return result.status === 200 ? textResult(id, result.body) : error(id, -32602, 'Detection request rejected', result.body);
  }
  if (name === 'vibe_compile_icmr') {
    const result = api.compileIcmr(args);
    return result.status === 200 ? textResult(id, result.body) : error(id, -32602, 'ICMR compilation rejected', result.body);
  }
  if (name === 'vibe_validate_icmr') {
    const result = api.validateIcmr(args);
    return result.status === 200 ? textResult(id, result.body) : error(id, -32602, 'ICMR validation failed', result.body);
  }
  const registryResult = handleRegistryTool(api, name, args);
  if (registryResult) return registryResult.ok ? textResult(id, registryResult.value) : error(id, registryResult.code, registryResult.message, registryResult.data);
  return error(id, -32602, 'Unknown tool', { name });
}

export function validateMcpHeaders(headers = {}, request = {}) {
  const protocol = headers['mcp-protocol-version'];
  if (protocol && protocol !== PROTOCOL_VERSION) return { valid: false, status: 400, body: error(request.id, -32600, `Unsupported MCP protocol version: ${protocol}`) };
  const headerMethod = headers['mcp-method'];
  if (headerMethod && headerMethod !== request.method) return { valid: false, status: 400, body: error(request.id, -32600, 'Mcp-Method header does not match JSON-RPC method') };
  const headerName = headers['mcp-name'];
  const bodyName = request.method === 'tools/call' ? request.params?.name : undefined;
  if (headerName && bodyName && headerName !== bodyName) return { valid: false, status: 400, body: error(request.id, -32600, 'Mcp-Name header does not match tool name') };
  return { valid: true };
}

export { PROTOCOL_VERSION, SERVER_INFO };
