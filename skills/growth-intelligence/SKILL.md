---
name: growth-intelligence
description: "Prepare evidence-led, tenant-scoped marketing experiments and an approval-ready recommendation package for an existing client or business."
license: MIT
metadata:
  version: "0.2.0"
  activation: "on-demand"
---

# Growth Intelligence

This is a planning/proof specialist in the existing W1 Intake to Spec lane, not a new scheduler, marketing dashboard, provider or approval authority. It extends [Contagious Campaign Director](../contagious-campaign-director/SKILL.md); use that established campaign framework for creative strategy. Read [provenance](PROVENANCE.md) before consulting the original external methods. Do not install or run their hosted deployment automatically.

## Cold entry

Apply the project AGENTS.md → ICMR.yaml → CONTEXT.md and approved House pin; identify the existing Bead, current stage, client tenant, actual authorized worker and isolated workspace. Resolve current business context and the approved CRM/data owner; use the authorized runtime's task/run ID. **User-supplied IDs, fixture memberships, or a bot's own claims never prove real authentication or authorization.** The existing operator and policy gateway must resolve identity/assignment from trusted storage. Notion is a brief/decision record, not a runtime queue. One native mission, one owning lane, one receipt.

## Seven-step loop

1. **Define one market and buyer.** Use approved sales-call and CRM facts, customer pain or desired outcome, and a fresh attributable reason to act. Label hypotheses and gaps. Rank company fit separately from buying signals; use one company domain per tenant, preserve dated source facts, deduplicate, exclude current customers/open deals, opt-outs and ineligible records. Query existing data before enrichment; never buy or scrape data by default.
2. **Select three different angles.** Connect each proposal to a real signal and approved product fact, not a model's unsupported claim. Keep an approved taste/creative reference set per client; learn from approval/rejection reasons and from observed conversion results. Never leak one client's data or brand into another.
3. **Prepare assets.** Select one measured destination and outcome. Use Buffer Blaster's existing tenant-scoped experiment/creative brief and Meta/TikTok adapters where verified; use BARS and the existing media lane when appropriate. Store proposed asset/variant identifiers, UTM keys, tracked conversion definition and proof against the exact candidate. For Google, keep negative-keyword proposals offline until an authorized official adapter is verified; LinkedIn remains unavailable in this slice. Do not create a competing application.
4. **Review package.** One exact-content and scope-bound decision card: account, offer, claims, copy/assets, destination, conversion, media cap, retry/stop-loss rules, expiry and reviewer. Independent reviewer cannot be the builder. Preserve separate owner authority for spending, publishing, ad account mutations and outreach; a plan review is not launch approval. Drafts only until the real policy gateway verifies scope.
5. **Measure.** Reconcile trusted ad performance with qualified leads, accepted deals and settled receipts, with dated source provenance and currency. A click or deal does not become revenue; unknown/stale data is not zero. Stable event and payment identifiers prevent duplicate counting. Treat refunds or adjustments as separate reconciled facts; do not automate net-revenue claims from this prototype.
6. **Recommend, never apply.** Require current observations, adequate sampling, conservative grace and cost rules, conversion protection, and per-run limits. A negative candidate requires explicit irrelevant intent, protects converting, brand and high-intent terms and starts with exact-match only. Draft recommendations and review, never arm ad writes. Do not blindly copy the public reference's thresholds or claim that all platforms behave alike.
7. **Return proof.** Use the existing approved execution lane and stable task ID. Record actor and tenant, candidate digest, authorized artifact scope, factual outcomes, actual cost, source freshness, blocked actions, rollback and next owner. No new orchestration or ledger; update the current record. Follow House W3 proof and independent Judge before release.

## Conversion intent → creative → campaign budget → revenue

Design messages for distinct intent hypotheses, not claimed mind-reading. Discovery: demonstrate a problem or desired outcome; consideration: educational proof, comparison or approved case study; decision: an honest offer and quote/booking action. Later retention is a separate, consent-aware route for existing customers, excluded from acquisition. Treat browsing, content engagement or pricing-page visits as interest only; a submitted quote or booking request is explicit intent, a qualified lead requires verified business criteria, an accepted deal is not settled money, and a settled payment is a distinct receipt. Unknown intent stays unknown. Use tenant-scoped approved first-party events with source/time; aggregate reporting by default. Do not form audiences from sensitive personal data or infer protected/sensitive traits.

In Meta, Andromeda retrieves eligible candidates and later ranking/auction stages select delivery. Native Advantage+ campaign budget (formerly CBO) allocates a single campaign budget across eligible ad sets; it does not reveal an individual's journey stage or guarantee a linear sequence. Use genuine creative diversity and a simple account structure when volume is small; do not force one ad set per funnel stage or assume equal budget shares. Use the same meaningful conversion definition across comparable variants, verify the provider's supported event and attribution window, respect consent/opt-outs, and reconcile ad signals with qualified leads, bookings and settled revenue. A platform zero with positive CRM evidence requires a hold for reconciliation, not automatic pausing. Distinguish planned ceiling, observed spend, lag and true available budget; recommendations cannot increase spend. Buffer Blaster owns the experiment/budget cap and signed execution; Growth Intelligence drafts only. Report stage-tagged creatives and outcomes, comparisons, spend evidence, attribution uncertainty, next test and exceptions within the existing client reporting view. No new provider actuator or budget mutation.

## Fixture-only runnable slice

```bash
node skills/growth-intelligence/proof.mjs
node --test tests/growth-intelligence.test.mjs
```

In an installed project, run `node .vibe/skills/growth-intelligence/proof.mjs`; the test suite remains in the House source.

The demonstration generates a synthetic scoped three-angle acquisition-journey and hypothetical native-CBO review package, pause/negative recommendations, deduplicated attribution and a second synthetic reviewer receipt bound to that exact digest. It invokes no network, provider, model, ad account, queue, authentication, payment or filesystem writer. The claimed synthetic reviewer is **not** an independent House Judge. The output remains HOLD_LIVE even when the fixture review succeeds.

The evaluator accepts only fixture mode and zero actual budget, a test-domain account and test landing URL; actor/client/sandbox are scoped, existing customers/open deals/opt-outs excluded, stale signals rejected, stale/young/under-sampled/converting ads not proposed, and exact negative terms checked against protected terms and converting/unknown queries. First slice uses 14-day minimum grace and per-ad zero-conversion 2× CAC as a conservative illustrative rule, not a live account policy. Cross-campaign concept thresholds, real impression ingestion, cancellation/refund reconciliation, attribution across sources, durable processing, genuine permission enforcement, and all provider mutations are **not implemented**. Do not expose this evaluator directly as an authenticated or production endpoint.

## Adoption rule

Use one real marketing offer and an authorized single-client read-only adapter before expanding. Prove consent, tenant boundaries, assignment, duplicate/restart behavior, fresh live read accuracy and actual qualified conversion receipt before permitting any automation to modify a platform. Where a source or permission is absent, produce HOLD and continue safe work. Do not silently enable recurring spend, outreach or publish. See [provenance](PROVENANCE.md).
