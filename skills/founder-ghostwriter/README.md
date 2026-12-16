# Founder Ghostwriter — System Setup

A Claude skill that builds a complete founder-ghostwriting system for a new client: research and fact layer, voice corpus, rules and ban lists, a gated drafting pipeline, and a feedback ledger that compounds every correction.

The method in one sentence: **facts come from verified sources, voice comes from the client's verbatim writing, style is enforced by countable checks, and every correction is written down as a rule.** Never write from a description of the voice.

## Install

**Claude Code**

Copy the folder into your personal skills directory:

```bash
cp -R founder-ghostwriter-setup ~/.claude/skills/
```

For a single project instead, put it in that project's `.claude/skills/` folder.

Restart Claude Code, or start a new session. The skill loads automatically and triggers on requests like "set up the ghostwriting system for <client>".

**Claude.ai and the desktop app**

Settings → Capabilities → Skills → upload the folder (or a zip of it).

## Use

Invoke it by name:

```
/founder-ghostwriter-setup
```

Or just describe the work and let it trigger:

- "Set up the ghostwriting system for <client>"
- "Onboard <founder> for LinkedIn and X posts"

## What it does

Five phases, run in order:

| Phase | Produces |
|---|---|
| 0 — Intake | A FOUND / MISSING inventory of transcripts, handles, links, papers, and internal docs |
| 1 — Facts | Context docs, a primary-sources folder, and an anchor bank. No anchor, no draft. |
| 2 — Voice | A voice corpus of verbatim posts and spoken lines, plus measured style calibrations |
| 3 — Rules | Persona constraints, a banned-pattern list, and a stylometric humanizer |
| 4 — Drafting | Topic plan, format worksheet, isolated per-post drafting, five gates, cold adversarial review |
| 5 — Feedback | A ledger where every correction becomes a checked rule |

Two things carry most of the weight. **Isolated drafting** gives each post its own clean context so a batch cannot converge on one rhythm. **Cold adversarial review** puts a fresh agent — holding only the client's real posts and the rule files, with no knowledge of how the drafts were made — in front of the batch, because a writer cannot catch its own habits.

## Notes

- It runs on subagents. The research crawl and the per-post drafting both depend on spawning them in parallel,
  so a batch can mean a dozen or more agent runs. It asks once on the first run for a client, then treats
  that approval as standing for the rest of the engagement.
- The universal ban list at the bottom of `SKILL.md` is transferable. Everything numeric — punchline budget, hedge density, sentence-length range — must be re-measured per client rather than copied.
- Keep your own reference implementation (one client folder plus that client's skill) as the worked example to compare depth and format against.

## Requirements

Claude Code, Claude.ai, or the Claude desktop app, with subagents available. A meeting-transcript source and web search make Phase 0 and Phase 1 substantially better.
