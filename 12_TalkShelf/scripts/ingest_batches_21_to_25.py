#!/usr/bin/env python3
"""Append neutralized Echo batches 21-25 to the TalkShelf catalog.

Expects batches 1-20 to already be in data/episodes.json (500 episodes).
Does not modify the original first 500 records' scripts, slugs, sources, or audio.
Does not ingest batches 26-30 even if those files are present.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))

from lib_episode import word_count
import ingest_batches_6_to_10 as base
from ingest_meta_21_to_25 import META

RAW_DIR = Path("/workspace/oral-assets")
CATALOG = ROOT / "data/episodes.json"
SOURCE = "echo-spoken-asset-batches-21-to-25"
BATCH_START = 21
BATCH_END = 25  # inclusive; never load 26+
EXPECTED_EXISTING = 500
EXPECTED_NEW = 100

# Phrases that appeared in batches 21-25 and are not covered by the 6-20 fix table.
EXTRA_FIXES = [
    (r"I checked the bag in Hangzhou this morning", "I checked the bag at the departure airport this morning"),
    (r"行李是早上在杭州托运的", "行李是早上在出发机场托运的"),
    (r"荷物（にもつ）は今朝（けさ）、杭州（こうしゅう）で預（あず）けました", "荷物（にもつ）は今朝（けさ）、出発（しゅっぱつ）の空港（くうこう）で預（あず）けました"),
    (r"My name is Lin, and I can give you a phone number", "I can give you my name and a phone number"),
    (r"我叫 Lin，可以留电话", "我可以把姓名和电话留给您"),
    (r"名前（なまえ）はLinです。電話番号（でんわばんごう）もお伝（つた）えできます。", "氏名（しめい）と電話番号（でんわばんごう）をお伝（つた）えできます。"),
    (r"名前（なまえ）はLinです。電話番号（でんわばんごう）もお伝（つた）えできます", "氏名（しめい）と電話番号（でんわばんごう）をお伝（つた）えできます"),
    (r"我叫 Lin，也可以留电话", "我可以把姓名和电话留给您"),
    (r"the library we use for the payment callback client", "the library we use for the status callback client"),
    (r"我们支付回调客户端用的那个库", "我们状态回调客户端用的那个库"),
    (r"支払（しはら）いコールバックのクライアント", "状態（じょうたい）コールバックのクライアント"),
    (r"payment callback", "status callback"),
    (r"支付回调", "状态回调"),
]


def apply_all_fixes(text: str) -> str:
    # Apply this-wave phrases first so later generic Hangzhou/Lin
    # substitutions cannot leave awkward leftovers.
    out = text
    for pat, repl in EXTRA_FIXES:
        out = re.sub(pat, repl, out)
    out = base.apply_fixes(out)
    return out


def make_alt(phrase: str, lang: str) -> str:
    p = phrase.strip()
    if lang == "en":
        rules = [
            (r"^I'd like\b", "I would like"),
            (r"^I would like\b", "I'd like"),
            (r"^Could you\b", "Can you"),
            (r"^Can you\b", "Could you"),
            (r"^Would you mind\b", "Could you"),
            (r"^Could I\b", "Can I"),
            (r"^Can I\b", "Could I"),
            (r"^What's\b", "What is"),
            (r"^What is\b", "What's"),
            (r"^I'd\b", "I would"),
            (r"^I want to\b", "I'd like to"),
            (r", please\??$", "?"),
            (r" please\??$", ", please"),
            (r"\?$", ", please?"),
        ]
        for pat, repl in rules:
            nxt = re.sub(pat, repl, p, count=1)
            if nxt != p and nxt.strip():
                return nxt.strip()
        if not p.endswith("please") and not p.endswith("please?"):
            if p.endswith("?"):
                return p[:-1].rstrip() + ", please?"
            return p + ", please"
        return "Let me put it this way: " + p
    rules = [
        ("いただけますか", "もらえますでしょうか"),
        ("いただけますでしょうか", "いただけますか"),
        ("できますか", "できますでしょうか"),
        ("できますでしょうか", "できますか"),
        ("ですか", "でしょうか"),
        ("でしょうか", "ですか"),
        ("ください", "お願いできますか"),
        ("お願（ねが）いします", "よろしくお願（ねが）いします"),
        ("です。", "になります。"),
        ("です", "になります"),
    ]
    for a, b in rules:
        if a in p:
            nxt = p.replace(a, b, 1)
            if nxt != p:
                return nxt
    return p + "ね"


def keys_from_official(ep: dict) -> list[dict]:
    rows = []
    for item in ep["key_phrases"]:
        phrase = apply_all_fixes(item["phrase"].strip())
        meaning = apply_all_fixes((item.get("meaning_zh") or "").strip())
        if not phrase or not meaning:
            raise SystemExit(
                f"missing key meaning for {ep['language']} {ep.get('title_zh')} {item['phrase']!r}"
            )
        alt = apply_all_fixes(make_alt(phrase, ep["language"]))
        if not alt:
            raise SystemExit(f"empty alt for {phrase!r}")
        rows.append({"phrase": phrase, "meaning_zh": meaning, "alternative": alt})
    if len(rows) < 3:
        raise SystemExit(f"fewer than 3 keys: {ep['title_zh']}")
    return rows


def counterparts(lang: str, category: str, title_zh: str) -> list[str]:
    t = title_zh
    if lang == "en":
        if category == "interview":
            return [
                "That's a clear example, thank you.",
                "Could you say a bit more about how that turned out?",
                "That helps me understand how you work.",
            ]
        if any(k in t for k in ("医生", "诊所", "药", "预约看病", "牙医", "洗牙")):
            return [
                "Please have a seat, and I'll check that for you.",
                "Yes, please fill in this form first.",
                "Someone will call you when it's your turn.",
            ]
        if any(k in t for k in ("酒店", "入住", "退房", "叫醒", "班车", "前台", "房卡")):
            return [
                "I can arrange that for you.",
                "Let me check the reservation first.",
                "I'll make a note so the next shift knows as well.",
            ]
        if any(k in t for k in ("机场", "登机", "航班", "安检", "入境", "航站", "转机", "托运")):
            return [
                "Let me check that for you now.",
                "Please have your passport and booking ready.",
                "Here's what I recommend you do next.",
            ]
        if category == "travel":
            return [
                "I can help you with that.",
                "Please give me a moment to check.",
                "Here's the best option I can see.",
            ]
        if category == "daily":
            return [
                "Of course, I can help with that.",
                "Please wait a moment.",
                "Is there anything else I can do for you?",
            ]
        return [
            "Thanks for raising that now.",
            "That plan works on my side.",
            "I'll follow up in writing after this.",
        ]
    if category == "interview":
        return [
            "その例（れい）がよく分（わ）かりました。",
            "その後（あと）どうなったか、もう少（すこ）し聞（き）かせてください。",
            "ありがとうございました。",
        ]
    if any(k in t for k in ("医生", "诊所", "药", "药妆", "肠胃", "牙医", "洗牙")):
        return [
            "少々（しょうしょう）お待（ま）ちください。確認（かくにん）します。",
            "こちらに記入（きにゅう）をお願（ねが）いします。",
            "呼（よ）びましたら、お入（はい）りください。",
        ]
    if any(k in t for k in ("酒店", "入住", "退房", "叫醒", "班车", "旅馆", "前台", "房卡")):
        return [
            "かしこまりました。手配（てはい）します。",
            "ご予約（よやく）を確認（かくにん）いたします。",
            "次（つぎ）の担当（たんとう）にも申（もう）し伝（つた）えます。",
        ]
    if any(k in t for k in ("机场", "登机", "航班", "安检", "入境", "新干线", "电车", "车站", "巴士", "转机", "托运")):
        return [
            "少々（しょうしょう）お待（ま）ちください。確認（かくにん）します。",
            "パスポートと予約（よやく）の確認（かくにん）をお願（ねが）いします。",
            "こちらの方法（ほうほう）が一番（いちばん）確実（かくじつ）です。",
        ]
    if category == "travel":
        return [
            "はい、ご案内（あんない）できます。",
            "少々（しょうしょう）お待（ま）ちください。",
            "この方法（ほうほう）がよろしいかと思（おも）います。",
        ]
    if category == "daily":
        return [
            "はい、もちろんです。",
            "少々（しょうしょう）お待（ま）ちください。",
            "他（ほか）にご用（よう）はございますか。",
        ]
    return [
        "共有（きょうゆう）ありがとうございます。",
        "その方針（ほうしん）で進（すす）めましょう。",
        "後（あと）で文書（ぶんしょ）でも共有（きょうゆう）します。",
    ]


def scene_for(title_zh: str) -> str:
    return f"{title_zh}。用中性、可复用的说法把该说的要点讲清楚。"


def level_for(category: str, title_zh: str) -> str:
    if category == "interview":
        if any(k in title_zh for k in ("失败", "教训", "尖锐", "判断", "改变看法", "系统", "迁移", "拒绝", "不一致", "坏消息")):
            return "B2"
        return "B1"
    if category == "workplace":
        return "B1"
    if any(k in title_zh for k in ("误了航班", "入境", "发票", "处方", "失物", "挂失", "取消", "转机")):
        return "B1"
    return "A2"


def load_official():
    episodes = []
    for batch in range(BATCH_START, BATCH_END + 1):
        d = json.loads((RAW_DIR / f"batch-{batch}.json").read_text(encoding="utf-8"))
        if len(d["episodes"]) != 20:
            raise SystemExit(f"batch {batch} has {len(d['episodes'])} episodes, expected 20")
        for e in d["episodes"]:
            e = dict(e)
            e["batch"] = batch
            episodes.append(e)
    if len(episodes) != EXPECTED_NEW:
        raise SystemExit(f"expected {EXPECTED_NEW} official episodes, got {len(episodes)}")
    return episodes


def recount(episodes):
    by = {}
    for e in episodes:
        key = f"{e['language']}-{e['category']}"
        by[key] = by.get(key, 0) + 1
    return {
        "total": len(episodes),
        "en": sum(1 for e in episodes if e["language"] == "en"),
        "ja": sum(1 for e in episodes if e["language"] == "ja"),
        "published": sum(1 for e in episodes if e.get("published")),
        "by_language_category": by,
    }


def assign_related(existing, new_eps):
    by_lc = {}
    by_lang = {}
    for e in existing + new_eps:
        by_lc.setdefault((e["language"], e["category"]), []).append(e["slug"])
        by_lang.setdefault(e["language"], []).append(e["slug"])
    known = {e["slug"] for e in existing + new_eps}
    for e in new_eps:
        others = [s for s in by_lc[(e["language"], e["category"])] if s != e["slug"]]
        if len(others) < 3:
            others = [s for s in by_lang[e["language"]] if s != e["slug"]]
        e["related_slugs"] = others[:3]
        if len(e["related_slugs"]) != 3 or any(s not in known for s in e["related_slugs"]):
            raise SystemExit(f"related_slugs invalid for {e['slug']}: {e['related_slugs']}")


def main():
    official = load_official()
    if len(META) != EXPECTED_NEW:
        raise SystemExit(f"expected {EXPECTED_NEW} META entries, got {len(META)}")

    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    existing = catalog["episodes"]
    # Allow a clean re-run: drop a previous 21-25 wave, keep the original 500.
    if any(e.get("source") == SOURCE for e in existing):
        existing = [e for e in existing if e.get("source") != SOURCE]
        print(f"re-run: dropped previous {SOURCE} wave, {len(existing)} remain")
    if len(existing) != EXPECTED_EXISTING:
        raise SystemExit(f"expected existing catalog of {EXPECTED_EXISTING}, got {len(existing)}")
    existing_slugs = {e["slug"] for e in existing}

    new_eps = []
    leftovers = []
    for src in official:
        key = (src["batch"], src["language"], src["index"])
        if key not in META:
            raise SystemExit(f"missing META for {key} {src['title_zh']}")
        meta = META[key]
        slug = meta["slug"]
        if slug in existing_slugs or any(e["slug"] == slug for e in new_eps):
            raise SystemExit(f"slug collision: {slug}")
        if meta.get("title_zh") and meta["title_zh"] != src["title_zh"]:
            raise SystemExit(f"title mismatch {key}: {meta['title_zh']!r} vs {src['title_zh']!r}")
        script = apply_all_fixes(src["script_source"])
        trans = apply_all_fixes(src["translation_zh"])
        keys = keys_from_official(src)
        rec = {
            "id": slug,
            "slug": slug,
            "language": src["language"],
            "category": src["category"],
            "title_zh": src["title_zh"],
            "title_source": meta["title_source"],
            "scene": meta.get("scene") or scene_for(src["title_zh"]),
            "script_source": script,
            "translation_zh": trans,
            "key_phrases": keys,
            "counterpart_lines": list(meta.get("counterparts") or counterparts(src["language"], src["category"], src["title_zh"])),
            "level": meta.get("level") or level_for(src["category"], src["title_zh"]),
            "batch": src["batch"],
            "source_index": src["index"],
            "source": SOURCE,
            "published": False,
            "audio": None,
            "duration_sec": None,
            "word_count": word_count(src["language"], script),
            "related_slugs": [],
        }
        if not (2 <= len(rec["counterpart_lines"]) <= 4):
            raise SystemExit(f"{slug} needs 2-4 counterpart lines")
        if rec["category"] not in {"workplace", "interview", "travel", "daily"}:
            raise SystemExit(f"bad category {rec['category']} for {slug}")
        blob = "\n".join(
            [
                rec["title_zh"],
                rec["title_source"],
                rec["scene"],
                rec["script_source"],
                rec["translation_zh"],
                *rec["counterpart_lines"],
            ]
            + [f"{k['phrase']} {k['meaning_zh']} {k['alternative']}" for k in keys]
        )
        hits = base.PII.findall(blob)
        if hits:
            leftovers.append((key, slug, hits))
        new_eps.append(rec)

    if leftovers:
        print("PII LEFTOVERS:")
        for item in leftovers:
            print(item)
        raise SystemExit("Refuse to write episodes.json with leftover identifiers.")

    assign_related(existing, new_eps)
    catalog["version"] = 5
    catalog["note"] = (
        "Publishable catalog: batches 1–5 neutralized from Echo, original batch 6, "
        "and neutralized Echo batches 6–25. Raw Echo wording with personal details is not included."
    )
    catalog["episodes"] = existing + new_eps
    catalog["counts"] = recount(catalog["episodes"])
    CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"wrote {CATALOG}: kept {len(existing)} existing, "
        f"added {len(new_eps)}, total {catalog['counts']['total']} "
        f"(en={catalog['counts']['en']} ja={catalog['counts']['ja']} published={catalog['counts']['published']})"
    )


if __name__ == "__main__":
    main()
