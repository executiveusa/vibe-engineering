import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';

// Read-only availability probe. Never install, change config, or run a model.
export function tokenEfficiencyStatus({
  cwd = process.cwd(),
  env = process.env,
  platform = process.platform,
  home = os.homedir(),
  exists = existsSync,
  spawn = spawnSync,
} = {}) {
  if (env.VIBE_TOKEN_EFFICIENCY === 'off') return { state: 'disabled' };
  const find = (name) =>
    (env.PATH ?? env.Path ?? '')
      .split(path.delimiter)
      .filter((dir) => path.isAbsolute(dir) && path.resolve(dir) !== path.resolve(cwd))
      .map((dir) => path.join(dir, name))
      .find((file) => exists(file));
  let executable;
  let args = ['status'];
  if (platform === 'win32') {
    const core = env.TE_CORE_PATH || path.join(home, '.tokeneconomizer', 'src');
    const bootstrap = path.join(core, 'plugin', 'scripts', 'te_bootstrap.py');
    if (!path.isAbsolute(core) || !exists(bootstrap)) return { state: 'degraded' };
    executable = find('python.exe');
    if (!executable) return { state: 'degraded' };
    args = [bootstrap, 'cli', 'status'];
  } else {
    executable = find('te');
    if (!executable) return { state: 'degraded' };
  }
  try {
    const result = spawn(executable, args, {
      cwd,
      env,
      shell: false,
      timeout: 5000,
      stdio: 'ignore',
      windowsHide: true,
    });
    return { state: result.status === 0 && !result.error ? 'available' : 'degraded' };
  } catch {
    return { state: 'degraded' };
  }
}

export function announceTokenEfficiency() {
  const { state } = tokenEfficiencyStatus();
  console.error(
    `Vibe token efficiency: ${state} (CLI probe only; host hooks and savings require evidence).`,
  );
}
