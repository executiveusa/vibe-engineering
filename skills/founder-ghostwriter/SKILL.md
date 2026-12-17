---
name: founder-ghostwriter-setup
description: Set up a complete founder-ghostwriting system for a new client - research, voice corpus, verification gates, feedback ledger, and drafting workflow. Use when starting ghostwriting for a new founder/executive, when asked to "set up the ghostwriting system for <client>" or "onboard <founder> for LinkedIn/X posts". Produces the client folder structure and the per-client skill, re-derived for that client's voice.
---

Before reading/searching any client call transcripts, establish exact source identity and documented permission for the intended internal processing using metadata or the owner. Do not retrieve, display, or quote a refused or uncleared recording; keep source text private and obtain specific written publication approval. Use a source-scoped search only; otherwise read already authorized recordings individually.

# Founder Ghostwriter — System Setup

Generalized from a live founder-ghostwriting engagement. Keep your own reference implementation — one client folder plus that client's skill — and read those files when in doubt about depth or format.

**The one-sentence method:** facts come from verified sources, voice comes from the client's verbatim writing, style is enforced by countable checks, and every correction compounds in a ledger. Never write from a description of the voice.

**🤖 This playbook runs on subagents.** The deep web crawl in Phase 1, the papers enumeration in Phase 1.2, and above all the isolated drafting in Phase 4.3 — one clean context per post — all depend on spawning agents in parallel, in one message. A batch of five posts can mean a dozen or more agent runs, which costs real tokens and real time.

**The first time this skill runs for a client, say so and ask once.** State roughly how many agents the requested work implies, then get a yes. After that the approval stands for the engagement: a request for a setup, a batch, or a review IS the request for the pipeline, and asking again every round defeats the purpose.

Never quietly substitute single-context drafting because spawning felt presumptuous — that is the exact failure Phase 4.3 exists to prevent, and it has happened. If parallel agents are refused or unavailable, say plainly what degrades: a batch drafted in one context converges on a single rhythm, and the cold review in Phase 4.6 is the one step that cannot be dropped without losing the quality guarantee.

## Phase 0 — Intake inventory (run FIRST, report gaps before researching)

Before any research, inventory the raw inputs and report the gaps. Do not silently skip a research stream because its pointer is missing — every unprompted research task in this playbook depends on a pointer existing somewhere findable. Checklist:

1. **Call transcripts** — search Granola for calls with the client (founder + any chief of staff/marketing lead). These carry the origin story, spoken product explanations, reference-account commentary, and constraint answers. If none exist: schedule and record the insight call before proceeding; list the questions that matter (origin story, product in their own words, admired writers and WHY, banned topics, nameable customers, who reviews).
2. **Founder's own accounts** — X and LinkedIn handles confirmed? If not in the folder or transcripts, ask.
3. **Reference links** — a links doc in the client folder: accounts and specific posts the founder shared. If the transcript mentions admired accounts but no links exist, collect them from the client, and search X for the named people meanwhile.
4. **Published research/technical material** — does the company have a research page, papers, benchmarks, a technical blog? If yes, the papers download + index is MANDATORY (Phase 1.2), unprompted. If the product is technical and no papers exist, flag that accuracy will rest entirely on calls + site + docs.
5. **Internal docs** — manifesto-equivalents, launch docs, brand/positioning docs in the folder or Google Drive. Read everything present; list what was promised on calls but never delivered (chase list).

Deliver the inventory as a short checklist with FOUND / MISSING per line and proceed on what is found while the gaps get filled.

## Phase 1 — Facts layer (before any writing)

1. **Context docs** (3–5 files): company story, product/technical glossary, positioning & audience, customers & track record. Sources: onboarding call transcripts (Granola), client-provided docs, a deep web crawl (background agent over site/blog/docs/press). Mark every unverified item `[UNVERIFIED]` inline; keep a consolidated flags list. **When two internal sources give different numbers (headcount, dates), record BOTH with attribution — never silently pick one.** **These are living documents**: every new call transcript triggers a careful re-read and doc update, quoting new material verbatim where it adds voice value.
2. **Primary sources folder**: download the actual papers/reports/PDFs the client's claims rest on, with an index file. Enumerate through EVERY channel, not just the research page: company site, Hugging Face org, GitHub org READMEs, arXiv author search on every named researcher (a paper can be reachable only through a dataset card). Verify downloads are real PDFs. Flag papers the site lists that the client did NOT author — research pages routinely mix in third-party work — and site errors such as a paper link pointing at the wrong ID. Rule learned three times over: agent summaries and crawl metadata drift from primary sources in BOTH directions (softer claims AND wrong dates). Claims in posts must trace to the primary document, not to an intermediate summary.
3. **Live-version check**: for any doc shared as a Google Doc/Drive link, read the LIVE version even when a file copy sits in the folder — internal docs go stale, and a live version may have cut something the file copy still carries.
4. **Anchor bank**: every post starts from a sourced anchor (verbatim client quote, verified stat, dated public artifact). No anchor, no draft. Strike out used anchors. Section for embargoed claims (heard internally but unverifiable — blocked until client confirms).

