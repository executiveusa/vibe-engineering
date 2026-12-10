from fce.config import load_brand, load_episode
from fce.subtitles import _srt_ts, to_dual_ass, to_srt


def test_srt_timestamp():
    assert _srt_ts(3661.5) == "01:01:01,500"


def test_srt_and_ass(brand_dir):
    b = load_brand(brand_dir)
    ep = load_episode(brand_dir / "episodes/ep001.yaml", b)
    srt = to_srt(ep, "es")
    assert srt.startswith("1\n00:00:01,000 --> 00:00:05,000\nCada episodio")
    ass = to_dual_ass(ep, "en", "es", 1080, 1920)
    assert ass.count("Dialogue:") == len(ep.lines)
    assert "{\\rBottom}Cada episodio" in ass
