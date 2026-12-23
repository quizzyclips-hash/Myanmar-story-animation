"""Generate ultra-snappy Myanmar Edge TTS MP3 files with 0.05s silent pause and English-to-Burmese phonetics.

Reads `src/data/scenes.json`, converts English words inside spoken text to
natural Burmese phonetic pronunciations, runs `edge-tts` at `rate="+12%"`,
measures exact durations via `mutagen`, and syncs frame timings in scenes.json
with only a crisp 0.05s silent gap between consecutive scenes/turns.
"""

import json
import math
import os
import re
import shutil
import subprocess
import sys

from mutagen.mp3 import MP3

ROOT = os.getcwd()
SCENES_PATH = os.path.join(ROOT, "src", "data", "scenes.json")
AUDIO_DIR = os.path.join(ROOT, "public", "audio")

# Ultra-snappy TikTok pacing: 0.05s total silent pause between scenes
SILENT_PAUSE_SEC = 0.05
AUDIO_LEAD_IN_SEC = 0.025
AUDIO_TAIL_PAD_SEC = 0.025
DIALOGUE_TURN_GAP_SEC = 0.05
DEFAULT_RATE = "+12%"
MIN_SCENE_SEC = 1.2

# English -> natural Burmese phonetic pronunciation mapping for Edge TTS
# (Multi-word phrases placed freely; matcher sorts longest-first!)
PHONETIC_MAP: dict[str, str] = {
    "google translate": "ဂူဂဲလ် ထရန်းစလိတ်",
    "write a caption": "ရိုက် အေ ကက်ပ်ရှင်",
    "write a post": "ရိုက် အေ ပို့စ်",
    "online shop": "အွန်လိုင်း ရှော့",
    "copy-paste": "ကော်ပီ ပေ့စ်",
    "copy paste": "ကော်ပီ ပေ့စ်",
    "time management": "တိုင်း မန်နေ့ချ်မန့်",
    "secret prompt": "ဆီးခရက် ပရောမ့်",
    "vip group": "ဗွီအိုင်ပီ ဂရု",
    "self-care": "ဆဲလ်ဖ် ကဲ",
    "self care": "ဆဲလ်ဖ် ကဲ",
    "people pleaser": "ပီးပဲလ် ပလီးဆား",
    "personal space": "ပါစနယ် စပေ့စ်",
    "we are family": "ဝီ အာ ဖန်မလီ",
    "overthinking": "အိုဗာ သင့်ကင်း",
    "messenger": "မက်ဆင်ဂျာ",
    "facebook": "ဖေ့စ်ဘွတ်",
    "youtube": "ယူကျူ့",
    "chatgpt": "ချက်ဂျီပီတီ",
    "tiktok": "တစ်ခ်တော့ခ်",
    "google": "ဂူဂဲလ်",
    "refund": "ရီဖန်း",
    "prompts": "ပရောမ့်စ်",
    "prompt": "ပရောမ့်",
    "caption": "ကက်ပ်ရှင်",
    "comment": "ကွန်မန့်",
    "profile": "ပရိုဖိုင်",
    "startup": "စတတ်အပ်",
    "manager": "မန်နေဂျာ",
    "meeting": "မီတင်",
    "deadline": "ဒက်ဒ်လိုင်း",
    "content": "ကွန်တန့်",
    "creator": "ခရီအေတာ",
    "burnout": "ဘန်းအောက်",
    "healing": "ဟီးလင်း",
    "message": "မက်ဆေ့ချ်",
    "online": "အွန်လိုင်း",
    "salary": "ဆယ်လရီ",
    "follow": "ဖောလိုး",
    "coffee": "ကော်ဖီ",
    "design": "ဒီဇိုင်း",
    "master": "မာစတာ",
    "secret": "ဆီးခရက်",
    "stress": "စထရက်စ်",
    "cancel": "ကန်ဆယ်",
    "order": "အော်ဒါ",
    "delivery": "ဒယ်လီဗာရီ",
    "group": "ဂရု",
    "viber": "ဗိုက်ဘာ",
    "video": "ဗီဒီယို",
    "bonus": "ဘိုးနပ်စ်",
    "share": "ရှယ်",
    "reply": "ရီပလိုင်း",
    "toxic": "တော့စ်ဆစ်",
    "inbox": "အင်ဘောက်စ်",
    "email": "အီးမေးလ်",
    "block": "ဘလော့",
    "wi-fi": "ဝိုင်ဖိုင်",
    "wifi": "ဝိုင်ဖိုင်",
    "zoom": "ဇွန်း",
    "link": "လင့်ခ်",
    "data": "ဒေတာ",
    "guru": "ဂုရု",
    "boss": "ဘော့စ်",
    "seen": "ဆင်းန်",
    "save": "ဆေ့ဗ်",
    "like": "လိုက်ခ်",
    "flex": "ဖလက်စ်",
    "vibes": "ဗိုက်စ်",
    "vibe": "ဗိုက်",
    "kpay": "ကေပေး",
    "wavepay": "ဝေ့ဗ်ပေး",
    "chat": "ချက်",
    "drama": "ဒရမ်မာ",
    "dollar": "ဒေါ်လာ",
    "dollars": "ဒေါ်လာ",
    "usd": "ဒေါ်လာ",
    "ybs": "ဝိုင်ဘီအက်စ်",
    "vip": "ဗွီအိုင်ပီ",
    "pdf": "ပီဒီအက်ဖ်",
    "kpi": "ကေပီအိုင်",
    "ceo": "စီအီးအို",
    "app": "အက်ပ်",
    "ads": "အက်စ်",
    "gpt": "ဂျီပီတီ",
    "ai": "အေအိုင်",
    "hr": "အိတ်ချ်အာ",
    "ot": "အိုတီ",
    "cb": "စီဘီ",
    "fb": "အက်ဖ်ဘီ",
    "ks": "ကျပ်",
    "pm": "ပီအမ်",
    "am": "အေအမ်",
}

