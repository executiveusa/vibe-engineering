import test from 'node:test';
import assert from 'node:assert/strict';
import { getSkill, listSkills, runSkill } from '../src/skills/index.mjs';

test('skill catalog exposes the Vibe workflow set', () => {
  const skills = listSkills();
  assert.ok(skills.length >= 32);
  for (const required of ['setup-vibe', 'project-review', 'grill', 'spec', 'build', 'review', 'stop-slop', 'deep-work', 'proof', 'ship']) {
    assert.ok(skills.some((skill) => skill.id === required), required);
  }
});

test('aliases resolve to canonical skills', () => {
  assert.equal(getSkill('setup')?.id, 'setup-vibe');
  assert.equal(getSkill('ocr')?.id, 'review');
  assert.equal(getSkill('open-code-review')?.id, 'review');
  assert.equal(getSkill('system-review')?.id, 'project-review');
  assert.equal(getSkill('tdd')?.id, 'test-first');
  assert.equal(getSkill('test')?.id, 'test-first');
  assert.equal(getSkill('architecture')?.id, 'architecture-check');
  assert.equal(getSkill('unlazy')?.id, 'deep-work');
});

test('runSkill returns a deterministic execution packet without inventing workflow transitions', () => {
  const result = runSkill('stop-slop', { artifact: 'homepage copy' });
  assert.equal(result.skill.id, 'stop-slop');
  assert.equal(result.input.artifact, 'homepage copy');
  assert.ok(result.execution.instructions.length >= 4);
  assert.equal(result.execution.next, null);
});

test('project review remains independent from release authority', () => {
  const result = runSkill('project-review', { revision: 'candidate-sha' });
  assert.equal(result.skill.id, 'project-review');
  assert.match(result.skill.attribution, /Alibaba OpenCodeReview/);
  assert.match(result.execution.instructions.join(' '), /never self-authorizes SHIP/i);
  assert.equal(result.execution.next, null);
});

test('proof and ship are terminal until an approved workflow or authority chooses the next action', () => {
  assert.equal(runSkill('proof').execution.next, null);
  assert.equal(runSkill('ship').execution.next, null);
});

test('MASTER MODE routes CLI and MCP invocations to the canonical House adapter', () => {
  for (const command of ['master-mode', 'control-tower', 'master mode', 'activate-master-mode']) {
    assert.equal(getSkill(command)?.id, 'master-mode', command);
  }
  const result = runSkill('master-mode', { mission: 'read-only-agent-status' });
  assert.equal(result.input.mission, 'read-only-agent-status');
  assert.match(result.execution.instructions.join(' '), /skills\/master-mode\/SKILL\.md/);
  assert.match(result.execution.instructions.join(' '), /independent exact-revision review/);
  assert.equal(result.execution.next, null);
});

test('Vibe SEO routes CLI and MCP invocations to the portable offline skill', () => {
  for (const command of ['vibe-seo', 'seo', 'seo-audit', 'pauli-claude-seo']) {
    assert.equal(getSkill(command)?.id, 'vibe-seo', command);
  }
  const result = runSkill('seo', { target: 'https://example.com' });
  assert.equal(result.input.target, 'https://example.com');
  assert.match(result.execution.instructions.join(' '), /skills\/vibe-seo\/SKILL\.md/);
  assert.match(result.execution.instructions.join(' '), /skills\/vibe-seo\/assets\/vibe-seo\.html/);
  assert.equal(result.execution.next, null);
});

test('local-audit and comment-to-DM legacy CLI aliases route to the canonical director', () => {
  for (const alias of ['local-audit', 'comment-to-dm']) {
    assert.equal(getSkill(alias).id, 'contagious-campaign-director');
    const packet = runSkill(alias, { business: 'Example' });
    assert.equal(packet.execution.instructions.filter((step) => /references\/team-local-growth\.md/.test(step)).length, 1);
    assert.equal(packet.execution.next, null);
  }
  assert.equal(getSkill('seo').id, 'vibe-seo');
});
