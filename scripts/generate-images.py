"""Generate 3D Pixar-style vertical (1080x1920) scene images via Pollinations.ai.

Reads `src/data/scenes.json`, appends the exact Pixar Myanmar cinematic style
suffix to every scene's `image_prompt`, downloads each image with 3 retries to
`public/scenes/scene_<i>.jpg`, and updates `scene["imageFile"]` in scenes.json.

Usage:
  python3 scripts/generate-images.py             # Skip unchanged cached scenes
  python3 scripts/generate-images.py --force     # Force regenerate all images
"""

import hashlib
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.getcwd()
SCENES_PATH = os.path.join(ROOT, "src", "data", "scenes.json")
OUT_DIR = os.path.join(ROOT, "public", "scenes")
MANIFEST_PATH = os.path.join(OUT_DIR, ".manifest.json")

WIDTH = 1080
HEIGHT = 1920
MAX_RETRIES = 3
TIMEOUT_SEC = 60
MIN_IMAGE_BYTES = 8 * 1024

STYLE_SUFFIX = (
    ", 3D Pixar animation movie style, expressive characters, "
    "authentic Myanmar cultural setting, warm cinematic lighting, 8k render"
)

USER_AGENT = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)


def build_full_prompt(raw_prompt: str) -> str:
    cleaned = raw_prompt.strip().rstrip(",").strip()
    if "3D Pixar animation movie style" in cleaned:
        return cleaned
    return f"{cleaned}{STYLE_SUFFIX}"


def prompt_hash(prompt: str, seed: int) -> str:
    return hashlib.sha256(f"{prompt}|{WIDTH}x{HEIGHT}|{seed}".encode("utf-8")).hexdigest()[:16]


def is_valid_image_bytes(data: bytes) -> bool:
    if len(data) < MIN_IMAGE_BYTES:
        return False
    # JPEG, PNG, or WebP magic headers
    if data[:3] == b"\xff\xd8\xff":
        return True
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return True
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return True
    return False


def build_candidate_urls(full_prompt: str, seed: int, attempt: int) -> str:
    encoded = urllib.parse.quote(full_prompt, safe="")
    if attempt == 1:
        return (
            f"https://image.pollinations.ai/prompt/{encoded}"
            f"?width={WIDTH}&height={HEIGHT}&nologo=true&enhance=true&model=flux&seed={seed}"
        )
    if attempt == 2:
        return (
            f"https://image.pollinations.ai/prompt/{encoded}"
            f"?width={WIDTH}&height={HEIGHT}&nologo=true&seed={seed}"
        )
    return (
        f"https://pollinations.ai/p/{encoded}"
        f"?width={WIDTH}&height={HEIGHT}&nologo=true&seed={seed}"
    )


def download_image(full_prompt: str, out_path: str, seed: int) -> None:
    last_err: Exception | None = None
    for attempt in range(1, MAX_RETRIES + 1):
        url = build_candidate_urls(full_prompt, seed, attempt)
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT_SEC) as resp:
                status = getattr(resp, "status", 200)
                if status != 200:
                    raise RuntimeError(f"HTTP {status}")
                data = resp.read()
                if not is_valid_image_bytes(data):
                    raise RuntimeError(
                        f"Response is not a valid image ({len(data)} bytes)"
                    )
                with open(out_path, "wb") as f:
                    f.write(data)
                return
        except (urllib.error.URLError, TimeoutError, OSError, RuntimeError) as exc:
            last_err = exc
            print(
                f"    Retry {attempt}/{MAX_RETRIES} failed: {exc}",
                file=sys.stderr,
            )
            if attempt < MAX_RETRIES:
                time.sleep(2 * attempt)
    raise RuntimeError(
        f"Failed to download image after {MAX_RETRIES} retries: {last_err}"
    )


def load_manifest() -> dict:
    if not os.path.exists(MANIFEST_PATH):
        return {}
    try:
        with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def save_manifest(manifest: dict) -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
        f.write("\n")


def main() -> None:
    force = "--force" in sys.argv
    if not os.path.exists(SCENES_PATH):
        raise FileNotFoundError(f"Missing scenes file: {SCENES_PATH}")

    os.makedirs(OUT_DIR, exist_ok=True)
    manifest = load_manifest()

    with open(SCENES_PATH, "r", encoding="utf-8") as f:
        story = json.load(f)

    scenes = story.get("scenes", [])
    if not scenes:
        print("No scenes found in src/data/scenes.json.")
        return

    print(f"Generating 3D Pixar images ({WIDTH}x{HEIGHT}) via Pollinations.ai...")

    updated_manifest: dict = {}
    for idx, scene in enumerate(scenes):
        raw_prompt = (scene.get("image_prompt") or "").strip()
        if not raw_prompt:
            # Safe fallback prompt if a legacy scene omitted image_prompt
            raw_prompt = (
                scene.get("caption")
                or story.get("topic")
                or "Expressive Myanmar friends talking together on a warm Yangon street"
            )
            scene["image_prompt"] = raw_prompt

        full_prompt = build_full_prompt(raw_prompt)
        seed = int(scene.get("seed", 1000 + idx * 37))
        filename = f"scene_{idx}.jpg"
        out_path = os.path.join(OUT_DIR, filename)
        rel_path = f"scenes/{filename}"
        digest = prompt_hash(full_prompt, seed)

        cached = (
            not force
            and manifest.get(filename) == digest
            and os.path.exists(out_path)
            and os.path.getsize(out_path) >= MIN_IMAGE_BYTES
        )

        if cached:
            print(f"  [scene_{idx}] cached ({os.path.getsize(out_path) / 1024:.0f} KB)")
        else:
            print(f"  [scene_{idx}] downloading -> {rel_path}")
            download_image(full_prompt, out_path, seed)
            print(f"  OK [scene_{idx}] saved ({os.path.getsize(out_path) / 1024:.0f} KB)")
            # Brief courtesy delay between requests to reduce rate-limiting
            if idx < len(scenes) - 1:
                time.sleep(1.0)

        scene["imageFile"] = rel_path
        updated_manifest[filename] = digest

    # Remove stale scene_N.jpg files when story scene count shrinks
    valid_files = {f"scene_{i}.jpg" for i in range(len(scenes))}
    for existing in os.listdir(OUT_DIR):
        if (
            existing.startswith("scene_")
            and existing.endswith(".jpg")
            and existing not in valid_files
        ):
            try:
                os.remove(os.path.join(OUT_DIR, existing))
            except OSError:
                pass

    save_manifest(updated_manifest)
    with open(SCENES_PATH, "w", encoding="utf-8") as f:
        json.dump(story, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(f"Synced {len(scenes)} 3D scene images -> public/scenes/")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)
