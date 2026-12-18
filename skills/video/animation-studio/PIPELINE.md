# Pipeline: idea to final cut

Built on BAYON's 12-stage workflow (`_doctrine/BAYON-v1.0.0.md` section 51) and the North Star media chain (`docs/NORTH_STAR.md`: source, story, script, production, QA, approval, publish, verify, learn).

```mermaid
flowchart TD
  A[Idea or owner request] --> S0[00 Showrunner: brief, moral, canon pull]
  S0 --> G1{{G1 OWNER: premise + moral}}
  G1 -->|approved| W[01 Head writer: beats, script]
  W --> E[02 Script editor: clarity, pacing, length]
  E --> Q1[11 QA canon: every claim cited]
  Q1 --> G2{{G2 OWNER: script lock}}
  G2 -->|locked| SB[03 Storyboard: shots, animatic notes]
  G2 --> CD[04 Character design]
  G2 --> VC[06 Voice casting]
  CD --> AD[05 Art direction: Ink Noir check]
  SB --> BL[07 Background and layout]
  BL --> AD
  AD --> G3{{G3 OWNER: look + animatic + cost}}
  VC --> G3
  G3 -->|approved, budget set| AN[08 Animation]
  G3 --> SM[09 Sound and music]
  G3 --> VR[06 Voice record]
  AN --> ED[10 Editing]
  SM --> ED
  VR --> ED
  ED --> Q2[11 QA canon + independent gauntlet]
  Q2 --> G4{{G4 OWNER: final cut + publish}}
  G4 -->|approved| P[Publish, verify live, log lessons]
  Q2 -.fail.-> ED
  Q1 -.fail.-> W
```

`12_production_tracker/` watches every box and writes state to `TRACKER.md`.

## Stages

| # | Stage | Folder | Output file in `episodes/<ep_id>/` | BAYON stage |
|---|---|---|---|---|
| 1 | Brief | 00 | `00_BRIEF.md` (logline, moral, cast with sources, canon pull) | Discover, Verify |
| 2 | Write | 01 | `01_BEATS.md`, `02_SCRIPT.md` | Architect, Write |
| 3 | Edit script | 02 | notes appended to `02_SCRIPT.md` revision log | Judge, Repair |
| 4 | Canon check | 11 | `QA_CANON.md` | Verify |
| 5 | Board | 03 | `03_SHOTLIST.md` (shots + storyboard notes) | Direct |
| 6 | Design | 04, 05, 07 | `04_ART_NOTES.md` | Direct |
| 7 | Cast | 06 | `05_VOICE_LINES.md` | Direct |
| 8 | Build | 08, 09, 06 | renders and audio stored outside git; paths logged in `STATUS.md` | Build |
| 9 | Cut | 10 | edit decision list in `07_EDIT.md` | Build |
| 10 | Judge | 11 | `QA_FINAL.md` with gauntlet scores | Judge, Verify output |
| 11 | Release | owner | publish record in `STATUS.md` | Preserve, Release |

`06_SOUND_NOTES.md` is written by 09 at stage 6 and filled at stage 8.

## Prompt-writing skills (video skills)

Stages 1 to 8 use eight vendored prompt-director skills (Story Bible Builder, Castkit, Scenecraft, Voicesheet, Shotcaller, Magicut, Happydirector, Motiondojo). Their run order, hand-offs and which gate each sits behind are in `_reference/VIDEO_SKILLS_WORKFLOW.md`, together with the Yappyverse overrides (Pauli never shown, Ink Noir instead of their photoreal defaults, owner models first). The gates above do not change: any skill step that is a paid generation waits for G3.

## Human gates

The owner signs each gate in the episode's `DECISIONS.md` (one line: gate, date, decision, notes). No agent may mark a gate passed.

| Gate | When | Owner checks | Blocks |
|---|---|---|---|
| **G1 Premise** | after the brief | logline, moral, cast, which canon is used, open decisions | all writing |
| **G2 Script lock** | after canon QA | full script, voice lines, every `GUESS:` resolved or accepted | boards, design, casting |
| **G3 Look and budget** | after boards and design | Ink Noir test frames, animatic, cost estimate for paid generation | any paid generation, any recording |
| **G4 Final cut** | after final QA | the actual cut, captions, rights check, publish target | publishing |

Extra stop rules from the constitution apply at any time: secret found (QG-5), daily API cost over $50 (QG-7), same failure 3 times (QG-8), anything irreversible (QG-9).

## Quality bar

- BAYON quality standard (`_doctrine/BAYON-v1.0.0.md` section 56): truth/continuity, rights and technical readiness are pass/fail; the rest target 9/10 with a written reason for each score.
- Digital Principles gauntlet (`_doctrine/DIGITAL-PRINCIPLES-v1.1.0.md` section 8) before any public release.
- The studio does not use the 8.5 SYNTHIA architecture score for episodes; that score is for system architecture.
- Self-review must be labeled self-review. "Independent" means a different agent or a human.

## Feedback loops (why this structure)

| Loop | Type | Where |
|---|---|---|
| Canon check returns a script to the writer | balancing | 11 -> 01 |
| Final QA returns a cut to the editor | balancing | 11 -> 10 |
| Cost gate before paid generation | balancing (circuit breaker) | G3, QG-7 |
| Lessons from each episode added to the job folder contracts | reinforcing | `12_production_tracker/LESSONS.md` -> 00..11 |
| Owner gate on the lessons file before a contract changes | balancing partner for the loop above | owner |
