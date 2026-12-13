import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { tokenEfficiencyStatus } from '../scripts/token-efficiency.mjs';
import { getSkill } from '../src/skills/index.mjs';

const cwd = path.resolve('target');
const bin = path.resolve('trusted-bin');
const env = { PATH: bin };

test('activation uses existing launcher with bounded, shell-free status check', () => {
  const result = tokenEfficiencyStatus({
    cwd,
    env,
    platform: 'linux',
    exists: (file) => file === path.join(bin, 'te'),
    spawn: (exe, args, options) => {
      assert.equal(exe, path.join(bin, 'te'));
      assert.deepEqual(args, ['status']);
      assert.equal(options.cwd, cwd);
      assert.equal(options.shell, false);
      assert.equal(options.timeout, 5000);
      return { status: 0 };
    },
  });
  assert.equal(result.state, 'available');
});

test('missing tool, failing probe, and opt-out never block Vibe', () => {
  const never = () => assert.fail('must not spawn');
  assert.equal(tokenEfficiencyStatus({ cwd, env, platform: 'linux', exists: () => false, spawn: never }).state, 'degraded');
  assert.equal(tokenEfficiencyStatus({ cwd, env: { ...env, VIBE_TOKEN_EFFICIENCY: 'off' }, exists: () => true, spawn: never }).state, 'disabled');
  assert.equal(tokenEfficiencyStatus({ cwd, env, platform: 'linux', exists: () => true, spawn: () => ({ status: null, error: new Error('timeout') }) }).state, 'degraded');
  assert.equal(tokenEfficiencyStatus({ cwd, env: { PATH: cwd }, platform: 'linux', exists: () => true, spawn: never }).state, 'degraded');
});

test('Windows uses an existing user-level Python bootstrap without shell interpolation', () => {
  const home = path.resolve('user-home');
  const result = tokenEfficiencyStatus({
    cwd, env, home, platform: 'win32', exists: () => true,
    spawn: (exe, args, options) => {
      assert.equal(exe, path.join(bin, 'python.exe'));
      assert.deepEqual(args, [path.join(home, '.tokeneconomizer', 'src', 'plugin', 'scripts', 'te_bootstrap.py'), 'cli', 'status']);
      assert.equal(options.shell, false);
      return { status: 0 };
    },
  });
  assert.equal(result.state, 'available');
});

test('token efficiency is discoverable through canonical skill registry', () => {
  assert.equal(getSkill('token-efficiency').invocation, 'both');
});
