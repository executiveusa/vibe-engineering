# Provenance: Jane Street Socratic Tutor

- Upstream: https://github.com/janestreet/agent_skills/tree/45a7e47ad18b692e0df94df5619bc38b482f3d51/socratic-tutor
- Exact source: commit `45a7e47ad18b692e0df94df5619bc38b482f3d51`, original `socratic-tutor/SKILL.md` copied verbatim to `references/JANE-STREET-SKILL.md`.
- License: Jane Street Group, LLC, MIT; full original notice in [LICENSE.md](LICENSE.md).
- Vibe adapter: [SKILL.md](SKILL.md) adds explicit system-source walking, visual knowledge/flashcard routing, opt-in activation, and learner-private state. It does not alter the upstream file, install software, add runtime dependencies, or make external calls.
- Discovery: direct-only, project-only; available by named lookup, never inserted into build/release workflows. Do not claim plugin packaging or fleet rollout until verified.
- The user supplied the [4Geeks explainer](https://4geeks.com/en/blog/ai-tools/jane-street-socratic-tutor); the upstream repo is the implementation source.

## Composition references

- HumanLayer Show Me: reused directly from [the existing pinned Vibe source](../workflows/humanlayer/show-me/SKILL.md) (see [its provenance](../workflows/humanlayer/PROVENANCE.md)); no duplicate copy.
- ELI5: https://github.com/DreambigOu/ELI5/tree/a766623b062331fdde53467001379b4ddf3acc2f/skills/eli5 — original SKILL.md retained verbatim at [references/eli5/UPSTREAM.md](references/eli5/UPSTREAM.md), original [MIT LICENSE](references/eli5/LICENSE). Retrieved 2026-12-22. The Vibe adapter uses audience calibration, analogies, and plain language; it does not adopt inaccurate simplification or infantilize adult learners.
- I Have ADHD: https://github.com/ayghri/i-have-adhd/tree/658a9d0ff51e087300d864d8fa3569426337f997/skills/i-have-adhd — original SKILL.md retained verbatim at [references/i-have-adhd/UPSTREAM.md](references/i-have-adhd/UPSTREAM.md), original [MIT LICENSE](references/i-have-adhd/LICENSE). Retrieved 2026-12-22. The Vibe adapter uses action-first information, small chunks, and visible progress without diagnostic assumptions or changing global behavior. Existing external `adhd` registry reference remains untouched.
- No upstream scripts, hooks, install commands, marketplace metadata, tests, or extensions are copied or executed. The two additional sources are reference documents (not second callable copies of the skills). The Vibe adapter resolves their conflicts with Socratic assessment rather than activating four competing agents.
