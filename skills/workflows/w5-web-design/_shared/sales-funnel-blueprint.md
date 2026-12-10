# Sales funnel landing page

Use this model for a buyer who wants a specific first result and benefits from guided follow-up. A free lead response check, onboarding session, or diagnostic can lead to a separately priced implementation. If the buyer can purchase or start immediately, use the direct action appropriate to the offer. Use one primary action and choose the contact paths the operator can fulfill.

## Intake brief

Fill these into the existing Intake `project-contract.md`, `baseline.md` and `validation-map.md`, then carry the decisions into the W5 Stage 01 brief. Record sources and unknowns in the existing ICM artifacts.

| Input            | Question to answer                                                              | Speed to Lead example                                                                                                         |
| ---------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Buyer and moment | Who arrives, from where, and what are they trying to solve?                     | A home-service operator who pays for leads and misses after-hours inquiries                                                   |
| Offer            | What useful thing can the buyer get now?                                        | A free check with a response timeline, the main delay and one fix                                                             |
| Revenue          | Who pays, for what, and when?                                                   | The business can buy a quoted Vibe Rescue Sprint to install the fix                                                           |
| Proof            | What can we show, and who authorized its use?                                   | A labeled illustrative inquiry until real pilot results are available                                                         |
| Action           | What should the buyer do, and what happens immediately after?                   | Request a response check and choose a callback, booked conversation, or email                                                 |
| Fulfillment      | Who owns the next action, what hours are staffed, and what happens if it fails? | Named human owner on the pilot. After hours or missed call, offer scheduling through the buyer's chosen or authorized channel |
| Result           | What measurable result warrants expanding?                                      | Pilot target of one paid setup deposit from ten eligible opt-ins                                                              |

Lock the mode, target repo, commercial outcome, constraints and rollback in the existing ICM project contract. Scope the offer and delivery before generating UI or wiring a provider.

## Page structure

| Block                     | What the agent specifies                                                                                                         |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Hero and primary action   | Buyer, pain, concrete deliverable and one CTA.                                                                                   |
| Short demonstration       | One real or clearly labeled sample input, the action taken and the resulting benefit. A founder video is optional.               |
| Why the offer exists      | Explain what is included, what is free, and what the buyer might later pay for. Disclose any relevant partner compensation.      |
| Deliverables              | Name the things the buyer can keep, use or act on.                                                                               |
| How it works              | Say what happens after submission, who follows up, expected timing and available alternatives.                                   |
| Evidence and objections   | Use permissioned proof and answer real cost, timing and contact questions.                                                       |
| Final CTA and request     | Repeat the primary action. Collect only the details the selected path requires.                                                  |
| Confirmation and recovery | Show receipt, route, timing, expected caller or booked time where relevant. Give explicit recovery for missed or failed contact. |

The sequence comes from study of [Imperium's offer page](https://start.imperiumacquisition.com/free-ai-course-o1?cx=RbndFZJ) and its [booking fallback](https://start.imperiumacquisition.com/aimarketingcourse?el=ai-course-missed-you-text-1-miss-you). The public pages show the application, expected coach call, paid software and booking path. Exact dial timing, AI voice use, payout terms and conversion rates remain unknown. Transfer the observable mechanics into original copy, brand, implementation and proof. For new references, follow W5's design reference rules and use REA only when its evidence is needed and its runtime is available.

## ICM handoff

W5 owns design decisions and its review artifacts. The ICM workspace owns product decisions, scoped tickets, verification, release authority and operating evidence. Link the W5 outputs in the current ICM stage so later agents can resume from files. The existing stage contracts own their gates.

| ICM stage                | Funnel-specific output                                                                                                                                                                                                                                                                                                  |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Intake / Vision          | Approved buyer, offer, primary action, commercial hypothesis, journey and ownership. Begin W5 intake and reference work here.                                                                                                                                                                                           |
| Blueprint                | Put the W5 conversion contract and wireframe references in `design-contract.md`. In the product spec define form fields by route, confirmation, staffed hours and time zone, fallback, error states and owner. In the phase plan prioritize one end-to-end route with synthetic data.                                   |
| Build                    | Implement the W5 candidate in the target project's established stack. Use the existing CRM, calendar and hosting where suitable. For live capture validate server-side, use idempotency or equivalent deduplication, persist request and contact preferences before follow-up, and keep secrets server-side.            |
| Verify / Council / Judge | Capture real mobile and desktop renders and test success, errors, duplicate submission, callback, booking, email, after-hours handling and opt-out as applicable. Review the exact candidate via the existing W5 Gauntlet and ICM gates.                                                                                |
| Ship / Operate           | Use the target project's approved deploy path. After authorized release verify the live CTA, test lead receipt, assigned owner and fallback using a synthetic lead. Record revision, production URL, result and rollback. Measure eligible opt-ins, time to first attempt, held calls, paid deposits and cost to serve. |

Pilot with a staffed human callback before deciding on voice automation. If a project goes on to use an approved AI callback, explicitly define disclosure, applicable consent, permitted call windows, limited qualification data, and escalation to a human. Record the manual queue and disable-switch path in the rollback artifact so intake can continue after disabling automation.
