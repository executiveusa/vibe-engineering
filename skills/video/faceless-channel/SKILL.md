---
name: faceless-channel
description: Prepare private long-form videos, Shorts, captions, and a local review packet from approved assets. Offline only; this skill does not upload, translate, synthesize speech, or publish.
---

# Faceless video preparation

Use only the bundled synthetic example or an authorized private project directory. Keep client identities, licenses, captions, and channel IDs out of this repository. Never assume a track license also covers footage, people, voices, publication, or monetization.

1. Supply local approved assets and human-reviewed captions. Use `fce check` to inspect the rights records; a local QA pass is not proof of clearance or permission to publish.
2. Use `fce run --brand brands/example --episode brands/example/episodes/ep001.yaml` for a private local render and proposal. The `upload` command name remains for compatibility, but writes only a private JSON draft. There is no OAuth, hosted translation, voice synthesis, network media retrieval, or live upload.
3. Review the long and short renders and captions. Keep the result private until a human confirms rights, audience, disclosure, and the exact revision. Publication, if ever authorized, is a separate action in an approved tool.

Python 3.10+, PyYAML, FFmpeg and ffprobe are required. Install into a separate reviewed environment only when authorized.
