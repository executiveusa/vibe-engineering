import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { tokenEfficiencyStatus } from '../scripts/token-efficiency.mjs';
import { getSkill } from '../src/skills/index.mjs';

const cwd = path.resolve('target');
const bin = path.resolve('trusted-bin');
const env = { PATH: bin };
const realpath = (file) => file;

test('activation uses existing launcher with bounded, shell-free status check', () => {
  const result = tokenEfficiencyStatus({
    cwd,
    realpath,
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
  assert.equal(tokenEfficiencyStatus({ cwd, realpath, env, platform: 'linux', exists: () => false, spawn: never }).state, 'degraded');
  assert.equal(tokenEfficiencyStatus({ cwd, realpath, env: { ...env, VIBE_TOKEN_EFFICIENCY: 'off' }, exists: () => true, spawn: never }).state, 'disabled');
  assert.equal(tokenEfficiencyStatus({ cwd, realpath, env, platform: 'linux', exists: () => true, spawn: () => ({ status: null, error: new Error('timeout') }) }).state, 'degraded');
  assert.equal(tokenEfficiencyStatus({ cwd, realpath, env: { PATH: cwd }, platform: 'linux', exists: () => true, spawn: never }).state, 'degraded');
});

test('Windows uses an existing user-level Python bootstrap without shell interpolation', () => {
  const home = path.resolve('user-home');
  const result = tokenEfficiencyStatus({
    cwd, realpath, env, home, platform: 'win32', exists: () => true,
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


test('workspace PATH directories and symlink targets never get probed', () => {
  const never = () => assert.fail('workspace-controlled launcher must not spawn');
  const nested = path.join(cwd, 'node_modules', '.bin');
  const opts = { cwd, platform: 'linux', exists: () => true, spawn: never };
  assert.equal(tokenEfficiencyStatus({ ...opts, env: { PATH: nested }, realpath }).state, 'degraded');
  assert.equal(tokenEfficiencyStatus({ ...opts, env, realpath: (file) => file === bin ? nested : file }).state, 'degraded');
  assert.equal(tokenEfficiencyStatus({ ...opts, env, realpath: (file) => file === path.join(bin, 'te') ? path.join(nested, 'te') : file }).state, 'degraded');
  assert.equal(tokenEfficiencyStatus({ ...opts, env: { PATH: bin, TE_CORE_PATH: nested }, platform: 'win32', realpath }).state, 'degraded');
});

test('trusted fallback skips nested PATH entries and strips them from child PATH', () => {
  const nested = path.join(cwd, 'node_modules', '.bin');
  const result = tokenEfficiencyStatus({ cwd, platform: 'linux', env: { PATH: [nested, bin].join(path.delimiter) }, realpath, exists: () => true,
    spawn: (exe, args, options) => {
      assert.equal(exe, path.join(bin, 'te'));
      assert.equal(options.env.PATH, bin);
      return { status: 0 };
    },
  });
  assert.equal(result.state, 'available');
});