_PHONETIC_PATTERN = re.compile(
    "|".join(
        f"(?<![A-Za-z]){re.escape(k)}(?![A-Za-z])"
        for k in sorted(PHONETIC_MAP.keys(), key=len, reverse=True)
    ),
    flags=re.IGNORECASE,
)


def to_phonetic_burmese(text: str) -> str:
    """Replace English terms with natural Burmese phonetic spellings for Edge TTS."""
    return _PHONETIC_PATTERN.sub(
        lambda m: PHONETIC_MAP[m.group(0).lower()],
        text,
    )


def default_voice_for_role(role: str) -> str:
    if role in ("boss", "employee", "male"):
        return "my-MM-ThihaNeural"
    return "my-MM-NilarNeural"


def generate_tts(text: str, voice: str, rate: str, out_path: str) -> None:
    cmd = ["edge-tts", "--voice", voice, "--text", text, "--write-media", out_path]
    if rate:
        cmd.append(f"--rate={rate}")
    subprocess.run(cmd, check=True)


def get_mp3_duration_sec(file_path: str) -> float:
    sec = float(MP3(file_path).info.length)
    if sec <= 0:
        raise ValueError(f"Invalid MP3 duration for {file_path}: {sec}")
    return sec


def sync_popups(popups: list | None, duration_in_frames: int) -> None:
    if not isinstance(popups, list) or len(popups) == 0:
        return
    if len(popups) == 1:
        popups[0]["startFrame"] = min(int(popups[0].get("startFrame", 3)), 4)
        if popups[0].get("endFrame") is not None:
            popups[0]["endFrame"] = max(popups[0]["startFrame"] + 16, duration_in_frames - 1)
        return
    usable = max(30, duration_in_frames - 4)
    slot = usable // len(popups)
    for idx, popup in enumerate(popups):
        popup["startFrame"] = 2 + idx * slot
        popup["endFrame"] = (
            duration_in_frames - 1 if idx == len(popups) - 1 else 2 + (idx + 1) * slot - 1
        )


