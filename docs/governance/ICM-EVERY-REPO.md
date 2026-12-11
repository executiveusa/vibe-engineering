# Standing rule: every repo follows ICM architecture

Owner rule, set by voice note Dec 10, 2026, 6:53 PM CST: every repository we build from now on follows ICM architecture (Interpretable Context Methodology) from the start, and existing repos are audited against it.

## The invariants

1. One folder, one job; each folder states its purpose in a file inside itself.
2. A small, stable root entry file (`AGENTS.md`/`CLAUDE.md`, target under ~60 lines) that only routes: where am I, where does everything live, where do I go for task X.
3. Numbering (`01_`, `02_`, ...) encodes pipeline order where sequence matters.
4. A `CONTEXT.md` contract per working folder: inputs, process, outputs, human check.
5. Factory/reference material lives structurally apart from run outputs.
6. Every output is a plain file a human can open, edit and save.
7. Each step loads only what it needs (roughly 2k-8k tokens), never the whole workspace.
8. Markdown + frontmatter, linkable and queryable; one home per fact, links beat copies.
9. Status is derivable by scanning output folders; generated indexes are rebuilt by script, never hand-edited.
10. New work is instantiated by copying a template from `_templates/` or `_system/`.

## Applying it

- New repo: start with the entry file and numbered stage folders, not a flat dump.
- Existing repo: inventory first, classify every file (catalog, contract, factory, product, dead), propose the migration map, then migrate on a branch. Dead material moves to `_archive/`, never silently deleted (see `_archive/README.md`).
- Code trees (src/, server/, api/, packages/) follow their toolchain's conventions; ICM governs the knowledge and agent-facing layer around them.
- Method source: Van Clief & McDermott, Interpretable Context Methodology (arXiv:2603.16021, MIT). The repo's own factory template is `factory/icm/template/`; the audit of this repo is `docs/governance/ICM-AUDIT-20261210.md`.
