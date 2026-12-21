# Social Drops — portable visual reference

## Decision and scope
MODE: brownfield; design reference and integration specification only.
OUTCOME: one reusable campaign experience with three independently useful posts per week.
TARGET: Vibe Engineering Client Zero first; any tenant via its own data and assets.
CONSTRAINTS: no new scheduler, orchestrator or parallel method; no private/client images in this public repository; no publishing, sending, paid render, data collection or deployment.
PROOF: preserved historical structure and tokens; browser/visual comparison and independent review required before adoption.
COMMERCIAL VALUE: reusable monthly campaign service supporting Vibe Audit/Rescue/Sovereign Launch/MAXX Operations; UJIMA delivers Groundwork for nonprofits.
OWNER/AUTHORITY: owner governs release; studio and client approve exact campaign; fiscal sponsor approval when required.
ROLLBACK: remove this isolated reference package and route; no change to live services.

## Walk
Open index.html in a browser; use the three native details/summary chapters. The three SVG assets are deliberately labeled neutral placeholders. This is not an editable Webflow export or a live lead form.

The source is executiveusa/social-media-template at 3b55a1712ad6732b80de83a43f75265d6ee98114: original index.html and styles.css. The historical extraction was from Copy of Social Template / ASC3ND Interactive Campaign Test. It is not a newly verified export of the user's current Designer site. Source parity claims are limited to that recovered reference. Replaced client copy, original Google Drive URLs and image content with a neutral Client Zero example. CSS structure, colors and responsive rules retained; no current Webflow screenshot comparison or behavior certification. The owner confirmed reuse of these historical design assets for this repository reference. Each real campaign still needs rights and consent for its own assets, audience and destination.

## Components
Navigation; split hero; editorial headline; phone frame; WED badge; 4:5 cover; reversed three-column weekly grid; three expandable chapters (Belief/Story/Action); sales and recruiting use cards; CTA; footer. Responsive thresholds 991/767/479px. Each post stands alone; never slice a puzzle image.

## Agent inputs (tenant-owned)
The agent receives an explicit asset-root link, organization/client ID, objective, locale/timezone, offer, approved destination, brand tokens, source/evidence list, rights and consent ledger, channel IDs, budget/authority policy and desired 1–3 monthly cycles. Resolve source files by ID/hash; missing assets become capture tasks, never invented proof. Use existing Social Drops asset/campaign schemas, not a duplicate database. Campaign input example is illustrative and disabled.

## Execution
Reuse Social Drops ICM stages:
01_intake → 02_strategy → 03_create → 04_adapt → 05_review → 06_schedule → 07_publish → 08_measure.
For each four-week cycle generate 12 feed posts: Monday Learn (Belief), Wednesday See (Story/Reel), Friday Experience (Action). After Friday, the Instagram row appears Friday | Wednesday | Monday. Repeat four-week cycles for longer campaigns; reconcile actual calendar dates, holidays, timezones and grid before scheduling. No promise that four weeks equals a calendar month.

1. Use POST /api/v1/strategy in the canonical engine to plan the four questions; derive exact shot list, captions, asset IDs, and CTA. Use the existing client identity and claims/evidence rather than copying examples.
2. Use Vibe skills/video/cinematic-video-studio/SKILL.md and the approved editing pipeline for footage inventory, transcript, storyboard, real footage, motion typography, subtitles, vertical export, and contact-sheet QA. Produce 4 Reels plus 8 static/carousel concepts per cycle; optional Stories, short cutdowns, LinkedIn and Facebook variants. Missing rights/consent blocks the item. No fake documentary humans or fabricated impact. No paid generation without approval.
3. Render a private interactive Drop using this layout, brand-specific assets, accessible copy, and one owned, approved destination. The sample has no backend. Lead-capture implementation must reuse the client's existing form/CRM (with consent, minimal fields, privacy notice, spam controls and export). For nonprofits route donations to the approved fiscal sponsor checkout; no personal payment routes.
4. Use existing /api/v1/validate and /api/v1/adapt. Produce a preview of the whole cycle, exact posts/variants, video covers, schedule, URLs, accessibility and rights evidence. Bind a canonical digest of each artifact and a monthly manifest to studio/client approvals, each approving the exact channels and dates. Changes invalidate affected approvals; additional months need their own approval. Sponsor approval applies to fundraising. Browser preview has no publish authority.
5. Only after approved and independently reviewed integration enforcement, verify /api/v1/integrations and require explicit integration IDs. Before each Instagram feed post compare current 12-item grid/pins with manifest. Call /api/v1/schedule only for approved exact records. Use Postiz as the sole scheduler. Record provider IDs and receipts; reconcile retries to prevent duplicate publication. Fail closed on missing approval, consent, media, identity, mismatched digest or changed grid.
6. Verify live post, cover, links and correct audience. Capture approved attribution IDs/UTMs, qualified inquiries, bookings, and actual receipts/donations where lawful. Use /api/v1/analytics plus destination/CRM evidence; no fabricated conversions. Pause scheduled items and record rollback on incident. Use results to plan next month.

## Current implementation gap
The inspected Social Drops adapter supports authenticated scheduling and requires approved=true, approvedBy and approvedAt. This alone does not mechanically prove the exact artifact hash, client/studio authority, replay prevention, or grid preflight. Do not turn on autonomous scheduling until these gates are enforced and tested in the canonical engine. Its existing strategy generator supports four questions and 12 posts; longer cycles are a composition, not verified native 90-day automation. No live Postiz account, lead form, media render or campaign conversion was tested for this reference.

## Acceptance and handoff
- Walk: a cold agent can find source, assets, next stage, owner, expected artifact and gate from this readme plus canonical engine AGENTS.md and icm/CONTEXT.md.
- Native checks: Vibe ICMR and check suite; Social Drops npm run verify; historical parity test on its pinned original revision, not current dashboard HTML.
- Browser evidence: compare original Designer source with pinned extraction at desktop/tablet/mobile; test keyboard, details, reduced motion, layout, contrast, links; independent critic.
- Pilot: Client Zero one four-week batch, then repeatable nonprofit campaign via UJIMA/Groundwork. No tenant-specific facts enter shared defaults. One workflow, one execution engine, one Postiz instance.
- Release HOLD until applicable checks, rights, independent review and owner approval are recorded.
