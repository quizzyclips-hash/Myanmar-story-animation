export type CharacterRole = "boss" | "narrator" | "employee";

export type CharacterGesture =
  | "neutral"
  | "pointing"
  | "shocked"
  | "sad"
  | "smug";

export type HeadMotion = "idle" | "nod" | "shake";

export type SkyMood = "day" | "sunset" | "night" | "indoor";

export type StoryStage =
  | "setup"
  | "irony"
  | "micro_scene"
  | "escalation"
  | "punchline";

export interface CameraMotion {
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
}

export interface DynamicBackgroundConfig {
  sky_mood: SkyMood;
  far_elements: string[];
  mid_elements: string[];
  near_elements: string[];
  moving_objects?: string[];
  camera?: CameraMotion;
  accent_color?: string;
  wall_color?: string;
}

export type SfxType = "pop" | "whoosh" | "ding" | "twist" | "none";

export interface VisualPopupItem {
  icon: string;
  headline: string;
  sublabel?: string;
  color?: "amber" | "coral" | "red" | "teal" | "purple" | "green" | "slate";
  sfx?: SfxType;
  startFrame: number;
  endFrame?: number;
}

export interface BaseScene {
  id: string;
  stage: StoryStage;
  durationInFrames: number;
  caption: string;
  captionHighlight?: string;
  voiceover?: string;
  voice?: string;
  voiceRate?: string;
  audioFile?: string;
  audioDurationSec?: number;
  transitionSfx?: SfxType;
  engagementQuestion?: string;
  background: DynamicBackgroundConfig;
}

export interface CharacterTalkScene extends BaseScene {
  type: "character_talk";
  character: CharacterRole;
  characterName?: string;
  gesture: CharacterGesture;
  talking: boolean;
  headMotion?: HeadMotion;
  characterPosition?: "center" | "left" | "right";
  popups?: VisualPopupItem[];
}

export interface StatPopupScene extends BaseScene {
  type: "stat_popup";
  popups: VisualPopupItem[];
  character?: {
    role: CharacterRole;
    gesture: CharacterGesture;
    headMotion?: HeadMotion;
    talking?: boolean;
  };
}

export interface DialogueTurn {
  speaker: CharacterRole;
  speakerName: string;
  text: string;
  gesture: CharacterGesture;
  headMotion?: HeadMotion;
  startFrame: number;
  endFrame: number;
  voice?: string;
  voiceRate?: string;
  audioFile?: string;
  audioDurationSec?: number;
  sfx?: SfxType;
  popup?: {
    icon: string;
    headline: string;
    color?: VisualPopupItem["color"];
    sfx?: SfxType;
  };
}

export interface DialogueScene extends BaseScene {
  type: "dialogue";
  leftCharacter: {
    role: CharacterRole;
    name: string;
    defaultGesture: CharacterGesture;
  };
  rightCharacter: {
    role: CharacterRole;
    name: string;
    defaultGesture: CharacterGesture;
  };
  turns: DialogueTurn[];
}

// Legacy optional types kept compatible — rendered through Big Visual Pop-up UI
export interface LegacyCardScene extends BaseScene {
  type: "info_card";
  popups: VisualPopupItem[];
  character?: {
    role: CharacterRole;
    gesture: CharacterGesture;
    headMotion?: HeadMotion;
  };
}

export interface LegacyChatScene extends BaseScene {
  type: "chat_ui";
  popups: VisualPopupItem[];
  character?: {
    role: CharacterRole;
    gesture: CharacterGesture;
    headMotion?: HeadMotion;
  };
}

export type StoryScene =
  | CharacterTalkScene
  | StatPopupScene
  | DialogueScene
  | LegacyCardScene
  | LegacyChatScene;

export type BgmMood = "emotional" | "calm" | "comedy";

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
  scenes: StoryScene[];
}
