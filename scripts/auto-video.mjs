import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SCENES_PATH = path.join(ROOT, "src", "data", "scenes.json");
const BGM_DIR = path.join(ROOT, "public", "bgm");
const SFX_DIR = path.join(ROOT, "public", "sfx");

const args = process.argv.slice(2);
const NO_RENDER = args.includes("--no-render");
const SKIP_IMAGES = args.includes("--skip-images");
const FORCE_IMAGES = args.includes("--force-images") || args.includes("--force");

const REQUIRED_BGM_FILES = [
  "emotional_lofi.wav",
  "calm_rain.wav",
  "upbeat_comedy.wav",
];

const REQUIRED_SFX_FILES = [
  "pop.wav",
  "whoosh.wav",
  "ding.wav",
  "twist.wav",
];

function ensureAssets(dir, requiredFiles, generatorScript, label) {
  const missing = requiredFiles.filter(
    (name) => !fs.existsSync(path.join(dir, name))
  );
  if (missing.length === 0) return;
  console.log(
    `🔊 Missing ${label} files (${missing.join(", ")}) — running ${generatorScript}...`
  );
  execFileSync("python3", [path.join(ROOT, generatorScript)], {
    stdio: "inherit",
  });
}

function main() {
  if (!fs.existsSync(SCENES_PATH)) {
    throw new Error(`Missing scenes file: ${SCENES_PATH}`);
  }

  ensureAssets(BGM_DIR, REQUIRED_BGM_FILES, "scripts/generate-bgm.py", "BGM");
  ensureAssets(SFX_DIR, REQUIRED_SFX_FILES, "scripts/generate-sfx.py", "SFX");

  const story = JSON.parse(fs.readFileSync(SCENES_PATH, "utf8"));
  const bgmMood = story.bgm_mood || "emotional";
  console.log(
    `\n🚀 Auto-Video Pipeline (3D Pixar + Remotion Motion)\n` +
      `   Episode: ${story.episodeTitle || story.topic}\n` +
      `   BGM: ${bgmMood} (8%) | SFX: 12% | TTS gap: 0.05s (+12%)\n`
  );

  // Step 1: Generate 3D Pixar scene images via Pollinations.ai
  if (!SKIP_IMAGES) {
    console.log("🖼️  Step 1/3: scripts/generate-images.py");
    const imgArgs = [path.join(ROOT, "scripts", "generate-images.py")];
    if (FORCE_IMAGES) imgArgs.push("--force");
    execFileSync("python3", imgArgs, { stdio: "inherit" });
  } else {
    console.log("⏭️  Step 1/3: Skipped image generation (--skip-images)");
  }

  // Step 2: Generate snappy Myanmar Edge TTS audio (0.05s gap, +12%, phonetic EN->MY)
  console.log("\n🎙️  Step 2/3: scripts/generate-tts.py");
  execFileSync("python3", [path.join(ROOT, "scripts", "generate-tts.py")], {
    stdio: "inherit",
  });

  // Step 3: Render final vertical MP4 with Remotion
  if (!NO_RENDER) {
    console.log("\n🎬 Step 3/3: remotion render MyanmarStory out/video.mp4\n");
    execFileSync(
      "npx",
      ["remotion", "render", "MyanmarStory", "out/video.mp4", "--concurrency=2"],
      { stdio: "inherit" }
    );
    console.log("\n🎉 Done! Output saved to out/video.mp4");
  } else {
    console.log("\n⏭️  Step 3/3: Skipped render (--no-render)");
  }
}

main();
