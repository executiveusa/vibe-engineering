"""One command per stage, plus `run` for the whole pipeline. The orchestrator agent calls these."""
from __future__ import annotations

import argparse
import json
import sys
import time
from pathlib import Path

from fce import qa, render, subtitles, translate, upload, voice
from fce.config import load_brand, load_episode, save_episode_text


def _ctx(args):
    brand = load_brand(args.brand)
    ep = load_episode(Path(args.episode), brand)
    out = Path(args.out) / brand.slug / ep.id
    return brand, ep, out


def cmd_translate(args) -> int:
    brand, ep, _ = _ctx(args)
    filled = translate.translate_episode(ep, brand)
    if filled:
        save_episode_text(ep)
    print(json.dumps({"filled": filled}))
    return 0


def cmd_check(args) -> int:
    brand, ep, out = _ctx(args)
    findings = qa.check(ep, brand, Path(args.out) / brand.slug / "history.json")
    qa.write_report(ep, findings, out / "qa.json")
    for f in findings:
        print(f"{f.level:5} {f.code} {f.message}")
    ok = not qa.blocked(findings)
    print("QA PASS" if ok else "QA BLOCKED")
    return 0 if ok else 2


def _audio(brand, ep, out: Path) -> Path:
    lang = brand.primary_language
    clips = voice.synth_lines(ep, brand, lang, out / "voice")
    return voice.mix_voice(ep.track_file, clips, out / f"{ep.id}.mix.m4a")


def cmd_render(args) -> int:
    brand, ep, out = _ctx(args)
    top, bottom = brand.primary_language, _second(brand)
    accent = brand.style.get("subtitle_accent_ass", "&H001A1AC4")
    audio = _audio(brand, ep, out)
    files = [render.render(ep, audio, out / f"{ep.id}.long.mp4", "long", top, bottom, accent=accent)]
    for s in ep.shorts:
        files.append(render.render(ep, audio, out / f"{ep.id}.{s['id']}.short.mp4", "short",
                                   top, bottom, float(s["start"]), float(s["end"]), accent))
    subtitles.write_all(ep, brand.languages, out / "captions")
    for f in files:
        print(f"{f}  {render.probe_duration(f):.1f}s")
    return 0


def cmd_upload(args) -> int:
    brand, ep, out = _ctx(args)
    findings = qa.check(ep, brand, Path(args.out) / brand.slug / "history.json")
    qa.write_report(ep, findings, out / "qa.json")
    if qa.blocked(findings):
        print("QA BLOCKED, not uploading. See", out / "qa.json")
        return 2
    caps = subtitles.write_all(ep, brand.languages, out / "captions")
    results = []
    long_file = out / f"{ep.id}.long.mp4"
    meta = upload.build_metadata(ep, brand, args.privacy)
    results.append(upload.upload(long_file, caps, meta, args.dry_run, out / "upload.long.json"))
    for s in ep.shorts:
        f = out / f"{ep.id}.{s['id']}.short.mp4"
        m = upload.build_metadata(ep, brand, args.privacy, short=True)
        results.append(upload.upload(f, {}, m, args.dry_run, out / f"upload.{s['id']}.json"))
    if not args.dry_run:
        qa.record(ep, Path(args.out) / brand.slug / "history.json")
    print(json.dumps(results, indent=2, ensure_ascii=False)[:4000])
    return 0


def cmd_run(args) -> int:
    t0 = time.time()
    steps = {}
    brand, ep, out = _ctx(args)
    if not args.offline and translate.missing(ep, brand.languages):
        steps["translate"] = cmd_translate(args)
    steps["check"] = cmd_check(args)
    if steps["check"] != 0:
        return _report(args, steps, t0, 2)
    steps["render"] = cmd_render(args)
    steps["upload"] = cmd_upload(args)
    return _report(args, steps, t0, max(steps.values()))


def _report(args, steps, t0, code) -> int:
    brand, ep, out = _ctx(args)
    out.mkdir(parents=True, exist_ok=True)
    (out / "run.json").write_text(json.dumps({
        "episode": ep.id, "brand": brand.slug, "steps": steps,
        "dry_run": args.dry_run, "seconds": round(time.time() - t0, 1), "exit": code,
    }, indent=2))
    print("run report:", out / "run.json")
    return code


def _second(brand) -> str:
    rest = [l for l in brand.languages if l != brand.primary_language]
    return rest[0] if rest else brand.primary_language


def main(argv=None) -> int:
    p = argparse.ArgumentParser(prog="fce", description="Faceless channel engine")
    sub = p.add_subparsers(dest="cmd", required=True)
    for name, fn in [("translate", cmd_translate), ("check", cmd_check), ("render", cmd_render),
                     ("upload", cmd_upload), ("run", cmd_run)]:
        s = sub.add_parser(name)
        s.add_argument("--brand", required=True, help="brand folder, e.g. brands/example")
        s.add_argument("--episode", required=True, help="episode YAML path")
        s.add_argument("--out", default="out")
        s.add_argument("--privacy", choices=["private", "unlisted", "public"], default=None)
        s.add_argument("--dry-run", action="store_true", help="write upload requests, do not call YouTube")
        s.add_argument("--offline", action="store_true", help="skip Claude translation")
        s.set_defaults(fn=fn)
    s = sub.add_parser("samples", help="generate placeholder scene images + owned test track")
    s.add_argument("--brand", required=True)
    s.set_defaults(fn=lambda a: __import__("fce.samples", fromlist=["x"]).make(Path(a.brand)))
    args = p.parse_args(argv)
    return args.fn(args)


if __name__ == "__main__":
    sys.exit(main())