## Phase 2 — Voice layer

1. **Scrape the client's real posts verbatim** (X via search `from:handle -filter:replies` in the browser, LinkedIn recent activity). Full text, not summaries. Note metrics; identify which era of their posting represents the voice they WANT (one client's older posts were a voice they had moved on from; only the most recent year counted).
2. **Capture spoken voice** from call transcripts — founders explain their product best out loud; those phrasings are source material, not publication approval.
3. **Collect the reference accounts they admire** and the client's commentary on WHY (what to imitate structurally vs. what their persona cannot do).
4. **Write the Voice Corpus file**: verbatim samples annotated with the specific move each makes, a voice-DNA summary derived from (never imposed on) the samples, and a post-type table mapping formats to model samples.
5. **Measure the calibrations — never carry another client's numbers across.** Per client, measure from their corpus: punchline budget (a restrained founder may measure at one per X post and zero on LinkedIn; a theatrical one runs higher), hedge density and hedge words, emotional temperature, emoji/formatting habits, sentence-length range, analogy type (mechanical vs. personal), platform register differences.

## Phase 3 — Rules layer (three files)

1. **Persona constraints**: what the client structurally can/cannot say — competitor naming, customer NDA status, banned company narratives (the framings the company will not use about its own history), terminology preferences, audience priority order, review workflow. Comes from the calls, not from guessing.
2. **Banned patterns (slop lint)** — seed with the UNIVERSAL list (bottom of this file), then grow client-specific entries via the ledger.
3. **Humanizer (stylometric pass)** — copy the Gate E structure from your reference implementation, refill baselines with this client's measurements. Includes the rewrite-pair library, seeded empty, grown from reviews.

## Phase 4 — Drafting workflow (the gates)

Copy your reference client's skill file as the template; re-point paths, re-derive calibrations. The pipeline that must survive intact:

