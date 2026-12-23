export type CameraMotionType =
  | "zoom_in"
  | "zoom_out"
  | "pan_left"
  | "pan_right"
  | "shake";

export type ParticleOverlayType =
  | "none"
  | "rain"
  | "dust"
  | "sparkles"
  | "bokeh";

export type SfxType = "pop" | "whoosh" | "ding" | "twist" | "none";

export type BgmMood = "emotional" | "calm" | "comedy";

export type StoryStage =
  | "hook"
  | "setup"
  | "irony"
  | "micro_scene"
  | "escalation"
  | "punchline"
  | "ending";

export type SpeakerRole =
  | "narrator"
  | "male"
  | "female"
  | "boss"
  | "employee";

export interface RedCircleHighlight {
  /** Horizontal center position as percentage of frame width (0 - 100). */
  x: number;
  /** Vertical center position as percentage of frame height (0 - 100). */
  y: number;
  /** Circle radius in pixels on 1080x1920 canvas (default: 120). */
  radius?: number;
  /** Optional short pill label beside the red circle. */
  label?: string;
  /** Frame offset within the scene when the red circle starts drawing. */
  startFrame?: number;
  /** Optional frame offset when the highlight fades out. */
  endFrame?: number;
  /** Optional stroke color override (default: #EF4444). */
  color?: string;
  sfx?: SfxType;
}

export interface VisualPopupItem {
  icon: string;
  headline: string;
  sublabel?: string;
  color?: "amber" | "coral" | "red" | "teal" | "purple" | "green" | "slate";
  sfx?: SfxType;
  startFrame?: number;
  endFrame?: number;
}

export interface DialogueTurn {
  speaker: SpeakerRole;
  speakerName: string;
  text: string;
  voice?: string;
  voiceRate?: string;
  audioFile?: string;
  audioDurationSec?: number;
  startFrame: number;
  endFrame: number;
  sfx?: SfxType;
  popup?: {
    icon: string;
    headline: string;
    color?: VisualPopupItem["color"];
    sfx?: SfxType;
  };
}

export interface StoryScene {
  id: string;
  stage: StoryStage;
  durationInFrames: number;
  /** English prompt sent to Pollinations.ai; style suffix is auto-appended. */
  image_prompt: string;
  /** Relative path under public/, e.g. "scenes/scene_0.jpg". */
  imageFile?: string;
  seed?: number;
  camera_motion: CameraMotionType;
  particles?: ParticleOverlayType;
  red_circle?: RedCircleHighlight;
  caption: string;
  captionHighlight?: string;
  speakerLabel?: string;
  voiceover?: string;
  voice?: string;
  voiceRate?: string;
  audioFile?: string;
  audioDurationSec?: number;
  audioStartFrame?: number;
  sfx?: SfxType;
  transitionSfx?: SfxType;
  popups?: VisualPopupItem[];
  turns?: DialogueTurn[];
}

export interface OutroConfig {
  /** Duration in frames (defaults to 2 * fps = 60 frames = 2 seconds). */
  durationInFrames?: number;
  headline: string;
  sublabel?: string;
  cta?: string;
  accentColor?: string;
}

export interface StoryData {
  seriesTitle: string;
  episodeTitle: string;
  topic: string;
  fps: number;
  width: number;
  height: number;
  bgm_mood?: BgmMood;
  voiceRate?: string;
  engagementQuestion?: string;
  outro?: OutroConfig;
  scenes: StoryScene[];
}
