#!/usr/bin/env python3
"""Publish one approved, tracked static tree using an existing preview-only helper."""
import argparse
import hashlib
import io
import ipaddress
import json
import re
import subprocess
import sys
import tarfile
import time
from urllib.error import URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, build_opener

MAX_BYTES = 20 * 1024 * 1024
MAX_FILES = 2000
SLUG = re.compile(r"[a-z0-9]{1,20}\Z")
SHA = re.compile(r"[0-9a-f]{40}\Z")
PATH = re.compile(r"[A-Za-z0-9_-][A-Za-z0-9_.-]*(/[A-Za-z0-9_-][A-Za-z0-9_.-]*)*\Z")
TARGET = re.compile(r"[A-Za-z0-9][A-Za-z0-9_.@-]{0,126}\Z")
HOST = re.compile(r"[A-Za-z0-9][A-Za-z0-9.-]{0,126}\Z")
SUFFIX = re.compile(r"(?:[0-9]{1,3}\.){4}sslip\.io\Z")


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def run(args, data=None):
    return subprocess.run(args, input=data, stdout=subprocess.PIPE, timeout=180, check=True).stdout


def bundle(commit, directory):
    if not SHA.fullmatch(commit) or not PATH.fullmatch(directory):
        raise ValueError("use a full commit SHA and a safe repository-relative directory")
    if run(["git", "--no-replace-objects", "rev-parse", "--verify", f"{commit}^{{commit}}"]).decode().strip() != commit:
        raise ValueError("candidate does not resolve to that exact commit")
    if run(["git", "--no-replace-objects", "cat-file", "-t", f"{commit}:{directory}"]).strip() != b"tree":
        raise ValueError("candidate path must be a directory")
    prefix = directory + "/"
    count = size = 0
    expected = {}
    stream = run(["git", "--no-replace-objects", "ls-tree", "-rlz", commit, "--", directory])
    for entry in filter(None, stream.split(b"\0")):
        meta, name = entry.decode("ascii").split("\t", 1)
        mode, kind, oid, length = meta.split()
        relative = name.removeprefix(prefix)
        if not name.startswith(prefix) or not PATH.fullmatch(relative):
            raise ValueError("refuse hidden or unsafe asset paths")
        if kind != "blob" or mode not in {"100644", "100755"}:
            raise ValueError("refuse symlinks and submodules")
        count += 1
        size += int(length)
        expected[relative] = oid
        if count > MAX_FILES or size > MAX_BYTES:
            raise ValueError("static preview exceeds size or file count limit")
    clean = io.BytesIO()
    index = None
    with tarfile.open(fileobj=io.BytesIO(run(["git", "--no-replace-objects", "archive", commit, directory])), mode="r:") as original:
        with tarfile.open(fileobj=clean, mode="w:gz") as archive:
            for member in original:
                if member.isdir():
                    continue
                relative = member.name.removeprefix(prefix)
                if not member.isreg() or not member.name.startswith(prefix) or not PATH.fullmatch(relative):
                    raise ValueError("git archive contains a non-regular or unsafe file")
                data = original.extractfile(member).read()
                oid = hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()
                if expected.pop(relative, None) != oid:
                    raise ValueError("archived asset bytes do not match the Git tree")
                if relative == "index.html":
                    index = data
                add_file(archive, relative, data)
            if expected:
                raise ValueError("Git archive dropped tracked preview assets")
            add_file(archive, ".well-known/build-sha", (commit + "\n").encode())
    if index is None:
        raise ValueError("static tree must contain index.html")
    return clean.getvalue(), hashlib.sha256(index).digest()


def add_file(archive, path, data):
    member = tarfile.TarInfo(path)
    member.mode = 0o644
    member.size = len(data)
    archive.addfile(member, io.BytesIO(data))


def ssh(args, command, data=None):
    if not TARGET.fullmatch(args.ssh_target) or not HOST.fullmatch(args.server_name):
        raise ValueError("need the approved SSH target and server hostname")
    actual = run(["ssh", "-T", "-oBatchMode=yes", "-oStrictHostKeyChecking=yes", "--",
                  args.ssh_target, "hostname -s"]).decode().strip()
    if actual != args.server_name:
        raise ValueError("SSH host is not the approved preview server")
    return run(["ssh", "-T", "-oBatchMode=yes", "-oStrictHostKeyChecking=yes", "--",
                args.ssh_target, command], data)


def preview_ip(suffix):
    if not SUFFIX.fullmatch(suffix):
        raise ValueError("use the approved IPv4 sslip.io suffix")
    return str(ipaddress.IPv4Address(suffix.removesuffix(".sslip.io")))


