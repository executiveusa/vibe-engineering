# 04_wireframe - draft the journey and wireframe

One job: draft the user journey, the conversion contract, the headings and buttons, and a grey wireframe before any styling.

Paths and the verdict format: `skills/workflows/w5-web-design/_shared/runs.md`.

## Inputs

- Working (this run): `{run}/01_grill/brief.md`
- Working (this run): `{run}/03_references/references.md`
- Reference (every run): `skills/workflows/w5-web-design/_shared/landing-page-strategy.md`
- Reference (every run): `skills/interface/SKILL.md`
- Reference (every run): `skills/workflows/w5-web-design/_shared/taste-principles.md`
- Reference (every run): `skills/workflows/w5-web-design/_shared/experience-contract.md` (Stage 04 contract only)
- Reference (every run): `skills/workflows/w5-web-design/design-references.md` (section "Studying apps, flows and 3D" only)
- Reference (only when the brief names no stack): `skills/workflows/w5-web-design/design-libraries.md`

Do NOT load: the quality bar, brand kit, cook, colour or type files.

## Process

First decide the interface with skills/interface/SKILL.md and save `interface-decision.md`. Wireframe only what that decision keeps; a job with no screen gets its thread or background flow written out instead.

1. Write the conversion contract and message order (landing-page-strategy.md).
2. Write the journey: enter, understand, act, verify, complete, recover. For an app, list every state: loading, empty, error, success.
3. Plan the page as screens: one idea per section, its proof, its picture.
4. Write the headings and button labels from the brief only; they also feed the ad-card headlines in stage 05.
5. Where a reference's flow or structure is worth reusing, study it under the rules in design-references.md. Note what was borrowed.
6. If the brief names no stack, offer at most one component library from design-libraries.md that fits the primary reference, or none; the approver picks, and `contract.md` records it.
7. Draft the wireframe in greyscale (HTML or SVG) at the review sizes, 1440x900 desktop and 390x844 mobile (copied from the real-render row of `_shared/quality-bar.md`, which wins if they differ), with labelled placeholders for missing facts and pictures.

8. Record the Experience section in `contract.md` as specified in experience-contract.md; include the static fallback and proof plan.

## Outputs

- `interface-decision.md` (jobs, chosen interface and why, what was removed, the three checks) -> `{run}/04_wireframe/`
- `contract.md` (conversion contract, message order, journey, states, headings and buttons, component library or none) -> `{run}/04_wireframe/`
- `wireframe.html` or `wireframe.svg`, desktop and mobile -> `{run}/04_wireframe/`

## Check

The approver named in `{run}/01_grill/brief.md` approves the wireframe after seeing both widths. Record it in `{run}/04_wireframe/check.md` as `pass`, or `fail: <what to change>`.
