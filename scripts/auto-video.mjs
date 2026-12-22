import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SCENES_PATH = path.join(ROOT, "src", "data", "scenes.json");
const BGM_DIR = path.join(ROOT, "public", "bgm");
const SFX_DIR = path.join(ROOT, "public", "sfx");
const NO_RENDER = process.argv.includes("--no-render");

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
    `\n🚀 Auto-Video Pipeline: ${story.episodeTitle || story.topic} | BGM: ${bgmMood} (8%) | SFX: 12%\n`
  );

  // Single source of truth for snappy Myanmar Edge TTS with 0.25s silent pause
  execFileSync("python3", [path.join(ROOT, "scripts", "generate-tts.py")], {
    stdio: "inherit",
  });

  if (!NO_RENDER) {
    console.log("\n🎬 Rendering out/video.mp4 with Remotion...\n");
    execFileSync("npx", ["remotion", "render", "MyanmarStory", "out/video.mp4"], {
      stdio: "inherit",
    });
    console.log("\n🎉 Done! Output saved to out/video.mp4");
  }
}

main();
