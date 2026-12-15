#!/usr/bin/env bash
set -euo pipefail
umask 077

# Download a reviewed revision into a fresh directory. Never use an old checkout,
# environment-specified repository, remote script, or Python dependency resolver.
readonly SEO_URL=https://github.com/executiveusa/pauli-claude-seo.git
readonly SEO_REV=09d37c7b66ed3ca9c6efbdb765a805a6c76a8f01

if [[ $# -ne 0 ]]; then
  printf '%s\n' 'Usage: bash scripts/install-seo-mac.sh' >&2
  exit 2
fi
command -v git >/dev/null
command -v python3 >/dev/null
python3 -c 'import sys; sys.exit(sys.version_info < (3, 10))' || {
  printf '%s\n' 'Python 3.10+ is required.' >&2
  exit 1
}

work=$(mktemp -d "${TMPDIR:-/tmp}/vibe-seo.XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
mkdir "$work/git-home"
# Bypass local/global Git URL rewrites, hooks and credential helpers. The fixed
# public repository must be fetchable without credentials.
clean_git() {
  env -i PATH="$PATH" HOME="$work/git-home" GIT_CONFIG_NOSYSTEM=1 \
    GIT_TERMINAL_PROMPT=0 git -c core.hooksPath=/dev/null \
    -c protocol.allow=never -c protocol.https.allow=always "$@"
}
clean_git init -q --bare "$work/repo"
clean_git -C "$work/repo" fetch -q --no-tags --no-recurse-submodules --depth=1 "$SEO_URL" "$SEO_REV"
[[ $(clean_git -C "$work/repo" rev-parse 'FETCH_HEAD^{commit}') == "$SEO_REV" ]]
clean_git -C "$work/repo" archive --format=tar "$SEO_REV" -- skills agents schema scripts requirements.txt LICENSE > "$work/seo.tar"

python3 - "$work/seo.tar" "$SEO_REV" <<'PY'
import errno
import os
from pathlib import Path, PurePosixPath
import shutil
import sys
import tarfile
import tempfile
import venv

archive, revision = sys.argv[1:]
home = Path.home().resolve(strict=True)


def directory(parent, name):
    path = parent / name
    path.mkdir(mode=0o700, exist_ok=True)
    if path.is_symlink() or not path.is_dir():
        raise RuntimeError(f"Refusing to use non-directory or symlink: {path}")
    return path


claude = directory(home, ".claude")
slots = {"skills": directory(claude, "skills"), "agents": directory(claude, "agents")}
releases = directory(home, ".pauli-claude-seo-releases")
bundle = Path(tempfile.mkdtemp(prefix=f"{revision[:12]}-", dir=releases))
linked = 0
try:
    with tarfile.open(archive, "r:") as payload:
        for member in payload:
            path = PurePosixPath(member.name)
            if path.is_absolute() or ".." in path.parts or not (member.isdir() or member.isfile()):
                raise RuntimeError("Unsafe entry in pinned SEO bundle")
            target = bundle.joinpath(*path.parts)
            if member.isdir():
                target.mkdir(parents=True, exist_ok=True)
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                with payload.extractfile(member) as source, target.open("xb") as destination:
                    shutil.copyfileobj(source, destination)
    entries = {
        "skills": sorted(p for p in (bundle / "skills").iterdir() if p.is_dir() and (p / "SKILL.md").is_file()),
        "agents": sorted(p for p in (bundle / "agents").glob("*.md") if p.is_file()),
    }
    if len(entries["skills"]) != 25 or not entries["agents"]:
        raise RuntimeError("Unexpected skill or agent layout at pinned revision")
    # Keep bundled scripts/templates together without merging into a live skill.
    for support in ("schema", "scripts"):
        shutil.copytree(bundle / support, bundle / "skills" / "seo" / support)
    # Use only bundled ensurepip. Unlocked third-party requirements are not run.
    venv.EnvBuilder(with_pip=True).create(bundle / ".venv")
    skipped = 0
    for category, sources in entries.items():
        for source in sources:
            target = slots[category] / source.name
            try:
                os.symlink(source, target)
            except OSError as error:
                if error.errno != errno.EEXIST:
                    raise
                skipped += 1
                print(f"Kept existing {category}/{source.name}")
            else:
                linked += 1
    print(f"Installed {linked} new links; kept {skipped} existing paths. Source: {revision}")
    if linked:
        print(f"Verified bundle: {bundle}")
        print("Third-party Python packages were not installed. Review a hash-locked dependency set separately.")
finally:
    if not linked:
        shutil.rmtree(bundle)
PY
