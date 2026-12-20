---
name: cartapress-menu-design
description: Vibe Engineering restaurant menu design skill powered by CartaPress Studio (executiveusa/cartapress-studio). Handles photo/text menu intake, typo and price-discrepancy auditing across dine-in and delivery platforms, original print-proof SVG/PDF and portable digital HTML menu generation, and client approval fingerprinting under V.I.B.E. truth and ownership laws.
license: MIT
metadata:
  version: "1.0.0"
  sourceRepo: "https://github.com/executiveusa/cartapress-studio"
  tags: "Vibe Engineering, CartaPress, restaurant, menu design, print proof, hospitality, MACS Reset"
---

# CartaPress Menu Design — Vibe Engineering Skill

Govern independent restaurant menu design under **V.I.B.E. (Verify It Before Everything)** using **CartaPress Studio** (`executiveusa/cartapress-studio`).

This skill fits inside the **MACS Digital Reset** lane (finite, high-craft deliverables for non-technical founders — zero ongoing marketing retainer pressure).

## Non-Negotiable Truth & Rights Rules

1. **Preserve authoritative prices & facts:** Never silently round, convert, invent, or guess prices, allergens, dietary claims, or food-safety advisories (e.g., raw/undercooked meat disclaimers).
2. **Audit before designing:** Whenever the client supplies photos of an existing laminated menu, Canva draft, or delivery-app screenshots (Uber Eats / DoorDash), produce a **Proofreading & Price Reconciliation Table** flagging:
   - Spelling/grammar errors (including embarrassing typos)
   - Leftover template placeholders (e.g., `www.reallygreatsite.com`, unrelated template dishes)
   - Dine-in vs. draft vs. delivery price discrepancies
   - Missing or conflicting business names / hours
3. **Attribution & originality:** Distinguish third-party visual references (CartaPress's 190 credited references) from original production assets. Never copy or redistribute reference artwork.
4. **Honest print claims:** Exported PDFs are **RGB print proofs** (with 3mm bleed and crop marks), *not* certified ICC-managed CMYK press files. State this clearly on every handoff.
5. **Approval gate:** Never mark a menu final or send to a printer without recorded client sign-off bound to the exact preview SHA-256 fingerprint.

## Lifecycle Mapping (`INTENT → SPEC → PLAN → BUILD → PROOF → SHIP`)

### 1. Intake & Audit (`INTENT` / `SPEC`)
Collect from the restaurant owner or supplied photos/screenshots:
- Exact restaurant display name, tagline/subtitle, address, phone, and website/QR URL (if owned).
- Authoritative menu sections, dish names, descriptions, prices, currency, and mandatory advisories (e.g., raw meat advisory).
- Target paper size (`Letter` or `A4`) and CartaPress style direction (`editorial`, `modern`, `cantina`, `botanical`, `noir`).
- Run the **Proofreading & Price Reconciliation Audit** and flag all conflicts explicitly for owner sign-off.

### 2. Generate Draft Proof (`BUILD`)
When an authorized CartaPress MCP is connected, create and validate a private draft, then call `cartapress_preview` and save its exact fingerprint. An edit requires validation and a new preview. Stop for the client's explicit approval of every price and the exact visual proof, and for the separate operator-signed approval record required by the engine. Call `cartapress_approve` only with that actual evidence, then `cartapress_export` only for the approved revision. Do not manufacture approval, call a printer, book a print order, or install a connector as part of a draft.

When running offline against a local clone of `executiveusa/cartapress-studio`:
1. Validate the brief with `validateBrief(brief)` from `src/lib/menu.mjs`.
2. Generate vector SVG pages with `buildSVG(brief, pageIndex)` and `svgPageCount(brief)` from `src/lib/svg.mjs`.
3. Generate the portable searchable HTML menu with `buildDigitalHtml(brief)` from `src/lib/digital.mjs`.
4. Generate the RGB print proof PDF via `src/lib/print.mjs` / `src/lib/pdf-payload.mjs` (or Chromium print-to-PDF on the exact rendered SVG/HTML).
5. Record the content fingerprint in the private draft. Offline output is still a draft; it cannot stand in for client proof or the engine approval.

### 3. Visual & Content Verification (`PROOF`)
- Render every SVG page to PNG and inspect visually for:
  - Zero clipped or overlapping text
  - Balanced column rhythm and readable hierarchy (prices tabular-aligned, descriptions crisp)
  - Mandatory advisories and footer within print safe area (`<= 120` chars)
  - Zero leftover placeholder copy or unverified dietary claims
- Verify the digital HTML export at desktop (`1440px`) and mobile (`390px`) with zero horizontal overflow.

### 4. Owner Handoff (`SHIP`)
Deliver a clean folder containing:
- `menu-brief.json` (editable source of truth)
- `menu-page-*.svg` (editable vector source)
- `menu-proof.pdf` (RGB print proof — requires printer preflight before press)
- `menu-digital.html` (portable searchable digital menu)
- `MENU-AUDIT.md` (typo fixes applied, price discrepancies requiring owner confirmation, and sign-off checklist)

## Canonical Source
- Engine & MCP: `https://github.com/executiveusa/cartapress-studio`
- House Governance: `https://github.com/executiveusa/vibe-engineering`
