"""Helpers for TalkShelf publishable episodes."""
import re

FURI = re.compile(r"（[^）]+）|\([^)]+\)")

def word_count(lang: str, script: str) -> int:
    cleaned = FURI.sub("", script)
    if lang == "en":
        return len(re.findall(r"[A-Za-z0-9']+", cleaned))
    return len(re.sub(r"\s+", "", cleaned))

def kp(*rows):
    out = []
    for row in rows:
        phrase, meaning, alt = row if len(row) == 3 else (row[0], row[1], None)
        out.append({"phrase": phrase, "meaning_zh": meaning, "alternative": alt})
    return out

def ep(slug, language, category, title_zh, title_source, scene, script, trans, phrases, counterparts, level, index):
    assert language in ("en", "ja")
    assert category in ("workplace", "interview", "travel", "daily")
    assert level in ("A2", "B1", "B2")
    assert 2 <= len(counterparts) <= 4
    assert len(phrases) >= 3
    assert len(scene) > 20
    assert len(script) > 40
    return {
        "id": slug,
        "slug": slug,
        "language": language,
        "category": category,
        "title_zh": title_zh,
        "title_source": title_source,
        "scene": scene,
        "script_source": script,
        "translation_zh": trans,
        "key_phrases": phrases,
        "counterpart_lines": list(counterparts),
        "level": level,
        "batch": 6,
        "source_index": index,
        "source": "talkshelf-original-batch-6",
        "published": False,
        "audio": None,
        "duration_sec": None,
        "word_count": word_count(language, script),
        "related_slugs": [],
    }
