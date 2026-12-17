---
name: transcript-to-written
description: >-
  Use for "turn this call into a blog post", "newsletter from this episode", "LinkedIn text post from the transcript", "write a recap". Long-form from platform_get_transcript, quotes verbatim with timestamps. Clip copy is social-asset-pack.
---

# Transcript to Written

Long-form writing from a recording: a newsletter issue, a blog post, a LinkedIn text post, or an internal recap. Every quote is verbatim and carries the recording name and timestamp, paraphrase is labeled as paraphrase, and no number appears that nobody said. The draft goes to `content-quality-gates` before anyone treats it as finished.

## When to use
- A call, interview or episode holds an argument worth writing up
- Someone wants the newsletter or blog version of an episode
- The team needs a written recap of a call they missed
- Not for copy that rides on a clip (`social-asset-pack`), a customer case study (`customer-interview-engine`), or show notes and chapters (`podcast-show-notes-and-chapters`)

## Inputs
- `workspace/episodes/SLUG/`, created with `../riverside-skills/scripts/new-recording SLUG`. An exact source-to-episode clearance record is required; external drafts also need `canonical.md` filled in
- From the user: the format, the audience (internal or external), the angle, a target length, and the path to their voice or style file if they have one
- Recordings stored in other tools are out of reach here. Upload them in the Riverside app. `research-call-mining` covers transcript exports
- Script paths are relative to this skill's base directory. The workspace is `./workspace` unless `RIVERSIDE_WORKSPACE` is set

## Workflow

1. **Pin the format and the audience.** Newsletter issue, blog post, LinkedIn text post, or internal recap, and internal or external. If the text will be posted with a clip, STOP and route to `social-asset-pack`.
2. **Verify clearance before reading.** Use only recording and edit metadata, local episode identifiers, or explicit user confirmation of the exact recording/take to match the source to its episode clearance record. If the exact match or intended audience is unknown, STOP and ask; confirming a recording is not approving its use.
   - Internal recap: run `../riverside-skills/scripts/clearance-check SLUG internal`.
   - External draft: run `../riverside-skills/scripts/clearance-check SLUG public`, even if it may only use the user's own words. A confirmed sole speaker can use the existing self-approval fields in the clearance template; do not infer sole-speaker status by inspecting a transcript.
   - Missing record, unavailable check, or any non-zero exit: STOP before accessing, searching, importing, or showing any transcript content, including excerpts and sample lines. Report the reason without quoting recording content. The owner records clearance; this skill never edits `clearance.md` to make the check pass. On success, honor the restrictions throughout.
3. **Read the authorized source.**
   - `canonical.md` has `edit_id` and `revision`: read `editing_read_aligned_transcript` on that edit with `revision` set to the declared one. Timestamps are on the canonical cut's playable timeline, which is what readers can play. `built_from` = `edit_id@revision`.
   - No canonical cut, internal draft: `platform_get_transcript` with the recording's `sessionId` only when it uniquely identifies the cleared take. If it can resolve to a sibling take, STOP and use an explicitly pinned canonical edit instead. It returns prose with one `Speaker (m:s.mmm)` stamp per sentence, timed from the start of the session. Minutes and seconds are not zero-padded: `1:5.000` is 1:05. A speaker with no session offset is timed from their own track start, so their times do not line up with anyone else's, so say so beside any quote from them. `built_from` = `recording:RECORDING_ID`, which `stale-check` flags once a canonical cut is declared.
   - No canonical cut, external draft: STOP. Declare the cut first: list edits with `platform_get_project` and ask which is canonical, or create one with `editing_create_edit_from_recording`. On `FAILED_PRECONDITION` use `platform_list_edits`, and if no edit exists, ask the user to create one in Riverside. An editor may have cut material on purpose, a guest's request included, and reader-facing timestamps must match the published cut, because cuts shift time.
4. **Identify the speakers without quoting them.** Use speaker labels only and ask which label belongs to the user and which roles apply. Never infer a customer's name or company from context. If the source, participants, restrictions, or intended audience no longer match the approval, STOP before displaying or drafting from the transcript and recheck clearance.
5. **Load the voice.** Ask for the path to the user's voice or style file. Read it where it lives at draft time. Never paste a copy into this skill or the workspace: skills point at knowledge files and do not carry copies of them. With no file, write plain, direct and short.
6. **Build the quote bank before the draft.** Pull every line the piece might use into a list with:
   - the verbatim text, and the speaker's role
   - the recording name and timestamp
   - the clock: `edit` for the canonical timeline, `rec` for session time

   Then compare each quote verbatim at its timestamp against the already-authorized transcript for this exact revision or uniquely identified take. If a line does not match, correct it or relabel it as paraphrase. Never use a workspace-wide transcript search to verify it.