0. **Topic plan with adversarial critique, approved BEFORE drafting.** List concepts with pillar/anchor/format, then attack your own list: peg older than a month? (kill or convert to dated-assessment framing) · does it contradict anything the client has publicly said? (a drafted post can contradict the company's own published positioning — caught only by critique) · competitor adjacency? · does it repeat the client's own recent post? · weak ideas get benched with named replacements. Approve the surviving list before drafting. **Batch size comes from the client's committed cadence** (posts per workweek per platform), counted explicitly — a beautiful batch that under-fills the calendar fails.
1. **Anchor gate** — no invented facts; gaps become client questions, never filler.
2. **Format worksheet before drafting** — the idea dictates the container; batch format budget (≥4x length range, no two posts sharing opener+closer type, at most two long essays, at least one sub-50-word post). Containers include **comment-thread packages** (a short post plus replies mined from the primary source for depth — the paper-thread pattern; hiring posts put the roles link in a comment). **Visuals**: flag per post (LinkedIn narrative posts want a real photo; data posts may want a paper figure or transcript screenshot). Founder-account visuals are working artifacts, never branded design — brand polish reads as an ad and is reserved for launch content on the company account. **Platform variants of one story are allowed but must differ in content and register, not just length**.
3. **Isolated drafting** — one clean-context agent per post with only that post's brief. Drafting a batch in one context converges every post to one rhythm.
4. **Gate A accuracy** — claim→primary source; dates are claims (false recency = accuracy failure); opinions must trace to the client's stated positions, new formulations flagged for approval; public facts are OUR job to verify via search, client questions reserved for what only the client can know.
5. **Gates B–E** — banned patterns, sameness check across the batch, the client-calibrated voice pass, stylometric humanizer.
6. **Cold adversarial review (the batch-2 breakthrough)** — a fresh-context agent holding ONLY the client's verbatim posts + ban list + rewrite pairs reviews the drafts with zero knowledge of their drafting. The writer cannot review itself; same model, same instincts, fixes regress to the same defaults. This step took the process from four client style-rounds to zero on the test batch.
7. **Delivery format**: post text + claims-with-sources block + open items (client-only questions). Batch doc opens with the calibration disclaimer (expect feedback rounds; evergreen batch vs. day-of reactive track split). **Scheduling notes in the doc**: sibling posts (same story, two platforms; or same topic twice) at least a week apart · two benchmark/research posts never adjacent · thesis-sharing posts separated · launch-window posts placed relative to the launch date.

## Phase 5 — Feedback loop

- **Feedback ledger**, entry format: BEFORE (verbatim) / AFTER (verbatim) / TYPE / RULE (generalized) / STATUS (promoted where). Update in the SAME session that implements any feedback round — client edits in their own hand are the highest-value entries. Ask the client to keep suggesting mode and version history on in the shared doc so their rewrites are recoverable as diffs.
- Patterns appearing twice get promoted to the ban list or constraints.
- **The client's taste, and yours, is the training signal.** The system exists to make each correction permanent.
- **The README stays true in the same session as any structural change.** New file, new gate, renamed anything: the map updates immediately, same rule as the ledger. A stale README was caught on the reference engagement (the Humanizer file existed for a day before the README knew about it) — the map falling behind the territory is the exact failure this system exists to prevent, so it gets the same mandatory treatment.

## Day-of reactive track (separate from batches)

Evergreen batches go through review cycles; news takes decay in 48h. Reactive process: find the live peg (browse X same day), verify the primary artifact (whose chart, whose harness, whose claim — one reactive post turned on a single word in a footnote), draft in-voice with translations for non-expert readers, deliver same day via Slack. Peg-age rule: nothing older than ~a month gets reaction framing; older references get dated-assessment framing ("Back in May, X predicted...").

## Universal ban list (transferable; client entries get added per engagement)

Core style rules: no dashes; no staccato chains; active voice; banned words "shift/gap/leap/gains/solid/practical/clicked/shifted/the result was clear:"; no vague statements; no "it's not x, it's y" or any antithesis/negation-mirror/then-now template; no question segues; no "The focus is simple."-family phrases; no "No speeches. No discussion." format; plain operational language; nothing with "actually matter".

Learned universals: no dramatized pre-framing (state the fact, the number does the flinching) · no poetic metaphor; mechanical/institutional analogies only · no wistful/confessional closers · no symmetric antithesis machines · punchline stacking = strongest AI signature (budget measured per client) · no glue sentences (every sentence carries a fact) · quarry narrative posts from real transcript sentences, never generate connective tissue · no press-release verbs (earmarked, unveiled, slated) · no abstract back-referents ("results like that") · introduce every named artifact, translate mechanisms to plain words · no positioning tropes ("sits at the intersection of") · no engineered thesis sentences (short claim, then everyday mechanism) · abstraction subjects must be able to do their verbs (money can't hire, checking can't be people) · no sweeping absolutes ("nobody is talking about") · no folksy idioms outside the client's measured casual register · reader-biography claims must hold for the whole audience · dates/temporal markers only from sources · no withheld-punchline structure (setup → beat → bare-number reveal); state the claim in sentence one and explain · category words hide the thing; concrete instances first — but verify "concrete" against the client's register (fragments for rhythm failed for one client) · no "us included" style mid-sentence self-inclusion parentheticals · conventional ≠ crafted: the client's ordinary pleasantries and repetitions are allowed; crafted language is the tell.

## Meta-lessons (why guides failed and this works — tell the client-team version honestly)

1. Guides describe voice in adjectives; every adjective maps to the same median output. Copy real sentences instead.
2. Slop is mostly a substance problem: a post anchored on a real number cannot say nothing.
3. The register discovery must be re-made per client by DIFFING drafts against their real posts sentence-by-sentence BEFORE first delivery — for one client it was "ordinary sentences, special ideas"; another founder's may differ, but there will be one, and finding it late cost four review rounds.
4. Fine-tune upgrade path: once 30–50 published, ledger-refined posts exist, a LoRA on the client's corpus becomes viable; the gates remain either way.
