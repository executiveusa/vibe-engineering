import pytest

from fce.cli import main
from fce.upload import upload


def test_live_upload_has_no_supported_path(tmp_path):
    output = tmp_path / "request.json"
    with pytest.raises(PermissionError):
        upload(tmp_path / "sample.mp4", {}, {}, False, output)
    assert not output.exists()


def test_translate_is_manual_even_if_credentials_exist(brand_dir, monkeypatch):
    monkeypatch.setenv("ANTHROPIC_API_KEY", "offline-test-placeholder")
    episode = brand_dir / "episodes/ep001.yaml"
    before = episode.read_bytes()
    assert main(["translate", "--brand", str(brand_dir), "--episode", str(episode)]) == 2
    assert episode.read_bytes() == before
