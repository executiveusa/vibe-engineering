import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function assess(root, { exists = existsSync, run = spawnSync } = {}) {
  const checks = {};
  for (const name of ['AGENTS.md', 'ICMR.yaml', 'CONTEXT.md']) checks[name] = exists(join(root,name));
  const locations = [join(root,'skills'),join(root,'.vibe','skills')];
  checks.activation = locations.some(p => ['SKILL.md','references/activation-spine.md','scripts/preflight.mjs'].every(f => exists(join(p,'vibe-engineering',f))));
  checks.showMe = locations.some(p => ['show-me/SKILL.md','PROVENANCE.md','LICENSE'].every(f => exists(join(p,'workflows','humanlayer',f))));
  checks.catalog = locations.some(p => ['INDEX.md','workflows/INDEX.md','workflows/registry.json'].every(f => exists(join(p,f))));
  const command = (cmd,args) => run(cmd,args,{ cwd:root,encoding:'utf8',timeout:15000,windowsHide:true });
  const upstream = command('git',['ls-remote','https://github.com/RinDig/icm-architect.git','HEAD']);
  const observed = upstream.status === 0 && /^([a-f0-9]{40,64})\s+HEAD\s*$/i.exec(upstream.stdout || '');
  const version = command('bd',['--version']);
  checks.beadsRuntime = version.status === 0 && Boolean(version.stdout?.trim());
  let ready = [];
  checks.beadsLedger = false;
  if (checks.beadsRuntime) {
    const result = command('bd',['ready','--json']);
    try {
      const data = JSON.parse(result.stdout);
      if (result.status === 0 && Array.isArray(data) && data.every(x => typeof x.id === 'string' && x.id.length > 0)) {
        ready = data.map(x => x.id);
        checks.beadsLedger = true;
      }
    } catch {}
  }
  checks.readyBead = ready.length > 0;
  const status = Object.values(checks).every(Boolean) ? 'PREFLIGHT_PASS' : 'HOLD';
  return { status, checks, ready, icmObservedRevision: observed ? observed[1] : null, upstreamStatus: observed ? 'OBSERVED_NOT_ADOPTED' : 'OFFLINE_OR_UNVERIFIED', beadsVersion: checks.beadsRuntime ? version.stdout.trim() : null, note:'Read-only preflight. Not an authorization, claim, ICM validation, or release verdict. Confirm the approved pin and claim a real bead before governed writes.' };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = assess(resolve(process.argv[2] || '.'));
  console.log(JSON.stringify(result,null,2));
  process.exitCode = result.status === 'PREFLIGHT_PASS' ? 0 : 1;
}
