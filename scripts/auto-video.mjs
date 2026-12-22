import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SCENES_PATH = path.join(ROOT, "src", "data", "scenes.json");
const AUDIO_DIR = path.join(ROOT, "public", "audio");
const NO_RENDER = process.argv.includes("--no-render");

const AUDIO_LEAD_IN_SEC = 0.2;
const AUDIO_TAIL_PAD_SEC = 0.45;
const DIALOGUE_TURN_GAP_SEC = 0.35;
const MIN_SCENE_SEC = 2.6;

function defaultVoiceForRole(role) {
  if (role === "boss" || role === "employee") {
    return "my-MM-ThihaNeural";
  }
  return "my-MM-NilarNeural";
}

function generateTts(text, voice, rate, outPath) {
  const args = [
    "--voice",
    voice,
    "--text",
    text,
    "--write-media",
    outPath,
  ];
  if (rate) {
    args.push(`--rate=${rate}`);
  }
  execFileSync("edge-tts", args, { stdio: "inherit" });
}

function getMp3DurationSec(filePath) {
  const out = execFileSync(
    "python3",
    [
      "-c",
      `import sys; from mutagen.mp3 import MP3; print(f"{MP3(sys.argv[1]).info.length:.4f}")`,
      filePath,
    ],
    { encoding: "utf8" }
  ).trim();
  const sec = Number(out);
  if (!Number.isFinite(sec) || sec <= 0) {
    throw new Error(`Could not read MP3 duration for ${filePath} (got: ${out})`);
  }
  return sec;
}

function syncPopupsToDuration(popups, durationInFrames) {
  if (!Array.isArray(popups) || popups.length === 0) return;
  if (popups.length === 1) {
    popups[0].startFrame = Math.min(popups[0].startFrame ?? 10, 18);
    if (popups[0].endFrame !== undefined) {
      popups[0].endFrame = Math.max(popups[0].startFrame + 30, durationInFrames - 6);
    }
    return;
  }
  // Evenly distribute multiple pop-ups across the synced audio duration
  const usable = Math.max(60, durationInFrames - 18);
  const slot = Math.floor(usable / popups.length);
  popups.forEach((p, idx) => {
    p.startFrame = 8 + idx * slot;
    p.endFrame =
      idx === popups.length - 1
        ? durationInFrames - 6
        : 8 + (idx + 1) * slot - 4;
  });
}

const BGM_DIR = path.join(ROOT, "public", "bgm");
const REQUIRED_BGM_FILES = [
  "emotional_lofi.wav",
  "calm_rain.wav",
  "upbeat_comedy.wav",
];

function ensureBgmFiles() {
  const missing = REQUIRED_BGM_FILES.filter(
    (name) => !fs.existsSync(path.join(BGM_DIR, name))
  );
  if (missing.length === 0) return;
  console.log(
    `🎵 Missing BGM files (${missing.join(", ")}) — running scripts/generate-bgm.py...`
  );
  execFileSync("python3", [path.join(ROOT, "scripts", "generate-bgm.py")], {
    stdio: "inherit",
  });
}

