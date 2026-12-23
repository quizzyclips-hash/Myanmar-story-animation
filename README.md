# Myanmar Story Animation (3D Pixar AI + Remotion)

TikTok / Reels / Shorts (`1080×1920`, `30fps`) အတွက် **3D Pixar AI Image + Remotion Dynamic Motion + Climax-First Viral Script** စနစ်ဖြင့် အလိုအလျောက် မြန်မာ ဇာတ်လမ်းတို ဗီဒီယိုများ ဖန်တီးပေးသည့် project ဖြစ်ပါတယ်။

## Pipeline Architecture

```text
src/data/scenes.json
   ├── 1. scripts/generate-images.py  → public/scenes/scene_0.jpg ... (Pollinations.ai, 3D Pixar 1080×1920, 3 retries)
   ├── 2. scripts/generate-tts.py     → public/audio/*.mp3 (Edge TTS, +12% rate, 0.05s gap, EN→MY phonetics)
   ├──    scripts/generate-bgm.py     → public/bgm/{emotional_lofi,calm_rain,upbeat_comedy}.wav (8% loop)
   ├──    scripts/generate-sfx.py     → public/sfx/{pop,whoosh,ding,twist}.wav (12%)
   └── 3. remotion render             → out/video.mp4 (Dynamic Motion + Red Circle + Particles + Pop Captions + 2s Outro)
```

## အဓိက Features များ

- **3D Pixar Image Generator (`scripts/generate-images.py`)**
  - `scenes.json` ထဲက Scene တိုင်းရဲ့ English `image_prompt` အဆုံးတွင် `", 3D Pixar animation movie style, expressive characters, authentic Myanmar cultural setting, warm cinematic lighting, 8k render"` ကို အလိုအလျောက် ပေါင်းထည့်ပေးပါတယ်
  - Pollinations.ai မှ `1080×1920` ပုံများကို `public/scenes/scene_<i>.jpg` အဖြစ် Retry 3 ကြိမ်ဖြင့် ဒေါင်းလုဒ်ဆွဲပေးပြီး prompt-hash caching (`public/scenes/.manifest.json`) ပါဝင်ပါတယ်
- **Dynamic Camera Motion (`src/components/SceneRenderer.tsx`)**
  - `camera_motion`: `"zoom_in" | "zoom_out" | "pan_left" | "pan_right" | "shake"`
  - **Red Circle Highlight (`red_circle`)**: SVG animated stroke ဖြင့် အရေးကြီးသော နေရာကို အနီရောင် စက်ဝိုင်း ဝိုင်းပြခြင်း
  - **Particle Overlays (`particles`)**: `"rain" | "dust" | "sparkles" | "bokeh" | "none"`
  - **Pop Captions**: အသံနှင့် ချိန်ကိုက်ပြီး စကားလုံး ၂–၃ လုံးချင်း ခုန်ထွက်မည့် caption ကို TikTok Safe Zone (**`bottom: 440px`**) တွင် ပြသပေးပါတယ်
- **Dedicated 2-Second Outro Card (`src/components/OutroCard.tsx`)**
  - စကားပြောခန်းအားလုံး ပြီးဆုံးမှသာ သီးသန့် **၂ စက္ကန့်** (`60 frames @ 30fps`) Comment Engagement Outro Card ပြသပေးပါတယ်
- **Ultra-Snappy Myanmar Edge TTS (`scripts/generate-tts.py`)**
  - Silent gap **`0.05s`**, default rate **`+12%`**, နှင့် အင်္ဂလိပ်စာလုံးများကို မြန်မာအသံထွက် (`PHONETIC_MAP`) အလိုအလျောက် ပြောင်းဖတ်ပေးပါတယ်
  - `my-MM-NilarNeural` (female/narrator) & `my-MM-ThihaNeural` (male/boss/employee)
- **Copyright-Free BGM & SFX**
  - BGM (`8%` volume loop): `emotional_lofi.wav`, `calm_rain.wav`, `upbeat_comedy.wav`
  - SFX (`12%` volume): `pop.wav`, `whoosh.wav`, `ding.wav`, `twist.wav`

## အသုံးပြုနည်း

```bash
# တစ်ကြောင်းတည်းဖြင့် 3D images -> Edge TTS -> MP4 render အပြည့်အစုံ
npm run auto-video

# Options
node scripts/auto-video.mjs --force-images   # ပုံအားလုံး အသစ်ပြန်ဆွဲရန်
node scripts/auto-video.mjs --skip-images    # ရှိပြီးသား ပုံများကို ပြန်သုံးရန်
node scripts/auto-video.mjs --no-render      # Images + TTS sync ပဲ run ရန်

# Remotion Studio preview & Typecheck
npm run dev
npm run typecheck
```

## Project Structure

```text
.agents/skills/
  ├── myanmar-satire-storytelling/SKILL.md   # Climax-First satire storytelling + 3D prompt rules (v2.0)
  └── myanmar-life-psychology/SKILL.md       # Warm psychology storytelling + 3D prompt rules (v2.0)
scripts/
  ├── auto-video.mjs                         # generate-images → generate-tts → remotion render
  ├── generate-images.py                     # Pollinations.ai 3D Pixar generator (3 retries)
  ├── generate-tts.py                        # Edge TTS (+12%, 0.05s gap, EN→MY phonetics)
  ├── generate-bgm.py                        # Procedural copyright-free ambient BGM generator
  └── generate-sfx.py                        # Procedural copyright-free SFX generator
src/
  ├── Composition.tsx                        # BGM loop (8%) + Scenes Series + 2s OutroCard
  ├── Root.tsx                               # 1080×1920 30fps composition registration
  ├── components/
  │   ├── SceneRenderer.tsx                  # Camera motion, red circle, particles, pop captions (440px)
  │   └── OutroCard.tsx                      # Dedicated 2-second engagement outro card
  ├── data/scenes.json                       # Active episode script + image prompts + motion config
  ├── lib/fonts.ts                           # Noto Sans Myanmar / Pyidaungsu font loader
  └── types/scenes.ts                        # TypeScript schema definitions
public/
  ├── scenes/                                # Generated 3D Pixar images (scene_0.jpg ...)
  ├── audio/                                 # Generated Edge TTS MP3 files
  ├── bgm/                                   # 3 copyright-free ambient BGM loops
  └── sfx/                                   # 4 copyright-free SFX tracks
out/
  ├── video.mp4                              # Final vertical MP4 video
  └── caption.txt                            # Auto-generated TikTok caption + hashtags
```

## Prerequisites

- Node.js 20+ & `npm install`
- Python 3.10+ with `edge-tts` and `mutagen`:
  ```bash
  pip install edge-tts mutagen
  ```
