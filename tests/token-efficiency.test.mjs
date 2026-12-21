import assert from 'node:assert/strict';
import test from 'node:test';
import { tokenEfficiencyStatus } from '../scripts/token-efficiency.mjs';
import { getSkill } from '../src/skills/index.mjs';

test('activation does not read project settings or run a host launcher', () => {
  const env = { get VIBE_TOKEN_EFFICIENCY() { return undefined; },
    get PATH() { assert.fail('activation must not inspect PATH'); },
    get TE_CORE_PATH() { assert.fail('activation must not inspect a bootstrap path'); } };
  const never = () => assert.fail('activation must not spawn');
  assert.deepEqual(tokenEfficiencyStatus({ env, spawn: never }), { state: 'manual-host-check' });
});

test('opt-out reports disabled without starting a tool', () => {
  assert.deepEqual(tokenEfficiencyStatus({ env: { VIBE_TOKEN_EFFICIENCY: 'off' } }), { state: 'disabled' });
});

test('token efficiency is discoverable through the canonical skill catalog', () => {
  assert.equal(getSkill('token-efficiency').invocation, 'both');
});
