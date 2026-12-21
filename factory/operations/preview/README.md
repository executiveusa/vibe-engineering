# Static preview lane

This manual lane publishes an approved, committed static directory to the existing preview service on the owner's server. It does not change production, run the project's code on the server, or add an automatic GitHub action. It does not restore or use a provider deployment service. It is not a preview of server-side app features.

## Publish one exact candidate

1. Confirm the owner approved the exact static tree for an unlisted web link. Unlisted is not authenticated. Do not publish secrets, private client data, or content that still needs access control. Choose only the asset directory with `index.html`, not the whole repository.
2. Use the trusted workstation and the existing operator SSH alias with a pre-pinned host key. The target must already have the site's preview-only helper and cleanup schedule. Confirm the expected SSH server name and IPv4 `sslip.io` suffix from the operator record; do not put local SSH identities or coordinates in project source.
3. In the target Git checkout, run the helper using its absolute path:

   ```sh
   python3 /path/to/static-preview.py \
     --ssh-target "$PREVIEW_SSH_ALIAS" --server-name "$PREVIEW_SERVER_NAME" \
     --suffix "$PREVIEW_HOST_SUFFIX" --project project \
     publish --commit "$REVIEWED_SHA" --directory path/to/static-site --approved-unlisted
   ```

The helper archives regular files from the exact commit, ignores the worktree, and rejects symlinks, submodules, hidden paths and oversized trees. It asks only the installed preview helper to create a random HTTPS host. It checks the served entry file, commit marker, anti-indexing and referrer protections before returning a verified receipt. Keep the receipt and link private; do not post them into a GitHub thread. A failed proof is not a successful preview. If a URL was created before verification failed, keep it private. Certificate issuance can take longer than the initial check. Use `verify --commit "$REVIEWED_SHA" --directory path/to/static-site --url "$EXACT_PREVIEW_URL"` with the same global options to check the existing preview without publishing again. If it still fails, keep the preview unverified and give the exact URL only to the operator to clean up.

## Remove one reviewed preview

On the owner's explicit "reviewed", use the same SSH, server, suffix and project arguments with `reviewed --url "$EXACT_PREVIEW_URL"`. Do not use a project slug to remove a collection. The existing hourly reaper removes previews after seven days if they are not marked reviewed sooner. It owns the preview directory and proxy snippets, not production sites. A preview receipt confers no production release permission.
