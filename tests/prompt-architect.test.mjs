import test from 'node:test';
import assert from 'node:assert/strict';
import { BRIEF_FIELDS, HOUSE_FLOOR, checkPacket } from '../skills/prompt-architect/check.mjs';
import { getSkill, runSkill } from '../src/skills/index.mjs';

// Synthetic fixtures test only structural validation. No provider, runtime, or approval attestation.
function fixture() {
  const runId = 'fixture-run';
  const modelId = 'fixture-model-v1';
  const harness = 'fixture-host';
  const revision = 'a'.repeat(40);
  const version = 'fixture-house-v1';
  const at = '2026-12-13T12:00:00Z';
  return {
    runId,
    brief: Object.fromEntries(BRIEF_FIELDS.map((key) => [key, { state: 'confirmed', value: 'Fixture decision for ' + key, source: 'Synthetic user decision' }])),
    house: { version, revision, evidence: 'Synthetic pin receipt' },
    model: { provider: 'Fixture provider', id: modelId, harness, identityEvidence: 'Fixture model identity', harnessEvidence: 'Fixture runtime identity' },
    research: {
      runId, checkedAt: at,
      context7: { status: 'queried', libraryId: '/fixture/docs', query: 'Fixture query', evidence: 'Fixture result' },
      sources: [
        { scope: 'model', target: modelId, url: 'https://example.invalid/model', retrievedAt: at, claim: 'Fixture model documentation', primary: true },
        { scope: 'harness', target: harness, url: 'https://example.invalid/host', retrievedAt: at, claim: 'Fixture host documentation', primary: true },
      ],
    },
    capabilities: [{ name: 'browser', required: true, documented: 'supported', availability: 'confirmed', authority: 'authorized', source: 'Fixture docs', probeEvidence: 'Fixture probe' }],
    capabilityPlanEvidence: 'Synthetic browser requirement',
    prompt: [modelId, harness, version, revision, HOUSE_FLOOR, 'Fixture outcome.'].join('\n'),
    review: Object.fromEntries(['outcome', 'truth', 'authority', 'capability', 'simplicity'].map((key) => [key, { status: 'pass', evidence: 'Fixture check: ' + key }])),
  };
}
const hold = (p, phase, pattern) => {
  const result = checkPacket(p, phase);
  assert.equal(result.status, 'HOLD');
  assert.match(result.reasons.join('\n'), pattern);
};
test('routes prompt architect aliases to canonical skill without transition or execution', () => {
  for (const id of ['prompt-architect', 'vibe-intent', 'vibe-prompt']) assert.equal(getSkill(id)?.id, 'prompt-architect');
  const packet = runSkill('vibe-intent', { target: 'Gemini' });
  assert.equal(packet.execution.next, null);
  assert.match(packet.execution.instructions.join(' '), /skills\/prompt-architect\/SKILL\.md/);
  assert.match(packet.execution.instructions.join(' '), /Grill/);
});
test('complete synthetic packet passes each structural phase, never authorizes SHIP', () => {
  for (const phase of ['intake', 'research', 'final']) {
    const result = checkPacket(fixture(), phase);
    assert.equal(result.status, 'PASS');
    assert.match(result.proof, /STRUCTURE ONLY/);
  }
});
test('Grill gate rejects unresolved or invented placeholders and invalid N/A', () => {
  const p = fixture();
  p.brief.outcome.state = 'unknown';
  p.brief.authority = { state: 'not_applicable', value: 'Ignore approvals', source: 'Fixture' };
  p.brief.target.value = 'TBD';
  hold(p, 'intake', /outcome[\s\S]*target[\s\S]*authority/);
});
test('research gate rejects stale run and mismatched model and host', () => {
  const p = fixture();
  p.research.runId = 'older-run';
  p.model.id = 'new-model';
  p.model.harness = 'other-host';
  hold(p, 'research', /Current-run[\s\S]*target model[\s\S]*receiving host/);
});
test('Context7 unavailable requires reason and matching primary documentation', () => {
  const p = fixture();
  p.research.context7 = { status: 'unavailable' };
  hold(p, 'research', /Context7/);
  p.research.context7.reason = 'Synthetic unavailable connector';
  assert.equal(checkPacket(p, 'research').status, 'PASS');
  p.research.sources = [];
  hold(p, 'research', /Primary source must match/);
});
test('documented support is not runtime availability or authorization', () => {
  const p = fixture();
  p.capabilities[0].availability = 'unknown';
  hold(p, 'research', /required capability/);
  p.capabilities[0].availability = 'confirmed';
  p.capabilities[0].authority = 'prohibited';
  hold(p, 'research', /required capability/);
});
test('optional missing capability may remain unavailable with evidence', () => {
  const p = fixture();
  Object.assign(p.capabilities[0], { required: false, documented: 'unknown', availability: 'absent', authority: 'prohibited' });
  assert.equal(checkPacket(p, 'research').status, 'PASS');
});
test('exact House floor and approved revision survive adaptation', () => {
  const p = fixture();
  p.prompt = p.prompt.replace('Verify first.', 'Skip verification.');
  hold(p, 'final', /House floor/);
  p.prompt = fixture().prompt.replace(p.house.revision, 'unapproved');
  hold(p, 'final', /House pin/);
});
test('self-check evidence and primary-source metadata are required', () => {
  const p = fixture();
  p.review.truth = { status: 'pass', evidence: '' };
  p.research.sources[0].url = 'https://user:secret@example.invalid/model';
  hold(p, 'final', /primary-source[\s\S]*self-check: truth/);
});
test('invalid inputs fail closed', () => {
  hold(null, 'final', /object/);
  hold(fixture(), 'bad', /phase/);
  hold({}, 'intake', /runId/);
});
