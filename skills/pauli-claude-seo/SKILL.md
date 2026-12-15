---
name: pauli-claude-seo
description: Use the Pauli Claude SEO adapter for evidence-based technical SEO, local search, bilingual pages, and search visibility audits.
---

# Pauli Claude SEO

The adapter uses [Pauli Claude SEO](https://github.com/executiveusa/pauli-claude-seo), derived from the MIT-licensed [Claude SEO](https://github.com/AgriciDaniel/claude-seo).

## Install on Mac or Linux

From a reviewed local checkout of Vibe Engineering, run `bash scripts/install-seo-mac.sh`. Git and Python 3.10+ are required. Do not pipe a remote script into Bash.

The installer fetches a specific Git revision into a fresh directory and creates new links for its skills and agents. It reports collisions and leaves existing files, directories, and links as they are. It never updates an existing install in place. Review skipped names before running any SEO command: a name collision may still point to your prior setup.

The versioned bundle includes an isolated Python virtual environment. It does not install third-party Python dependencies or run downloaded code. Some workflows need additional Python packages or credentials. Review those separately; use only an approved hash-locked dependency set before enabling scripts. No credential or Google account access is part of installation.

## Audit

- Review `/seo audit`, `/seo local`, `/seo hreflang`, `/seo schema`, and `/seo drift` for their respective checks after confirming the active skill and its requirements.
- Separate observed problems from recommendations. Check indexability, canonical URLs, and language alternates against the exact live or candidate revision. Record dates, URLs, and evidence with findings.
- Use authorized properties only for Google Search Console or Business Profile. Publishing, changing a profile, and account connection are separate from an audit.
