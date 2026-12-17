import { existsSync, realpathSync } from 'node:fs';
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
  realpath = realpathSync,
  spawn = spawnSync,
} = {}) {
  if (env.VIBE_TOKEN_EFFICIENCY === 'off') return { state: 'disabled' };
  // Never spawn a workspace-controlled launcher during automatic activation.
  // Check both lexical containment and the canonical target (including symlinks).
  let root;
  try { root = realpath(cwd); } catch { return { state: 'degraded' }; }
  const inside = (base, target) => {
    const relative = path.relative(base, target);
    return relative === '' || (!path.isAbsolute(relative) && relative !== '..' && !relative.startsWith('..' + path.sep));
  };
  const external = (file) => {
    if (!path.isAbsolute(file) || inside(path.resolve(cwd), path.resolve(file)) || inside(root, path.resolve(file))) return null;
    try {
      const resolved = realpath(file);
      return inside(root, resolved) || inside(path.resolve(cwd), resolved) ? null : resolved;
    } catch { return null; }
  };
  const safeDirs = (env.PATH ?? env.Path ?? '').split(path.delimiter)
    .map(external).filter(Boolean);
  const find = (name) => {
    for (const dir of safeDirs) {
      const file = path.join(dir, name);
      if (exists(file)) {
        const resolved = external(file);
        if (resolved) return resolved;
      }
    }
    return null;
  };
  let executable;
  let args = ['status'];
  if (platform === 'win32') {
    const core = env.TE_CORE_PATH || path.join(home, '.tokeneconomizer', 'src');
    const bootstrap = path.join(core, 'plugin', 'scripts', 'te_bootstrap.py');
    const safeBootstrap = path.isAbsolute(core) && exists(bootstrap) && external(bootstrap);
    if (!safeBootstrap) return { state: 'degraded' };
    executable = find('python.exe');
    if (!executable) return { state: 'degraded' };
    args = [safeBootstrap, 'cli', 'status'];
  } else {
    executable = find('te');
    if (!executable) return { state: 'degraded' };
  }
  try {
    const result = spawn(executable, args, {
      cwd,
      env: { ...env, PATH: safeDirs.join(path.delimiter), ...(env.Path !== undefined ? { Path: safeDirs.join(path.delimiter) } : {}) },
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