7. **Hold the numbers.** Every number in the draft traces to a quote-bank line or to a source the user supplied, cited. No rounding, no totals the speaker did not state, no invented outcome. A number a customer or guest said aloud is marked `confirm with customer` until it is confirmed in writing.
8. **Draft to the format.**

   | Format | Shape |
   |---|---|
   | Newsletter issue | Subject line options, the hook, the argument carried by the speaker's own words, what the reader does with it |
   | Blog post | Title, sections that each make one claim, quotes as the evidence, timestamps pointing at the published cut where one exists |
   | LinkedIn text post | Hook inside the first ~140 characters (all that shows before "see more"), 3,000 characters at most. `social_upload_create` needs a clip or an edit, so a text-only post goes up on LinkedIn by hand |
   | Internal recap | Marked internal at the top. What was said, decisions, open questions, next steps with owners |

   Paraphrase carries `(paraphrase)` next to it. Attribution follows the clearance restrictions: first name only, role only, or no company, as ruled.
9. **Write the file and log it.** `workspace/episodes/SLUG/assets/written-FORMAT-YYYY-MM-DD.md`: the draft, then the Sources section in the shape under Output, then open flags. Add a `publish-log.md` row: date, `written FORMAT: TITLE`, `built_from` from step 3, destination (newsletter, blog, LinkedIn by hand, internal), reference = the file path, state `draft`.
10. **Hand to `content-quality-gates`.** It judges, and this skill revises only what the verdict names.
    - After a pass and the user's sign-off, set the row to `approved`.
    - An open `confirm with customer` flag keeps it at `draft`.
    - This skill publishes nothing, and nothing it writes goes through `social_upload_create`.

## Riverside tools

| Step | Tool | Note |
|---|---|---|
| 3 | `editing_read_aligned_transcript` | Canonical edit at the declared revision. Timestamps on the published timeline |
| 3 | `platform_get_transcript` | Internal drafts with no canonical cut. Session time, minutes and seconds unpadded |
| 2–3 | `platform_get_project` · `editing_create_edit_from_recording` · `platform_list_edits` | Declaring a canonical cut. Fall back to `platform_list_edits` on `FAILED_PRECONDITION` |
| 6 | Authorized transcript from step 3 | Verify quotes in the same cleared source and timeline; no cross-recording search |

## Output
- Writes: `workspace/episodes/SLUG/assets/written-FORMAT-YYYY-MM-DD.md` with the draft, its Sources section and open flags. One `publish-log.md` row
- Shows: the draft, the quote bank with each quote's verification result, every `confirm with customer` flag, and any restriction that changed the copy

Sources section, one entry per quote:

```
Q3  "VERBATIM QUOTE"
    SPEAKER ROLE · RECORDING NAME · 14:02 (edit) · exact match: yes
Q4  (paraphrase) SUMMARY OF WHAT WAS SAID
    SPEAKER ROLE · RECORDING NAME · 1:05:31 (rec)
Flag: Q3 contains a spoken number, confirm with customer
```

## Rules & quality bar
- **Clearance runs before transcript access,** including for internal-only work. A non-zero exit stops the workflow
- **Every quote is verbatim** with recording name, timestamp and clock, and passed the exact-match check. Anything else is labeled paraphrase
- **No invented numbers,** quotes, outcomes or recordings. Spoken customer numbers stay flagged until confirmed in writing
- **External drafts cite the canonical cut,** never raw material an editor removed
- **Read the voice file by path**
- **Nothing is approved until `content-quality-gates` passes it** and the user signs off

## Related skills
- Requires: `riverside-skills` for the scripts and templates
- Feeds: `content-quality-gates`
- Pairs with: `social-asset-pack` when the piece gets a clip, and `research-call-mining` for themes across many calls
- Boundary: `customer-interview-engine` owns case studies, and `podcast-show-notes-and-chapters` owns show notes
- See also: `docs/riverside-mcp.md`