def preview_host(url, project, suffix):
    if not SLUG.fullmatch(project) or not SUFFIX.fullmatch(suffix):
        raise ValueError("invalid approved preview project or host suffix")
    preview_ip(suffix)
    p = urlsplit(url)
    pattern = rf"{project}-([0-9a-f]{{24}})\.{re.escape(suffix)}"
    match = re.fullmatch(pattern, p.netloc)
    if p.scheme != "https" or p.path != "/" or p.query or p.fragment or not match:
        raise ValueError("destination is not the approved unlisted preview origin")
    return f"prv-{project}-{match.group(1)}"


def verify(url, commit, digest):
    opener = build_opener(NoRedirect)
    with opener.open(url, timeout=12) as r:
        robots = {v.strip().lower() for v in r.headers.get("X-Robots-Tag", "").split(",")}
        if r.status != 200 or not {"noindex", "nofollow", "noarchive"} <= robots or r.headers.get("Referrer-Policy") != "no-referrer":
            raise ValueError("preview indexing or referrer protections are missing")
        if hashlib.sha256(r.read(MAX_BYTES + 1)).digest() != digest:
            raise ValueError("preview index does not match the approved Git commit")
    with opener.open(url + ".well-known/build-sha", timeout=12) as r:
        if r.status != 200 or r.read(65).strip() != commit.encode():
            raise ValueError("preview is not serving the exact commit marker")
    with opener.open(url + "robots.txt", timeout=12) as r:
        if r.status != 200 or b"Disallow: /" not in r.read(1024):
            raise ValueError("preview robots.txt does not deny indexing")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--ssh-target", required=True, help="operator-configured SSH alias with pre-pinned key")
    p.add_argument("--server-name", required=True)
    p.add_argument("--suffix", required=True, help="approved server's IPv4 sslip.io suffix")
    p.add_argument("--project", required=True)
    sub = p.add_subparsers(dest="action", required=True)
    publish = sub.add_parser("publish")
    publish.add_argument("--commit", required=True)
    publish.add_argument("--directory", required=True)
    publish.add_argument("--approved-unlisted", action="store_true", required=True)
    check = sub.add_parser("verify", help="check one existing preview without republishing")
    check.add_argument("--commit", required=True)
    check.add_argument("--directory", required=True)
    check.add_argument("--url", required=True)
    reviewed = sub.add_parser("reviewed")
    reviewed.add_argument("--url", required=True)
    a = p.parse_args()
    if not SLUG.fullmatch(a.project) or not SUFFIX.fullmatch(a.suffix):
        p.error("invalid project or approved preview suffix")
    ip = preview_ip(a.suffix)
    if a.action == "reviewed":
        name = preview_host(a.url, a.project, a.suffix)
        ssh(a, f"grep -Fxq -- IP={ip} /usr/local/bin/preview-publish && /usr/local/bin/preview-reviewed {name} && test ! -e /srv/previews/{name} "
               f"&& test ! -e /etc/caddy/prv.d/{name}.Caddyfile")
        print(json.dumps({"state": "removed", "preview": name}))
        return
    data, digest = bundle(a.commit, a.directory)
    if a.action == "verify":
        name = preview_host(a.url, a.project, a.suffix)
        verify(a.url, a.commit, digest)
        print(json.dumps({"state": "verified-preview", "commit": a.commit, "preview": name, "url": a.url}))
        return
    command = (f'set -eu; grep -Fxq -- IP={ip} /usr/local/bin/preview-publish; '
               'd=$(mktemp -d); trap \'rm -rf "$d"\' EXIT; '
               'chmod 755 "$d"; tar -xzf - -C "$d" --no-same-owner --no-same-permissions; '
               f'/usr/local/bin/preview-publish {a.project} "$d" factory-preview {a.commit}')
    url = ssh(a, command, data).decode().strip()
    name = preview_host(url, a.project, a.suffix)
    for attempt in range(8):
        try:
            verify(url, a.commit, digest)
            break
        except (URLError, TimeoutError):
            if attempt == 7:
                print(json.dumps({"state": "unverified", "preview": name, "url": url}), file=sys.stderr)
                raise
            time.sleep(3)
        except ValueError:
            print(json.dumps({"state": "unverified", "preview": name, "url": url}), file=sys.stderr)
            raise
    print(json.dumps({"state": "verified-preview", "commit": a.commit, "preview": name, "url": url}))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.SubprocessError) as exc:
        sys.exit(str(exc))
