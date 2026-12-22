import yaml

from fce import qa
from fce.config import load_brand, load_episode


def _ep(brand_dir):
    b = load_brand(brand_dir)
    return b, load_episode(brand_dir / "episodes/ep001.yaml", b)


def codes(fs):
    return {f.code for f in fs if f.level == "BLOCK"}


def test_sample_passes(brand_dir):
    b, ep = _ep(brand_dir)
    assert not qa.blocked(qa.check(ep, b))


def test_unlicensed_track_blocks(brand_dir):
    b, ep = _ep(brand_dir)
    ep.track_id = "some-spotify-song"
    assert "R1" in codes(qa.check(ep, b))


def test_pitch_only_blocks(brand_dir):
    lic = brand_dir / "licenses.yaml"
    d = yaml.safe_load(lic.read_text())
    d["tracks"][0]["source"] = "pitch_only"
    lic.write_text(yaml.safe_dump(d))
    b, ep = _ep(brand_dir)
    assert "R3" in codes(qa.check(ep, b))


def test_expired_and_attribution(brand_dir):
    lic = brand_dir / "licenses.yaml"
    d = yaml.safe_load(lic.read_text())
    d["tracks"][0].update(expires="2020-01-01", attribution="Music: X by Y")
    lic.write_text(yaml.safe_dump(d))
    b, ep = _ep(brand_dir)
    assert {"R4", "R7"} <= codes(qa.check(ep, b))


def test_missing_language_blocks(brand_dir):
    b, ep = _ep(brand_dir)
    del ep.lines[0].text["es"]
    assert "L1" in codes(qa.check(ep, b))


def test_missing_disclosure_blocks(brand_dir):
    b, ep = _ep(brand_dir)
    b.ai_disclosure = ""
    assert "P2" in codes(qa.check(ep, b))


def test_duplicate_blocks(brand_dir, tmp_path):
    b, ep = _ep(brand_dir)
    hist = tmp_path / "history.json"
    qa.record(ep, hist)
    ep.id = "ep002"
    assert "D1" in codes(qa.check(ep, b, hist))