function main() {
  if (!fs.existsSync(SCENES_PATH)) {
    throw new Error(`Missing scenes file: ${SCENES_PATH}`);
  }

  // Ensure copyright-free ambient BGM tracks exist before rendering
  ensureBgmFiles();

  // Clean and recreate public/audio
  fs.rmSync(AUDIO_DIR, { recursive: true, force: true });
  fs.mkdirSync(AUDIO_DIR, { recursive: true });

  const story = JSON.parse(fs.readFileSync(SCENES_PATH, "utf8"));
  const fps = Number(story.fps) || 30;
  const defaultRate = story.voiceRate || "-4%";
  const bgmMood = story.bgm_mood || "emotional";

  console.log(`\n🎙️  Generating Myanmar Edge TTS audio for: ${story.episodeTitle || story.topic}`);
  console.log(`   FPS: ${fps} | Default rate: ${defaultRate} | BGM mood: ${bgmMood} (volume 8%)\n`);

  let totalFrames = 0;

  for (const scene of story.scenes) {
    if (scene.type === "dialogue" && Array.isArray(scene.turns) && scene.turns.length > 0) {
      let cursorFrame = Math.round(AUDIO_LEAD_IN_SEC * fps);
      delete scene.audioFile;
      delete scene.audioDurationSec;

      for (let i = 0; i < scene.turns.length; i++) {
        const turn = scene.turns[i];
        const voice = turn.voice || scene.voice || defaultVoiceForRole(turn.speaker);
        const rate = turn.voiceRate || scene.voiceRate || defaultRate;
        const filename = `${scene.id}-turn-${i}.mp3`;
        const fullPath = path.join(AUDIO_DIR, filename);

        console.log(`   [${scene.id} #${i + 1}] ${voice} → "${turn.text}"`);
        generateTts(turn.text, voice, rate, fullPath);
        const sec = getMp3DurationSec(fullPath);
        const durFrames = Math.ceil(sec * fps);

        turn.voice = voice;
        turn.audioFile = `audio/${filename}`;
        turn.audioDurationSec = Number(sec.toFixed(3));
        turn.startFrame = cursorFrame;
        turn.endFrame = cursorFrame + durFrames + 6;

        cursorFrame = turn.endFrame + Math.round(DIALOGUE_TURN_GAP_SEC * fps);
      }

      scene.durationInFrames = Math.max(
        Math.ceil(MIN_SCENE_SEC * fps),
        cursorFrame + Math.round(0.35 * fps)
      );
      totalFrames += scene.durationInFrames;
      console.log(`   ✅ ${scene.id}: ${(scene.durationInFrames / fps).toFixed(2)}s (${scene.durationInFrames}f)\n`);
    } else {
      const text = (scene.voiceover || scene.caption || "").trim();
      if (!text) continue;

      const role =
        scene.character?.role ||
        (typeof scene.character === "string" ? scene.character : "narrator");
      const voice = scene.voice || defaultVoiceForRole(role);
      const rate = scene.voiceRate || defaultRate;
      const filename = `${scene.id}.mp3`;
      const fullPath = path.join(AUDIO_DIR, filename);

      console.log(`   [${scene.id}] ${voice} → "${text}"`);
      generateTts(text, voice, rate, fullPath);
      const sec = getMp3DurationSec(fullPath);
      const durFrames = Math.max(
        Math.ceil(MIN_SCENE_SEC * fps),
        Math.ceil((AUDIO_LEAD_IN_SEC + sec + AUDIO_TAIL_PAD_SEC) * fps)
      );

      scene.voice = voice;
      scene.audioFile = `audio/${filename}`;
      scene.audioDurationSec = Number(sec.toFixed(3));
      scene.durationInFrames = durFrames;
      syncPopupsToDuration(scene.popups, durFrames);

      totalFrames += durFrames;
      console.log(
        `   ✅ ${scene.id}: audio=${sec.toFixed(2)}s → scene=${(durFrames / fps).toFixed(2)}s (${durFrames}f)\n`
      );
    }
  }

  fs.writeFileSync(SCENES_PATH, JSON.stringify(story, null, 2) + "\n", "utf8");
  console.log(
    `📦 Synced ${story.scenes.length} scenes → total ${(totalFrames / fps).toFixed(2)}s (${totalFrames} frames @ ${fps}fps)`
  );
  console.log(`💾 Updated ${path.relative(ROOT, SCENES_PATH)}\n`);

  if (!NO_RENDER) {
    console.log("🎬 Rendering out/video.mp4 with Remotion...\n");
    execFileSync("npx", ["remotion", "render", "MyanmarStory", "out/video.mp4"], {
      stdio: "inherit",
    });
    console.log("\n🎉 Done! Output saved to out/video.mp4");
  }
}

main();
