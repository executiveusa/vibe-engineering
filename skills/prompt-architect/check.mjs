import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const HOUSE_FLOOR = readFileSync(new URL('./references/house-floor.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n').trim();
export const BRIEF_FIELDS = Object.freeze(['mode', 'outcome', 'audience', 'target', 'constraints', 'nonGoals', 'proof', 'commercialValue', 'authority', 'rollback', 'budget']);
const NA = new Set(['commercialValue', 'rollback']);
const PHASES = ['intake', 'research', 'final'];
const REVIEW_FIELDS = ['outcome', 'truth', 'authority', 'capability', 'simplicity'];
const nonempty = (v) => typeof v === 'string' && v.trim().length > 0;
const known = (v) => nonempty(v) && !/^(unknown|unverified|tbd|n\/?a|latest|auto|placeholder)$/i.test(v.trim());
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const date = (v) => nonempty(v) && /^\d{4}-\d{2}-\d{2}T/.test(v) && Number.isFinite(Date.parse(v));
const https = (v) => {
  if (!nonempty(v)) return false;
  try {
    const url = new URL(v);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch { return false; }
};

export function checkPacket(packet, phase = 'final') {
  const reasons = [];
  const need = (ok, reason) => { if (!ok) reasons.push(reason); };
  const result = () => ({ phase, status: reasons.length ? 'HOLD' : 'PASS', reasons, proof: 'STRUCTURE ONLY — no verification of factual truth, live tools, authority, model behavior, or release approval' });
  if (!PHASES.includes(phase)) { reasons.push('Unknown phase'); return result(); }
  if (!object(packet)) { reasons.push('Packet must be an object'); return result(); }
  need(known(packet.runId), 'runId is required');
  for (const key of BRIEF_FIELDS) {
    const field = packet.brief?.[key];
    need(object(field) && ((field.state === 'confirmed' && known(field.value)) || (NA.has(key) && field.state === 'not_applicable' && known(field.value))) && known(field.source), 'Unresolved brief: ' + key);
  }
  if (phase === 'intake') return result();
  const house = packet.house ?? {};
  need(known(house.version) && typeof house.revision === 'string' && /^[0-9a-f]{40}$/i.test(house.revision) && known(house.evidence), 'Approved House pin and evidence required');
  const model = packet.model ?? {};
  for (const key of ['provider', 'id', 'harness', 'identityEvidence', 'harnessEvidence']) need(known(model[key]), 'Unresolved model/host: ' + key);
  const research = packet.research ?? {};
  need(known(packet.runId) && research.runId === packet.runId && date(research.checkedAt), 'Current-run research receipt required');
  const c7 = research.context7 ?? {};
  need((c7.status === 'queried' && typeof c7.libraryId === 'string' && c7.libraryId.startsWith('/') && known(c7.query) && known(c7.evidence)) || (c7.status === 'unavailable' && known(c7.reason)), 'Context7 research or explicit unavailable reason required');
  const sources = Array.isArray(research.sources) ? research.sources : [];
  const validSource = (s) => object(s) && s.primary === true && https(s.url) && date(s.retrievedAt) && known(s.claim) && known(s.target);
  need(sources.length > 0 && sources.every(validSource), 'Every source must carry primary-source metadata and retrieval evidence');
  need(sources.some((s) => validSource(s) && s.scope === 'model' && s.target === model.id), 'Primary source must match exact target model/alias');
  need(sources.some((s) => validSource(s) && s.scope === 'harness' && s.target === model.harness), 'Primary source must match actual receiving host');
  need(known(packet.capabilityPlanEvidence), 'Capability plan evidence required');
  need(Array.isArray(packet.capabilities), 'Capability inventory required (empty only with an explicit tool-free plan)');
  for (const [i, cap] of (Array.isArray(packet.capabilities) ? packet.capabilities : []).entries()) {
    const label = 'Capability ' + (cap?.name ?? i);
    need(object(cap) && known(cap.name) && typeof cap.required === 'boolean' && ['supported', 'unsupported', 'unknown'].includes(cap.documented) && ['confirmed', 'absent', 'unknown'].includes(cap.availability) && ['authorized', 'prohibited', 'unknown'].includes(cap.authority) && known(cap.source) && known(cap.probeEvidence), label + ': incomplete capability evidence');
    if (cap?.required === true) need(cap.documented === 'supported' && cap.availability === 'confirmed' && cap.authority === 'authorized', label + ': required capability not confirmed and authorized');
  }
  if (phase === 'research') return result();
  const prompt = typeof packet.prompt === 'string' ? packet.prompt.replace(/\r\n/g, '\n') : '';
  need(prompt.includes(HOUSE_FLOOR), 'Exact invariant House floor missing or altered');
  need(known(house.revision) && prompt.includes(house.revision) && known(house.version) && prompt.includes(house.version), 'Prompt must name approved House pin');
  need(known(model.id) && prompt.includes(model.id) && known(model.harness) && prompt.includes(model.harness), 'Prompt must name researched model and receiving host');
  for (const key of REVIEW_FIELDS) {
    const review = packet.review?.[key];
    need(review?.status === 'pass' && known(review.evidence), 'Missing or failed self-check: ' + key);
  }
  return result();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let result;
  try {
    const [, , phase, file] = process.argv;
    result = checkPacket(JSON.parse(readFileSync(file, 'utf8')), phase);
  } catch (error) {
    result = { status: 'HOLD', reasons: ['Unable to read prompt packet: ' + error.message], proof: 'STRUCTURE ONLY' };
  }
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.status === 'PASS' ? 0 : 1;
}
