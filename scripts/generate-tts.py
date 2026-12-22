"""Generate snappy Myanmar Edge TTS MP3 files with a 0.25s silent pause between scenes.

Reads src/data/scenes.json, generates MP3 files into public/audio/,
measures exact durations via mutagen, updates frame timings in scenes.json
so there is only a crisp 0.25s silent gap between consecutive scenes/turns.
"""

import json
import math
import os
import shutil
import subprocess
import sys

from mutagen.mp3 import MP3

ROOT = os.getcwd()
SCENES_PATH = os.path.join(ROOT, "src", "data", "scenes.json")
AUDIO_DIR = os.path.join(ROOT, "public", "audio")

# Snappy TikTok pacing: 0.25s total silent pause between scenes (0.05s lead-in + 0.20s tail)
SILENT_PAUSE_SEC = 0.25
AUDIO_LEAD_IN_SEC = 0.05
AUDIO_TAIL_PAD_SEC = SILENT_PAUSE_SEC - AUDIO_LEAD_IN_SEC  # 0.20s
DIALOGUE_TURN_GAP_SEC = 0.25
MIN_SCENE_SEC = 1.6


def default_voice_for_role(role: str) -> str:
    if role in ("boss", "employee"):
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
        popups[0]["startFrame"] = min(int(popups[0].get("startFrame", 4)), 6)
        if popups[0].get("endFrame") is not None:
            popups[0]["endFrame"] = max(popups[0]["startFrame"] + 20, duration_in_frames - 2)
        return
    usable = max(40, duration_in_frames - 8)
    slot = usable // len(popups)
    for idx, popup in enumerate(popups):
        popup["startFrame"] = 3 + idx * slot
        popup["endFrame"] = (
            duration_in_frames - 2 if idx == len(popups) - 1 else 3 + (idx + 1) * slot - 2
        )


def main() -> None:
    if not os.path.exists(SCENES_PATH):
        raise FileNotFoundError(f"Missing scenes file: {SCENES_PATH}")

    shutil.rmtree(AUDIO_DIR, ignore_errors=True)
    os.makedirs(AUDIO_DIR, exist_ok=True)

    with open(SCENES_PATH, "r", encoding="utf-8") as f:
        story = json.load(f)

    fps = int(story.get("fps", 30))
    default_rate = story.get("voiceRate", "+5%")
    total_frames = 0

    print(
        f"Generating Myanmar Edge TTS (silent pause={SILENT_PAUSE_SEC:.2f}s, rate={default_rate})..."
    )

    for scene in story.get("scenes", []):
        if scene.get("type") == "dialogue" and scene.get("turns"):
            cursor_frame = round(AUDIO_LEAD_IN_SEC * fps)
            scene.pop("audioFile", None)
            scene.pop("audioDurationSec", None)

            for i, turn in enumerate(scene["turns"]):
                voice = turn.get("voice") or scene.get("voice") or default_voice_for_role(turn["speaker"])
                rate = turn.get("voiceRate") or scene.get("voiceRate") or default_rate
                filename = f"{scene['id']}-turn-{i}.mp3"
                full_path = os.path.join(AUDIO_DIR, filename)

                print(f"  [{scene['id']} #{i + 1}] {voice} -> {turn['text']}")
                generate_tts(turn["text"], voice, rate, full_path)
                sec = get_mp3_duration_sec(full_path)
                dur_frames = math.ceil(sec * fps)

                turn["voice"] = voice
                turn["audioFile"] = f"audio/{filename}"
                turn["audioDurationSec"] = round(sec, 3)
                turn["startFrame"] = cursor_frame
                turn["endFrame"] = cursor_frame + dur_frames + round(0.08 * fps)

                cursor_frame = turn["endFrame"] + round(DIALOGUE_TURN_GAP_SEC * fps)

            # Tighten trailing gap right after final turn to AUDIO_TAIL_PAD_SEC
            scene["durationInFrames"] = max(
                math.ceil(MIN_SCENE_SEC * fps),
                cursor_frame - round(DIALOGUE_TURN_GAP_SEC * fps) + round(AUDIO_TAIL_PAD_SEC * fps),
            )
            total_frames += scene["durationInFrames"]
            print(f"  OK {scene['id']}: {scene['durationInFrames'] / fps:.2f}s ({scene['durationInFrames']}f)")
        else:
            text = (scene.get("voiceover") or scene.get("caption") or "").strip()
            if not text:
                continue

            char_cfg = scene.get("character")
            role = (
                char_cfg.get("role", "narrator")
                if isinstance(char_cfg, dict)
                else (char_cfg if isinstance(char_cfg, str) else "narrator")
            )
            voice = scene.get("voice") or default_voice_for_role(role)
            rate = scene.get("voiceRate") or default_rate
            filename = f"{scene['id']}.mp3"
            full_path = os.path.join(AUDIO_DIR, filename)

            print(f"  [{scene['id']}] {voice} -> {text}")
            generate_tts(text, voice, rate, full_path)
            sec = get_mp3_duration_sec(full_path)
            dur_frames = max(
                math.ceil(MIN_SCENE_SEC * fps),
                math.ceil((AUDIO_LEAD_IN_SEC + sec + AUDIO_TAIL_PAD_SEC) * fps),
            )

            scene["voice"] = voice
            scene["audioFile"] = f"audio/{filename}"
            scene["audioDurationSec"] = round(sec, 3)
            scene["durationInFrames"] = dur_frames
            sync_popups(scene.get("popups"), dur_frames)

            total_frames += dur_frames
            print(
                f"  OK {scene['id']}: audio={sec:.2f}s -> scene={dur_frames / fps:.2f}s ({dur_frames}f)"
            )

    with open(SCENES_PATH, "w", encoding="utf-8") as f:
        json.dump(story, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(
        f"Synced {len(story['scenes'])} scenes -> total {total_frames / fps:.2f}s ({total_frames} frames @ {fps}fps)"
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)
