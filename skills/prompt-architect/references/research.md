# Research lineage and use

## Current documentation

Context7 (https://context7.com/) is the preferred retrieval adapter for current documentation, not authority over the project or a guarantee of complete coverage. Resolve the exact documentation library at invocation time and query only the task-relevant concept. Confirm primary provider and host sources. No static model whitelist, pricing table, capabilities claim or hardcoded version is authoritative.

Development research example: Context7 resolved Gemini API documentation to `/websites/ai_google_dev_gemini-api` and returned official source URLs about prompting and image understanding. The relevant design lesson is to prefer direct, concise instructions and verified capabilities; a documentation result about an API is not evidence of tools actually enabled in a Gemini chat. See https://ai.google.dev/gemini-api/docs/generate-content/whats-new-gemini-3.5 and https://ai.google.dev/gemini-api/docs/image-understanding. This research is an example of using the connector, not an exact runtime attestation or a cached receipt for future prompts.

## GSD reference

The owner supplied https://github.com/gsd-build/get-shit-done.git. The archived repository at `bdcaab2c752d9a33a1a1ca9acf3a3c81fb991815` redirects to maintained GSD Core, https://github.com/open-gsd/gsd-core. Inspected maintained README, context-engineering explanation and MIT license at revision `f39554d356b04823d6f754248f26ed5648cab21d`:

- https://github.com/open-gsd/gsd-core/blob/f39554d356b04823d6f754248f26ed5648cab21d/README.md
- https://github.com/open-gsd/gsd-core/blob/f39554d356b04823d6f754248f26ed5648cab21d/docs/explanation/context-engineering.md
- https://github.com/open-gsd/gsd-core/blob/f39554d356b04823d6f754248f26ed5648cab21d/LICENSE

Adopt the compatible ideas: small focused contexts, settled intent/specification, durable state, verified completion, and fresh independent review. Use Vibe's existing ICM and Beads rather than GSD's parallel planning folders, runtime, installation or orchestration. No upstream code or substantial text copied; research and original implementation only. GSD Core documentation is MIT (Open GSD, 2026).

Canonical Vibe sources: the existing pinned House Skill, Grill, research, and current stage contracts. These govern over model-vendor prompting tips and GSD reference ideas.
