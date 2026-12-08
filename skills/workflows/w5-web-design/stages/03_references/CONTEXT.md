# 03_references - choose references and type with the owner

One job: show the owner strong real references and typefaces, let them choose, and lock one direction before any wireframe.

Paths: `{run}` and the two path roots are defined in `skills/workflows/w5-web-design/WORKFLOW.md` (Where a run lives).

## Inputs

- Working (this run): `{run}/01_grill/brief.md`
- Working (this run): `{run}/02_validate/validation.md` (only when stage 02 ran)
- Reference (every run): `skills/workflows/w5-web-design/design-references.md`
- Reference (every run): `skills/workflows/w5-web-design/_shared/taste-principles.md`
- Reference (every run): `skills/visual-independence-governor/SKILL.md` (sections 4 and 5 only)
- Reference (only when the brief names no stack): `skills/workflows/w5-web-design/design-libraries.md`

Do NOT load: the quality bar, cook, the gauntlet skills, other runs' references.

## Process

1. Name the kind of business and the one main action from the brief (taste-principles.md).
2. Search in the order design-references.md gives. Collect 6 to 10 candidates that fit this kind and audience, each with its URL and one line on what it does well.
3. Share them as links, a few at a time. Ask what the owner likes and dislikes in each, and write the answers down.
4. Lock 2 to 4 references, each with a job: clarity, craft, motion, same kind of business. Mark one primary; the others lend one or two named details (the averaging ban is in `_shared/quality-bar.md`).
5. Shortlist two or three type pairings that fit the brief and the primary reference, each with licence, source URL, weights, language support (accents for Spanish) and why it fits. The owner picks.
6. If the brief names no stack, offer at most one component library from design-libraries.md that fits the primary reference, or none; the owner picks.
7. Run the governor's portfolio test (section 4) and three-dimension rule (section 5); record the projects or references compared.

## Outputs

- `references.md` (URL, job, what to take, what not to take, owner's comment, governor result, component library or none) -> `{run}/03_references/`
- `type.md` (faces, licence, source, weights, reason) -> `{run}/03_references/`

## Check

The owner approves the picks. Record the date and the owner's words in `{run}/03_references/check.md` as `pass`, or `fail: <what to change>`.
