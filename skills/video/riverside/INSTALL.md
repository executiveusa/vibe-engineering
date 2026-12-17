# Install

## Before you start

- **Claude Code**, installed and signed in.
- **A Riverside Grow, Webinar, or Business plan.** That's where the MCP is included. Your
  Riverside role needs to be owner, admin, director, or editor.
- **ffmpeg** (optional). Only the podcast skills use it, to prep the audio file for your host and
  to grab a frame for a thumbnail. On a Mac: `brew install ffmpeg`.

## 1. Connect the Riverside MCP

```bash
claude mcp add --transport http --scope user riverside https://mcp.riverside.com/mcp
```

Open Claude Code, run `/mcp`, choose **riverside**, and sign in to Riverside when the browser
opens. That sign-in is the authorization step, and it's the easiest one to skip without noticing.

`--scope user` makes Riverside available in every folder. Without it, the connection only works
in the folder where you ran the command.

To publish or schedule posts, connect your social accounts (YouTube, TikTok, Instagram,
Facebook, LinkedIn, and X) in the Riverside dashboard first.

## 2. Use the reviewed Vibe Engineering bundle

Use the version under `skills/video/riverside/` in this Vibe Engineering checkout. Its upstream revision and license are recorded in [PROVENANCE.md](PROVENANCE.md); do not replace it with a moving upstream checkout. Start with [the router](skills/riverside-skills/SKILL.md). In a standalone Claude Code workspace, load that same vendored router and keep the bundle's relative paths intact.

Review [the permission template](templates/claude-settings.json) and, only with the user's explicit approval, merge its applicable `permissions.ask` entries into the intended Claude Code settings without overwriting existing rules. Verify all six prompts for the actual server prefix and rule out any bypass. The template is not enabled by default. If the gate cannot be verified, stay read-only and draft locally. Keep recordings, transcripts and clearance evidence in an ignored workspace or outside Git.

## 3. Verify

Ask Claude:

```
List my five most recent Riverside recordings with their dates.
```

If your recordings come back, you're connected. If Claude says it doesn't have a Riverside tool,
run `/mcp` again, because the sign-in didn't finish.

Then run `Check my Riverside setup.` for the full check, which covers the connection, the approval
gate, the workspace, and ffmpeg.

## If you named the server something else

The approval gate matches tools by name, and the name includes the server:
`mcp__riverside__social_upload_create` if you ran the command above,
`mcp__claude_ai_Riverside__social_upload_create` if you connected through the Riverside
connector on claude.ai. Both are already in the list. If you chose a different server name, edit
all six entries for the active prefix in the intended settings, then rerun the gate check.

## Update or remove

Use a reviewed Vibe Engineering release to update the bundle. To stop using it, disable the skill in your client or disconnect Riverside with `claude mcp remove riverside`. Keep the project workspace and originals unless the owner separately authorizes removal.
