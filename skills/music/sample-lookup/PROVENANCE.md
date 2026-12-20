# Provenance and source terms

Written for this repository on 2026-12-20. No third-party code is vendored. Terms were read on 2026-12-20; re-check before any commercial launch.

## WhoSampled (not used without a license)

- Terms and Conditions, https://www.whosampled.com/terms/: without WhoSampled's prior express written permission, no robot, spider, scraper or data-mining tool may retrieve or index content, and content may not be used for machine learning or as input to AI systems.
- robots.txt allows general crawling of most pages but sets `ai-train=no`, blocks AI crawlers including ClaudeBot and anthropic-ai, and disallows `/search/` and `/ajax/`.
- No public API was found. WhoSampled has licensed its data to partners in the past; access would need a direct deal.
- Result: this skill has no WhoSampled scraper. `adapters/whosampled-licensed.mjs` is a disabled slot for a licensed client.

## MusicBrainz (used)

- Core data, including recordings and relationships, is CC0.
- API rules: identify the app and a contact in the User-Agent; about 1 request per second per IP; no scheduled bulk pulls. https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting
- Heavy commercial use of the live API should go through a MetaBrainz supporter plan or a local mirror.

## Discogs (used, token required)

- API Terms of Use, https://support.discogs.com/hc/en-us/articles/360009334593: release titles, notes, credits, labels and companies are CC0 data. Commercial use is generally allowed, but reselling access or charging for features Discogs gives free needs their permission.
- Show "Data provided by Discogs" with a link next to the data, and the non-affiliation notice in docs (in `adapters/discogs.mjs` attribution). Do not show data more than six hours stale or store it longer than needed.

This application uses the Discogs API but is not affiliated with, sponsored or endorsed by Discogs. Discogs is a trademark of Zink Media, LLC.

## Fixtures

`fixtures/` holds trimmed response shapes for offline tests. The MusicBrainz search fixture comes from a real 2026-12-20 response; the others use placeholder ids.
