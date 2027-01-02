---
name: interface
description: Decide what kind of interface an app, site or feature should have before any wireframe. Less interface, chat first, only what gets the job done. Picks between no interface, a message thread, a chat app, tap-to-answer cards, one public page or a full screen.
---

# Interface

Given an app, decide what interface it should have. The answer may be none.

**Less interface. Chat first. Only what gets the job done.**

A messaging-only assistant with no screens of its own can be a very good product. Start there and add interface only for a reason you can name.

## Before choosing

Write one row per job the user came to do:

| Job (verb) | Who, where, how often | Answers known ahead? | Must they see or compare? | What if it goes wrong? |
| ---------- | --------------------- | -------------------- | ------------------------- | ---------------------- |

Use what the owner and the product evidence say. Mark unknowns. Do not design for jobs nobody has.

## Choose, per job

Stop at the first rung that does the job.

1. **No interface.** A trigger is enough and there is nothing to decide. Run it in the background. Leave a short receipt and a way to undo.
2. **A thread they already use** (text, WhatsApp, email, Slack). Occasional requests said in the person's own words. Build no screens. Check consent and platform rules before sending anything.
3. **Tap-to-answer cards**, in a thread or on a page. The answers are a small known set. Show the choices, two to six questions, result right away. Example: a retaining-wall picker that asks height and slope, takes a size, then says whether a permit is likely and gives a sourced price range.
4. **Chat app.** The conversation is the product: open requests, follow-ups, files, history. Use the Zola reference below.
5. **One public page.** A stranger needs to read, trust and act, or search engines need the text. Facts and one main action in plain sight. Never hide a phone number or price behind a chat box.
6. **Full screen.** Only when at least one is true: comparing many items across several traits; direct manipulation (editing, map, timeline, canvas); watching changing state at a glance; bulk actions; a risky decision that needs everything visible at once.

Chat first is the default for apps. Public pages and real comparison or editing work are the named exceptions. One product can mix rungs; name the primary one.

Chat first is not chat only. Picking is easier than inventing a prompt, so show starting choices and buttons for known answers. Confirm before anything spends money, sends to another person or deletes. Keep a way to reach a human where the product serves the public.

## Cut

Every control, panel and picture names the job it serves. No job, remove it. Accessibility, error and recovery states, undo, consent and privacy notices are never the thing you cut.

## Taste

- A point of view beats decoration. Say what this product believes and let that choose what is on screen.
- Every brand gets its own short rulebook before building: colors, type, shapes, voice, density, images, accessibility and claims it may not make. Follow [preserve-standards-forget-style](../preserve-standards-forget-style/SKILL.md).
- No default template. That includes the reference below: borrow how it behaves, not how it looks.
- Plain words. Labels say what happens next.

## Three checks

Answer each yes or no, with evidence.

1. Can a visitor get their answer without typing? For open-ended chat, can they start with one tap?
2. Could this interface belong to anyone else? It should not.
3. If software or AI did something, can a person see it and undo it? If it cannot be undone, did it ask first?

A pass is yes, no, yes (or it asked first).

## Chat reference: Zola

[ibelick/zola](https://github.com/ibelick/zola), Apache-2.0, an open-source chat interface for many models. Studied at commit [`a1390f0`](https://github.com/ibelick/zola/tree/a1390f0f75481ae94a01d06d197e5e7bd83414f4) (December 2025). Nothing from it is copied or installed here.

Worth studying: one composer as the center of the screen, starter suggestions on the empty state, a stop button while it answers, copy and retry on replies, history kept out of the way.

Check its license, dependencies and upkeep again before reusing code. Reuse needs its own review.

## Output

`interface-decision.md`: the job table, the rung for each job and why, what was removed, the three checks and open questions. The approver reads it before the wireframe starts. Someone other than the author checks it.

This skill decides and recommends. It does not install, publish, message or spend.