def main() -> None:
    if not os.path.exists(SCENES_PATH):
        raise FileNotFoundError(f"Missing scenes file: {SCENES_PATH}")

    shutil.rmtree(AUDIO_DIR, ignore_errors=True)
    os.makedirs(AUDIO_DIR, exist_ok=True)

    with open(SCENES_PATH, "r", encoding="utf-8") as f:
        story = json.load(f)

    fps = int(story.get("fps", 30))
    default_rate = story.get("voiceRate") or DEFAULT_RATE
    lead_frames = round(AUDIO_LEAD_IN_SEC * fps)
    total_frames = 0

    print(
        f"Generating Myanmar Edge TTS (silent gap={SILENT_PAUSE_SEC:.2f}s, rate={default_rate})..."
    )

    for scene in story.get("scenes", []):
        turns = scene.get("turns")
        if isinstance(turns, list) and len(turns) > 0:
            cursor_frame = lead_frames
            scene.pop("audioFile", None)
            scene.pop("audioDurationSec", None)
            scene["audioStartFrame"] = lead_frames

            for i, turn in enumerate(turns):
                voice = (
                    turn.get("voice")
                    or scene.get("voice")
                    or default_voice_for_role(turn.get("speaker", "narrator"))
                )
                rate = turn.get("voiceRate") or scene.get("voiceRate") or default_rate
                raw_text = turn["text"].strip()
                spoken_text = to_phonetic_burmese(raw_text)
                filename = f"{scene['id']}-turn-{i}.mp3"
                full_path = os.path.join(AUDIO_DIR, filename)

                if spoken_text != raw_text:
                    print(f"  [{scene['id']} #{i + 1}] {voice} -> {spoken_text}  (from: {raw_text})")
                else:
                    print(f"  [{scene['id']} #{i + 1}] {voice} -> {spoken_text}")

                generate_tts(spoken_text, voice, rate, full_path)
                sec = get_mp3_duration_sec(full_path)
                dur_frames = math.ceil(sec * fps)

                turn["voice"] = voice
                turn["audioFile"] = f"audio/{filename}"
                turn["audioDurationSec"] = round(sec, 3)
                turn["startFrame"] = cursor_frame
                turn["endFrame"] = cursor_frame + dur_frames

                cursor_frame = turn["endFrame"] + max(1, round(DIALOGUE_TURN_GAP_SEC * fps))

            # Snap scene end right after final turn with tiny tail pad
            scene["durationInFrames"] = max(
                math.ceil(MIN_SCENE_SEC * fps),
                cursor_frame - max(1, round(DIALOGUE_TURN_GAP_SEC * fps)) + max(1, round(AUDIO_TAIL_PAD_SEC * fps)),
            )
            total_frames += scene["durationInFrames"]
            print(f"  OK {scene['id']}: {scene['durationInFrames'] / fps:.2f}s ({scene['durationInFrames']}f)")
        else:
            raw_text = (scene.get("voiceover") or scene.get("caption") or "").strip()
            if not raw_text:
                continue

            spoken_text = to_phonetic_burmese(raw_text)
            voice = scene.get("voice") or default_voice_for_role("narrator")
            rate = scene.get("voiceRate") or default_rate
            filename = f"{scene['id']}.mp3"
            full_path = os.path.join(AUDIO_DIR, filename)

            if spoken_text != raw_text:
                print(f"  [{scene['id']}] {voice} -> {spoken_text}  (from: {raw_text})")
            else:
                print(f"  [{scene['id']}] {voice} -> {spoken_text}")

            generate_tts(spoken_text, voice, rate, full_path)
            sec = get_mp3_duration_sec(full_path)
            dur_frames = max(
                math.ceil(MIN_SCENE_SEC * fps),
                math.ceil((AUDIO_LEAD_IN_SEC + sec + AUDIO_TAIL_PAD_SEC) * fps),
            )

            scene["voice"] = voice
            scene["audioFile"] = f"audio/{filename}"
            scene["audioDurationSec"] = round(sec, 3)
            scene["audioStartFrame"] = lead_frames
            scene["durationInFrames"] = dur_frames
            sync_popups(scene.get("popups"), dur_frames)

            total_frames += dur_frames
            print(
                f"  OK {scene['id']}: audio={sec:.2f}s -> scene={dur_frames / fps:.2f}s ({dur_frames}f)"
            )

    outro_frames = (
        int(story["outro"]["durationInFrames"])
        if isinstance(story.get("outro"), dict) and story["outro"].get("durationInFrames")
        else round(2 * fps)
    )
    total_with_outro = total_frames + outro_frames

    with open(SCENES_PATH, "w", encoding="utf-8") as f:
        json.dump(story, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(
        f"Synced {len(story['scenes'])} scenes ({total_frames / fps:.2f}s) + outro ({outro_frames / fps:.2f}s) "
        f"= total {total_with_outro / fps:.2f}s ({total_with_outro} frames @ {fps}fps)"
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)
