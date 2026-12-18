import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { decide } from '../hooks/studio-guard.mjs';

function project({ studio = false, approval = null } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'studio-guard-'));
  if (studio) {
    mkdirSync(join(dir, 'studio'));
    writeFileSync(join(dir, 'studio', 'PIPELINE.md'), '# pipeline\n');
  }
  if (approval) {
    mkdirSync(join(dir, '.vibe'), { recursive: true });
    writeFileSync(
      join(dir, '.vibe', 'studio-approvals.json'),
      JSON.stringify({ approvals: [approval] }),
    );
  }
  return dir;
}

const env = (dir, extra = {}) => ({ CLAUDE_PROJECT_DIR: dir, ...extra });
const G3 = {
  gate: 'G3',
  scope: 'ep001',
  approved_by: 'Bambu',
  budget_usd: 5,
  expires: '2999-01-01',
};
const inkPrompt = 'Yappy Ink Noir: gray ink base, one crimson pop, Cadillac idling in rain';

test('paid render without an approved G3 is denied', () => {
  const dir = project({ studio: true });
  const out = decide(
    { tool_name: 'mcp__Higgsfield__generate_video', tool_input: { prompt: inkPrompt } },
    env(dir),
  );
  assert.equal(out.permissionDecision, 'deny');
  assert.match(out.permissionDecisionReason, /Paid render blocked/);
});

test('cost estimates pass without approval', () => {
  const dir = project({ studio: true });
  const out = decide(
    {
      tool_name: 'mcp__ElevenLabs__creative_generate_video',
      tool_input: { prompt: inkPrompt, estimate_only: true },
    },
    env(dir),
  );
  assert.equal(out, null);
  assert.equal(
    decide({ tool_name: 'mcp__Higgsfield__estimate_video_cost', tool_input: {} }, env(dir)),
    null,
  );
});

test('paid render with an approved G3 passes and is logged', () => {
  const dir = project({ studio: true, approval: G3 });
  const out = decide(
    { tool_name: 'mcp__Higgsfield__generate_video', tool_input: { prompt: inkPrompt } },
    env(dir),
  );
  assert.equal(out.permissionDecision, undefined);
  assert.match(out.additionalContext, /G3 approved by Bambu/);
  assert.ok(
    readFileSync(join(dir, '.vibe', 'studio-spend.jsonl'), 'utf8').includes('generate_video'),
  );
});

test('expired, unsigned or budgetless approvals do not count', () => {
  for (const bad of [
    { ...G3, expires: '2000-01-01' },
    { ...G3, approved_by: '' },
    { ...G3, budget_usd: 0 },
    { ...G3, gate: 'G2' },
  ]) {
    const dir = project({ studio: true, approval: bad });
    const out = decide(
      { tool_name: 'mcp__Higgsfield__generate_image', tool_input: { prompt: inkPrompt } },
      env(dir),
    );
    assert.equal(out.permissionDecision, 'deny', JSON.stringify(bad));
  }
});

test('paid API calls from Bash are gated too', () => {
  const dir = project();
  const out = decide(
    { tool_name: 'Bash', tool_input: { command: 'curl https://queue.fal.run/fal-ai/kling' } },
    env(dir),
  );
  assert.equal(out.permissionDecision, 'deny');
});

test('a visual prompt that names Pauli is denied, even with approval', () => {
  const dir = project({ studio: true, approval: G3 });
  const out = decide(
    {
      tool_name: 'mcp__Higgsfield__generate_image',
      tool_input: { prompt: `${inkPrompt}, Pauli silhouette at the bar` },
    },
    env(dir),
  );
  assert.equal(out.permissionDecision, 'deny');
  assert.match(out.permissionDecisionReason, /never shown/);
});

test("Pauli's Place and the drone HUD text are allowed", () => {
  const dir = project({ studio: true, approval: G3 });
  const out = decide(
    {
      tool_name: 'mcp__Higgsfield__generate_image',
      tool_input: {
        prompt: `${inkPrompt}, neon sign Pauly's Place, HUD reads SEARCH: PAULI - NO VISUAL`,
      },
    },
    env(dir),
  );
  assert.equal(out.permissionDecision, undefined);
});

test('in a studio project, photoreal or unanchored prompts are denied', () => {
  const dir = project({ studio: true, approval: G3 });
  const photoreal = decide(
    {
      tool_name: 'mcp__Higgsfield__generate_video',
      tool_input: { prompt: `${inkPrompt}, photorealistic, shot on ARRI` },
    },
    env(dir),
  );
  assert.equal(photoreal.permissionDecision, 'deny');
  const bare = decide(
    {
      tool_name: 'mcp__Higgsfield__generate_video',
      tool_input: { prompt: 'Cadillac idling in rain' },
    },
    env(dir),
  );
  assert.equal(bare.permissionDecision, 'deny');
  assert.match(bare.permissionDecisionReason, /style anchor/);
});

test('outside a studio project the style check stays off', () => {
  const dir = project({ approval: G3 });
  const out = decide(
    {
      tool_name: 'mcp__Higgsfield__generate_image',
      tool_input: { prompt: 'photorealistic product shot' },
    },
    env(dir),
  );
  assert.equal(out.permissionDecision, undefined);
});

test('writes to the approvals file always ask the human', () => {
  const dir = project();
  const write = decide(
    {
      tool_name: 'Write',
      tool_input: { file_path: join(dir, '.vibe', 'studio-approvals.json'), content: '{}' },
    },
    env(dir),
  );
  assert.equal(write.permissionDecision, 'ask');
  const bash = decide(
    { tool_name: 'Bash', tool_input: { command: "echo '{}' > .vibe/studio-approvals.json" } },
    env(dir),
  );
  assert.equal(bash.permissionDecision, 'ask');
  assert.equal(
    decide(
      { tool_name: 'Bash', tool_input: { command: 'cat .vibe/studio-approvals.json' } },
      env(dir),
    ),
    null,
  );
});

test('unrelated tools get no decision, and the kill switch works', () => {
  const dir = project({ studio: true });
  assert.equal(decide({ tool_name: 'Read', tool_input: { file_path: 'x' } }, env(dir)), null);
  assert.equal(decide({ tool_name: 'Bash', tool_input: { command: 'ls' } }, env(dir)), null);
  assert.equal(
    decide(
      { tool_name: 'mcp__Higgsfield__generate_video', tool_input: {} },
      env(dir, { VIBE_STUDIO_GUARD: 'off' }),
    ),
    null,
  );
});

test('the hook script speaks the PreToolUse JSON protocol', () => {
  const dir = project({ studio: true });
  const stdout = execFileSync(
    'node',
    [join(import.meta.dirname, '..', 'hooks', 'studio-guard.mjs')],
    {
      input: JSON.stringify({
        tool_name: 'mcp__Higgsfield__generate_video',
        tool_input: { prompt: inkPrompt },
      }),
      env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
    },
  ).toString();
  const parsed = JSON.parse(stdout);
  assert.equal(parsed.hookSpecificOutput.hookEventName, 'PreToolUse');
  assert.equal(parsed.hookSpecificOutput.permissionDecision, 'deny');
  const silent = execFileSync(
    'node',
    [join(import.meta.dirname, '..', 'hooks', 'studio-guard.mjs')],
    {
      input: JSON.stringify({ tool_name: 'Read', tool_input: {} }),
      env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
    },
  ).toString();
  assert.equal(silent, '');
  assert.ok(!existsSync(join(dir, '.vibe', 'studio-spend.jsonl')));
});
