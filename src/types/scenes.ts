export type CharacterRole = "boss" | "narrator" | "employee";

export type CharacterGesture =
  | "neutral"
  | "pointing"
  | "shocked"
  | "sad"
  | "smug";

export type HeadMotion = "idle" | "nod" | "shake";

export type SceneBackground = "brick" | "office" | "street" | "warm";

export type StoryStage =
  | "setup"
  | "irony"
  | "micro_scene"
  | "escalation"
  | "punchline";

export interface BaseScene {
  id: string;
  stage: StoryStage;
  durationInFrames: number;
  topicBadge?: string;
  caption: string;
  captionHighlight?: string;
  voiceover?: string;
  background?: SceneBackground;
}

export interface CharacterTalkScene extends BaseScene {
  type: "character_talk";
  character: CharacterRole;
  gesture: CharacterGesture;
  talking: boolean;
  headMotion?: HeadMotion;
  characterName?: string;
  quoteBubble?: string;
  accentColor?: string;
}

export interface ChatMessage {
  id: string;
  sender: "boss" | "employee";
  senderName: string;
  text: string;
  time: string;
  appearAtFrame: number;
  status?: "sent" | "delivered" | "seen";
  typingDurationFrames?: number;
}

export interface ChatUIScene extends BaseScene {
  type: "chat_ui";
  app: "viber" | "messenger";
  chatTitle: string;
  chatSubtitle: string;
  contactRole: CharacterRole;
  messages: ChatMessage[];
  sideReaction?: {
    character: CharacterRole;
    gesture: CharacterGesture;
  };
}

export interface InfoCardItem {
  label: string;
  value: string;
  icon?: string;
  highlight?: "none" | "good" | "bad" | "warning";
  appearAtFrame: number;
}

export interface InfoCardScene extends BaseScene {
  type: "info_card";
  cardVariant: "job_post" | "payslip" | "checklist";
  cardTag: string;
  cardTitle: string;
  cardSubtitle?: string;
  items: InfoCardItem[];
  footerNote?: string;
  footerLabel?: string;
  footerValue?: string;
  cornerCharacter?: {
    character: CharacterRole;
    gesture: CharacterGesture;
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

export type StoryScene =
  | CharacterTalkScene
  | ChatUIScene
  | InfoCardScene
  | DialogueScene;

export interface StoryData {
  seriesTitle: string;
  episodeTitle: string;
  topic: string;
  fps: number;
  width: number;
  height: number;
  scenes: StoryScene[];
}
