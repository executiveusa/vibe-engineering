---
name: sample-lookup
description: Look up what a song samples and what samples it, and build a rights checklist for a DJ mix, mixtape or sample-based track, through a local MCP server on MusicBrainz and Discogs. Use when the owner asks "what does this track sample", "who sampled this", "can I put this in my mixtape", or wants a clearance list for a set. Read PROVENANCE.md first; WhoSampled is used only through licensed access.
---

# sample-lookup

A zero-dependency MCP server (Node 22+) with four tools:

| Tool               | What it does                                                                                                                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search_track`     | Find a track by title and artist across enabled sources. Returns ids.                                                                                                                                           |
| `get_samples`      | What a track samples, and what sampled it, from documented relationships.                                                                                                                                       |
| `rights_checklist` | Per-track clearance list for a use (`free_mixtape`, `online_dj_mix`, `live_set`, `commercial_release`), with likely master and publishing owners from release credits. Flags remixes and bootlegs as high risk. |
| `list_sources`     | Which sources are on, why any are off, and the attribution each needs.                                                                                                                                          |

## Run it

```bash
node skills/music/sample-lookup/server.mjs
```

MCP client config:

```json
{
  "mcpServers": {
    "sample-lookup": {
      "command": "node",
      "args": ["skills/music/sample-lookup/server.mjs"],
      "env": {
        "DISCOGS_TOKEN": "from the vault, never committed",
        "SAMPLE_LOOKUP_CONTACT": "https://your-site-or-email"
      }
    }
  }
}
```

- MusicBrainz needs no key. It allows about one request per second per IP; the server queues and backs off on 503. Shared cloud IPs are often refused, so run it on your own machine or server.
- Discogs needs a free personal token (`DISCOGS_TOKEN`) for search. Without it, owner credits are skipped and the checklist says so.
- WhoSampled is off by default. See "Adding WhoSampled" below.

## Adapter interface

Each source is an adapter object in `adapters/`. Tools only talk to adapters, so a new source is one file:

```js
{
  id, label, enabled, disabledReason?, attribution?,
  searchTrack?({ artist, title, limit }) -> Track[],
  getSampleRelations?({ id }) -> { track, samples: Relation[], sampledBy: Relation[] },
  getRightsHolders?({ artist, title }) -> { masterOwners, publishers, labels, url, ... },
}
```

Pass the list to `createServer(adapters)` in `server.mjs`.

## Adding WhoSampled

Only with WhoSampled's written permission (their terms forbid scraping and AI use without it). When you have a licensed feed or API, write a small client with `searchTrack`, `getSampleRelations` and a `license` note, then pass it to `createWhoSampledLicensedAdapter({ client })` in `defaultAdapters()`. Do not add page fetching of whosampled.com; the tests fail if a whosampled.com URL appears in the adapters.

## How to read results

- "No samples found" means none are documented in the source, not that there are none.
- Owners come from release credits ((P) line, "Published By"). Catalogs change hands: confirm with the label, the PRO repertoire databases (ASCAP, BMI) and the MLC before relying on them.
- The checklist is a research aid, not legal advice.

## Guardrails

- Show "Data provided by Discogs" with a link next to any Discogs data you display, and do not store Discogs data longer than needed.
- Keep `DISCOGS_TOKEN` in the vault or local env. Never commit it.
- Tests: `node --test tests/sample-lookup.test.mjs` (offline fixtures, no network).
