#!/usr/bin/env node
// Studio guardrails for the Vibe Engineering plugin (PreToolUse).
// Rules live in studio-rules.default.json; a project overrides keys in .vibe/studio-rules.json.
//  1. Paid render gate: a paid generation runs only after an owner-approved G3 with a budget.
//  2. Never-show: a visual prompt never names Pauli (owner rule, 2026-12-09).
//  3. Ink Noir: in a studio project, a visual prompt carries the style anchor and no photoreal terms.
//  4. Approvals file: only a human can write it, so every write asks.
// No decision = the normal permission flow continues. Set VIBE_STUDIO_GUARD=off in the shell to disable.

import { readFileSync, existsSync, appendFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

export function loadRules(projectDir) {
  const base = JSON.parse(readFileSync(join(HERE, 'studio-rules.default.json'), 'utf8'));
  const override = join(projectDir, '.vibe', 'studio-rules.json');
  if (existsSync(override)) {
    try {
      Object.assign(base, JSON.parse(readFileSync(override, 'utf8')));
    } catch {
      // A broken override never weakens the defaults.
    }
  }
  return base;
}

export function isStudioProject(projectDir, env = process.env) {
  if (env.VIBE_STUDIO === 'on') return true;
  if (env.VIBE_STUDIO === 'off') return false;
  return (
    existsSync(join(projectDir, 'studio', 'PIPELINE.md')) ||
    existsSync(join(projectDir, '.vibe', 'studio-rules.json'))
  );
}

function collectText(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectText(v, out));
  else if (value && typeof value === 'object')
    Object.values(value).forEach((v) => collectText(v, out));
  return out;
}

const matchesAny = (patterns, name) => patterns.some((p) => new RegExp(p).test(name));

export function findNeverShown(text, rules) {
  let t = text.toLowerCase();
  for (const phrase of rules.never_show_allowed_phrases || [])
    t = t.split(phrase.toLowerCase()).join(' ');
  return (rules.never_show || []).find((name) => new RegExp(`\\b${name}\\b`, 'i').test(t)) || null;
}

export function styleProblem(text, rules) {
  const t = text.toLowerCase();
  const banned = (rules.style_banned_terms || []).find((term) => t.includes(term.toLowerCase()));
  if (banned) return `uses "${banned}", which breaks the ${rules.style_name} look`;
  const anchored = (rules.style_anchors || []).some((a) => t.includes(a.toLowerCase()));
  if (!anchored) return `has no "${rules.style_anchors[0]}" style anchor`;
  return null;
}

export function readApproval(projectDir, rules, now = new Date()) {
  const file = resolve(projectDir, rules.approvals_file);
  if (!existsSync(file)) return { ok: false, why: `no approvals file at ${rules.approvals_file}` };
  let data;
  try {
    data = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return { ok: false, why: `${rules.approvals_file} is not valid JSON` };
  }
  const valid = (data.approvals || []).filter(
    (a) =>
      a.gate === 'G3' &&
      typeof a.approved_by === 'string' &&
      a.approved_by.trim() &&
      (Number(a.budget_usd) > 0 || Number(a.budget_credits) > 0) &&
      (!a.expires || new Date(a.expires) >= now),
  );
  if (!valid.length)
    return { ok: false, why: 'no unexpired G3 approval with an approver and a budget' };
  return { ok: true, approval: valid[valid.length - 1] };
}

function isApprovalsWrite(tool, input, rules) {
  const target = basename(rules.approvals_file);
  if (['Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(tool)) {
    return basename(String(input.file_path || input.notebook_path || '')) === target;
  }
  if (tool === 'Bash') {
    const cmd = String(input.command || '');
    return (
      cmd.includes(target) &&
      /(>|tee\b|sed\s+-i|\bmv\b|\bcp\b|\brm\b|python|node|perl|truncate)/.test(cmd)
    );
  }
  return false;
}

export function decide(payload, env = process.env) {
  if (env.VIBE_STUDIO_GUARD === 'off') return null;
  const tool = payload.tool_name || '';
  const input = payload.tool_input || {};
  const projectDir = env.CLAUDE_PROJECT_DIR || payload.cwd || process.cwd();
  const rules = loadRules(projectDir);
  const deny = (reason) => ({ permissionDecision: 'deny', permissionDecisionReason: reason });

  if (isApprovalsWrite(tool, input, rules)) {
    return {
      permissionDecision: 'ask',
      permissionDecisionReason: `${rules.approvals_file} records owner gate approvals and budgets. Only the owner approves this change.`,
    };
  }

  const text = collectText(input).join('\n');
  const visual = tool.startsWith('mcp__') && matchesAny(rules.visual_tools, tool);

  if (visual) {
    const name = findNeverShown(text, rules);
    if (name) {
      return deny(
        `Studio rule: Pauli is never shown (no face, body, back or silhouette). This prompt names "${name}". ` +
          `Show his influence instead (his objects, other characters reacting, a torn poster corner) and leave his name out of visual prompts.`,
      );
    }
    if (isStudioProject(projectDir, env)) {
      const problem = styleProblem(text, rules);
      if (problem) {
        return deny(
          `Studio rule: ${rules.style_name} stays the look; video prompt skills guide direction and story only. This prompt ${problem}. ` +
            `Start it with the ${rules.style_name} packet from 05_art_direction (gray or amber-sepia ink base, one color pop) and drop photoreal terms.`,
        );
      }
    }
  }

  const paidMcp =
    tool.startsWith('mcp__') && matchesAny(rules.paid_tools, tool) && input.estimate_only !== true;
  const paidBash =
    tool === 'Bash' &&
    (rules.paid_bash_hosts || []).some((h) => String(input.command || '').includes(h));
  if (paidMcp || paidBash) {
    const gate = readApproval(projectDir, rules);
    if (!gate.ok) {
      return deny(
        `Paid render blocked: ${gate.why}. Get a cost estimate first (estimate tools or estimate_only), put it on the tracker, ` +
          `and ask the owner to sign G3 (look + animatic + cost). The owner records it in ${rules.approvals_file}.`,
      );
    }
    try {
      const log = resolve(projectDir, rules.spend_log);
      mkdirSync(dirname(log), { recursive: true });
      appendFileSync(
        log,
        JSON.stringify({ at: new Date().toISOString(), tool, scope: gate.approval.scope || null }) +
          '\n',
      );
    } catch {
      // Logging never blocks a call that the owner approved.
    }
    const a = gate.approval;
    const budget = a.budget_usd ? `$${a.budget_usd}` : `${a.budget_credits} credits`;
    return {
      additionalContext: `G3 approved by ${a.approved_by} for ${a.scope || 'this project'}, budget ${budget}. Stay inside it and log the actual cost on the tracker.`,
    };
  }
  return null;
}

async function main() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  let payload = {};
  try {
    payload = JSON.parse(raw || '{}');
  } catch {
    return;
  }
  const result = decide(payload);
  if (!result) return;
  process.stdout.write(
    JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', ...result } }),
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
