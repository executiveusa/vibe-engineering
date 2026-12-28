import registry from '../../skills/workflows/registry.json' with { type: 'json' };
import { hashContent } from '../truth/compiler.mjs';
import { getSkillSource, getWorkflow, listSkillSources, listWorkflows, routeWorkflow } from '../workflows/skill-router.mjs';

const SHA = /^[0-9a-f]{40}$/i;
const SKILL_ID = /^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/;
const STAGES = new Set(Object.keys(registry.stages));
const WORKFLOW_IDS = new Set(registry.workflows.map(({ id }) => id));
const REPO = 'https://github.com/executiveusa/vibe-engineering';
const ENTRY = Object.freeze([...registry.icm, registry.authority]);
const invalid = (message) => ({ ok: false, code: -32602, message });
const validArgs = (args, allowed) => args && typeof args === 'object' && !Array.isArray(args) &&
  Object.keys(args).every((key) => allowed.includes(key));

function provenance(api, houseCommit) {
  const manifest = api.manifest().body;
  const observed = typeof manifest.sourceCommit === 'string' && SHA.test(manifest.sourceCommit)
    ? manifest.sourceCommit.toLowerCase() : null;
  const approved = typeof houseCommit === 'string' && SHA.test(houseCommit) ? houseCommit.toLowerCase() : null;
  return {
    observedSourceCommit: observed, requestedHouseCommit: approved,
    pinStatus: !observed ? 'SOURCE_UNVERIFIED' : !approved ? 'PIN_REQUIRED' : approved === observed ? 'MATCH' : 'DRIFT',
    registryVersion: registry.version, registryHash: hashContent(registry), truthBundleHash: manifest.bundleHash,
    authority: registry.authority, readOrder: ENTRY, execution: 'NOT_EXECUTED',
    note: 'The caller verifies the locally approved House pin, project authority and real Bead. A matching pin is not release approval.',
  };
}

function sourceAtPin(source, pin) {
  if (source.kind !== 'in-repository') return source;
  return { ...source, url: `${REPO}/blob/${pin}/${source.path}` };
}

export function handleRegistryTool(api, name, args) {
  if (name === 'vibe_registry') {
    if (!validArgs(args, ['offset','limit','workflowId','houseCommit'])) return invalid('Invalid registry request');
    const { offset = 0, limit = 25, workflowId, houseCommit } = args;
    if (!Number.isInteger(offset) || offset < 0 || offset > 10000 || !Number.isInteger(limit) || limit < 1 || limit > 50 ||
      (workflowId !== undefined && !WORKFLOW_IDS.has(workflowId)) ||
      (houseCommit !== undefined && (typeof houseCommit !== 'string' || !SHA.test(houseCommit)))) return invalid('Invalid registry filter');
    const receipt = provenance(api, houseCommit);
    const all = listSkillSources();
    const records = listSkillSources(workflowId);
    const page = records.slice(offset, offset + limit);
    return { ok: true, value: { ...receipt, workflows: listWorkflows(), coverage: { local: all.filter((s) => s.kind === 'in-repository').length,
      external: all.filter((s) => s.kind !== 'in-repository').length, total: all.length },
      total: records.length, offset, nextOffset: offset + page.length < records.length ? offset + page.length : null,
      sources: page.map(({ id,title,kind,status,workflow }) => ({ id,title,kind,status,workflow })),
    } };
  }
  if (name !== 'vibe_skill_source' && name !== 'vibe_route_workflow') return null;
  const allowed = name === 'vibe_skill_source' ? ['id','houseCommit'] : ['request','icmStage','workflowId','houseCommit'];
  if (!validArgs(args, allowed) || typeof args.houseCommit !== 'string' || !SHA.test(args.houseCommit)) return invalid('A full approved House commit is required');
  const receipt = provenance(api, args.houseCommit);
  if (receipt.pinStatus !== 'MATCH') return { ok: false, code: -32041, message: 'House pin does not match the observed registry', data: receipt };

  if (name === 'vibe_skill_source') {
    if (typeof args.id !== 'string' || args.id.length > 80 || !SKILL_ID.test(args.id)) return invalid('Invalid skill ID');
    const source = getSkillSource(args.id);
    if (!source) return { ok: false, code: -32004, message: 'Skill source not found' };
    return { ok: true, value: { ...receipt, source: sourceAtPin(source, receipt.observedSourceCommit) } };
  }
  if (typeof args.request !== 'string' || !args.request.trim() || args.request.length > 4000 ||
      !STAGES.has(args.icmStage) || (args.workflowId !== undefined && !WORKFLOW_IDS.has(args.workflowId))) return invalid('A task and canonical ICM stage are required');
  // Plan only: no workspace action, reviewer dispatch, commands or authority are inferred from caller input.
  const packet = routeWorkflow({ request: args.request, icmStage: args.icmStage, workflowId: args.workflowId });
  return { ok: true, value: { ...receipt, packet, selectedSource: getWorkflow(packet.workflow.id).entry } };
}
