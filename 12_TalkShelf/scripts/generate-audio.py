#!/usr/bin/env python3
"""Generate MP3s for every episode that does not already have an audio file.

Never overwrites an existing MP3 (including the two phase-1 samples).
After a file exists, set published=true, audio path, and duration_sec.
Run on a machine with tools/ (Piper, Kokoro, ffmpeg).
"""
from __future__ import annotations
import json, os, re, subprocess, tempfile, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "data/episodes.json"
DATA = json.loads(DATA_PATH.read_text(encoding="utf-8"))
OUT = ROOT / "src/assets/audio"
OUT.mkdir(parents=True, exist_ok=True)
PIPER = ROOT / "tools/piper/piper"
PIPER_MODEL = ROOT / "tools/voices/en_US-ljspeech-medium/en_US-ljspeech-medium.onnx"
KOKORO_ONNX = ROOT / "tools/voices/kokoro/kokoro-v1.0.onnx"
KOKORO_VOICES = ROOT / "tools/voices/kokoro/voices-v1.0.bin"
FURI = re.compile(r"（[^）]+）|\([^)]+\)")
PROTECTED = {
    "en-travel-ask-lunch-recommendation",
    "ja-travel-charge-transit-ic-card",
}

_kokoro = None
_g2p = None

def duration_sec(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        text=True,
    ).strip()
    return round(float(out), 1)

def to_mp3(wav: Path, mp3: Path):
    subprocess.run([
        "ffmpeg", "-y", "-i", str(wav), "-codec:a", "libmp3lame", "-qscale:a", "4",
        "-ar", "22050", "-ac", "1", str(mp3)
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def synth_en(text: str, mp3: Path):
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav = Path(tmp.name)
    try:
        subprocess.run(
            [str(PIPER), "--model", str(PIPER_MODEL), "--output_file", str(wav)],
            input=text.encode("utf-8"),
            check=True,
        )
        to_mp3(wav, mp3)
    finally:
        wav.unlink(missing_ok=True)

def get_ja_engine():
    global _kokoro, _g2p
    if _kokoro is None:
        from misaki import ja
        from kokoro_onnx import Kokoro
        _g2p = ja.JAG2P()
        _kokoro = Kokoro(str(KOKORO_ONNX), str(KOKORO_VOICES))
    return _g2p, _kokoro

def synth_ja(text: str, mp3: Path):
    import soundfile as sf
    g2p, kokoro = get_ja_engine()
    spoken = FURI.sub("", text)
    phonemes = g2p(spoken)
    audio, sr = kokoro.create(phonemes, voice="jf_alpha", speed=0.92, is_phonemes=True)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav = Path(tmp.name)
    try:
        sf.write(wav, audio, sr)
        to_mp3(wav, mp3)
    finally:
        wav.unlink(missing_ok=True)

def save():
    pub = sum(1 for e in DATA["episodes"] if e.get("published"))
    DATA["counts"]["published"] = pub
    DATA_PATH.write_text(json.dumps(DATA, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

def main():
    if not PIPER.exists() or not PIPER_MODEL.exists() or not KOKORO_ONNX.exists():
        raise SystemExit("TTS tools are missing under tools/. Need Piper en_US-ljspeech-medium and Kokoro-82M.")
    eps = DATA["episodes"]
    pending = []
    reused = 0
    for ep in eps:
        mp3 = OUT / f"{ep['slug']}.mp3"
        if mp3.exists() and mp3.stat().st_size > 10_000:
            if ep["slug"] in PROTECTED and ep.get("audio") and ep.get("duration_sec") and ep.get("published"):
                reused += 1
                continue
            # reuse existing file, never overwrite
            ep["audio"] = f"/assets/audio/{ep['slug']}.mp3"
            ep["duration_sec"] = duration_sec(mp3)
            ep["published"] = True
            reused += 1
            continue
        pending.append(ep)
    print(f"existing usable files: {reused}; to synthesize: {len(pending)}", flush=True)
    if reused:
        save()
    started = time.time()
    for i, ep in enumerate(pending, 1):
        mp3 = OUT / f"{ep['slug']}.mp3"
        if ep["slug"] in PROTECTED:
            raise SystemExit(f"refusing to synthesize protected sample {ep['slug']}")
        text = ep["script_source"]
        t0 = time.time()
        print(f"[{i}/{len(pending)}] {ep['language']} {ep['slug']}", flush=True)
        if ep["language"] == "en":
            synth_en(text, mp3)
        elif ep["language"] == "ja":
            synth_ja(text, mp3)
        else:
            raise SystemExit("unsupported language " + ep["language"])
        if not mp3.exists() or mp3.stat().st_size <= 10_000:
            raise SystemExit(f"audio too small: {mp3}")
        ep["audio"] = f"/assets/audio/{ep['slug']}.mp3"
        ep["duration_sec"] = duration_sec(mp3)
        ep["published"] = True
        print(f"  {mp3.name} {ep['duration_sec']}s {mp3.stat().st_size} bytes {time.time()-t0:.1f}s", flush=True)
        if i % 5 == 0 or i == len(pending):
            save()
    print(f"done in {time.time()-started:.1f}s; published={DATA['counts']['published']}", flush=True)

if __name__ == "__main__":
    main()
