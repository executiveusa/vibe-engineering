import json

from fce.cli import main


def test_dry_run_end_to_end(brand_dir, tmp_path):
    out = tmp_path / "out"
    code = main(["run", "--brand", str(brand_dir), "--episode",
                 str(brand_dir / "episodes/ep001.yaml"), "--out", str(out),
                 ])
    assert code == 0
    d = out / "example" / "ep001"
    assert (d / "ep001.long.mp4").stat().st_size > 10_000
    assert (d / "ep001.s1.short.mp4").exists()
    up = json.loads((d / "upload.long.json").read_text())
    assert up["dry_run"] is True
    assert up["metadata"]["status"]["privacyStatus"] == "private"
    assert up["metadata"]["status"]["selfDeclaredMadeForKids"] is False
    assert set(up["captions"]) == {"en", "es"}


def test_upload_refused_when_qa_blocks(brand_dir, tmp_path):
    ep = brand_dir / "episodes/ep001.yaml"
    ep.write_text(ep.read_text().replace("track_id: test-tone-owned", "track_id: unlicensed"))
    code = main(["upload", "--brand", str(brand_dir), "--episode", str(ep),
                 "--out", str(tmp_path / "out"), "--dry-run"])
    assert code == 2
