import json
from types import SimpleNamespace

import pytest

from fce import translate
from fce.config import load_brand, load_episode


class FakeClient:
    def __init__(self, stop="end_turn"):
        self.stop = stop
        self.calls = []
        self.beta = SimpleNamespace(messages=SimpleNamespace(create=self._create))

    def _create(self, **kw):
        self.calls.append(kw)
        n = json.loads(kw["messages"][0]["content"].split("\n", 2)[2])["lines"]
        body = {"title": "TITRE", "description": "DESC", "lines": [f"FR {i}" for i in range(len(n))]}
        return SimpleNamespace(stop_reason=self.stop,
                               content=[SimpleNamespace(type="text", text=json.dumps(body))])


def test_fills_only_missing(brand_dir):
    b = load_brand(brand_dir)
    b.languages.append("fr")
    ep = load_episode(brand_dir / "episodes/ep001.yaml", b)
    fake = FakeClient()
    assert translate.translate_episode(ep, b, fake) == ["fr"]
    assert ep.lines[0].text["fr"] == "FR 0"
    assert ep.lines[0].text["es"].startswith("Cada episodio")  # human text untouched
    call = fake.calls[0]
    assert call["model"] == "claude-opus-5-5" and call["fallbacks"] == "default"


def test_refusal_raises(brand_dir):
    b = load_brand(brand_dir)
    b.languages.append("fr")
    ep = load_episode(brand_dir / "episodes/ep001.yaml", b)
    with pytest.raises(translate.TranslationRefused):
        translate.translate_episode(ep, b, FakeClient(stop="refusal"))
