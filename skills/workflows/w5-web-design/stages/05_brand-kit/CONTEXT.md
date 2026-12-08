# 05_brand-kit - make the vector brand kit and launch pack

One job: produce the vector logo, colour, type and launch assets the build and the launch need.

Paths: `{run}` and the two path roots are defined in `skills/workflows/w5-web-design/WORKFLOW.md` (Where a run lives).

## Inputs

- Working (this run): `{run}/01_grill/brief.md`
- Working (this run): `{run}/03_references/type.md`
- Working (this run): `{run}/04_wireframe/contract.md` (headings and buttons for the ad-card headlines)
- Reference (every run): `skills/workflows/w5-web-design/_shared/brand-kit.md`

Do NOT load: the wireframe drawing, cook or gauntlet files.

## Process

1. Get the logo master as brand-kit.md's master logo rule says.
2. For a new brand, run the governing-idea and distinctiveness layers named in brand-kit.md; the owner picks the territory.
3. Write the brand config (colours with roles, lockups, fonts, headlines) and run the launch-kit generator named in brand-kit.md.
4. Run its checker, which writes `{run}/05_brand-kit/kit-check.md`. Fix and rerun until its first line is `pass`; never edit the checker.
5. Show the owner the contact sheet and the logo in every colour version.

## Outputs

- the kit folder (every file brand-kit.md lists) and `kit-check.md` -> `{run}/05_brand-kit/`

## Check

The owner approves the logo and kit after `kit-check.md` passes. Write `{run}/05_brand-kit/check.md`: `pass` with the date and the owner's words, or `fail: <what to change>`. Never write `pass` while `kit-check.md` fails.
