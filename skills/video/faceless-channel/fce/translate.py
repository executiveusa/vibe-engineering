"""Fill missing subtitle languages with Claude. Existing human text is never overwritten."""
from __future__ import annotations

import json

from fce.config import Brand, Episode

MODEL = "claude-opus-5-5"

LANG_NAMES = {
    "en": "English", "es": "Spanish (Latin American)", "pt": "Portuguese (Brazil)",
    "fr": "French", "de": "German", "it": "Italian", "ja": "Japanese", "ko": "Korean",
    "zh": "Chinese (Simplified)", "hi": "Hindi", "ar": "Arabic", "tl": "Tagalog",
}

SYSTEM = (
    "You translate subtitle lines for an adult animated story channel that is also used "
    "to learn languages. Keep meaning, tone, slang register and line length close to the "
    "source so subtitles stay readable. Keep character names unchanged. Return only JSON."
)


class TranslationRefused(RuntimeError):
    pass


def missing(ep: Episode, langs: list[str]) -> list[str]:
    return [l for l in langs if any(l not in ln.text for ln in ep.lines)
            or l not in ep.title]


def _client():
    import anthropic
    # Credentials come from `ant auth login` or ANTHROPIC_API_KEY; never stored here.
    return anthropic.Anthropic()


def translate_episode(ep: Episode, brand: Brand, client=None) -> list[str]:
    """Translate every missing language. Returns the languages filled."""
    todo = missing(ep, brand.languages)
    if not todo:
        return []
    client = client or _client()
    src = brand.primary_language
    payload = {
        "title": ep.title[src],
        "description": ep.description.get(src, ""),
        "lines": [ln.text[src] for ln in ep.lines],
    }
    for lang in todo:
        prompt = (
            f"Translate from {LANG_NAMES.get(src, src)} to {LANG_NAMES.get(lang, lang)}.\n"
            "Return JSON with the same keys and the same number of lines, in order:\n"
            + json.dumps(payload, ensure_ascii=False)
        )
        resp = client.beta.messages.create(
            model=MODEL,
            max_tokens=16000,
            thinking={"type": "adaptive"},
            system=SYSTEM,
            messages=[{"role": "user", "content": prompt}],
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",
        )
        if resp.stop_reason == "refusal":
            raise TranslationRefused(f"{ep.id}: model refused {lang} translation")
        text = "".join(b.text for b in resp.content if getattr(b, "type", "") == "text")
        out = _parse_json(text)
        if len(out.get("lines", [])) != len(ep.lines):
            raise ValueError(f"{ep.id}: {lang} translation returned wrong line count")
        for ln, t in zip(ep.lines, out["lines"]):
            ln.text.setdefault(lang, t)
        ep.title.setdefault(lang, out.get("title", ep.title[src]))
        if out.get("description"):
            ep.description.setdefault(lang, out["description"])
    return todo


def _parse_json(text: str) -> dict:
    text = text.strip()
    if text.startswith("```"):
        text = text.split("\n", 1)[1].rsplit("```", 1)[0]
    start, end = text.find("{"), text.rfind("}")
    return json.loads(text[start:end + 1])
