import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { RELIABLE_MYANMAR_FONT } from "../lib/fonts";
import type {
  CharacterTalkScene,
  DialogueScene,
  LegacyCardScene,
  LegacyChatScene,
  StatPopupScene,
  StoryScene,
  VisualPopupItem,
} from "../types/scenes";
import { Background25D } from "./Background25D";
import { Character } from "./Character";

/* -------------------------------------------------------------------------- */
/* Color Accent Map for Big Visual Pop-ups                                    */
/* -------------------------------------------------------------------------- */

const POPUP_THEMES: Record<
  NonNullable<VisualPopupItem["color"]>,
  { bg: string; border: string; glow: string; headline: string; badge: string }
> = {
  amber: {
    bg: "rgba(26, 22, 16, 0.72)",
    border: "rgba(251, 191, 36, 0.85)",
    glow: "0 20px 60px rgba(251, 191, 36, 0.28)",
    headline: "#FDE047",
    badge: "rgba(251, 191, 36, 0.2)",
  },
  coral: {
    bg: "rgba(32, 18, 18, 0.74)",
    border: "rgba(251, 113, 133, 0.85)",
    glow: "0 20px 60px rgba(244, 63, 94, 0.28)",
    headline: "#FDA4AF",
    badge: "rgba(244, 63, 94, 0.22)",
  },
  red: {
    bg: "rgba(38, 12, 16, 0.78)",
    border: "rgba(248, 113, 113, 0.9)",
    glow: "0 20px 64px rgba(239, 68, 68, 0.34)",
    headline: "#FCA5A5",
    badge: "rgba(239, 68, 68, 0.25)",
  },
  teal: {
    bg: "rgba(12, 28, 32, 0.76)",
    border: "rgba(45, 212, 191, 0.85)",
    glow: "0 20px 60px rgba(20, 184, 166, 0.28)",
    headline: "#5EEAD4",
    badge: "rgba(45, 212, 191, 0.2)",
  },
  purple: {
    bg: "rgba(24, 16, 40, 0.78)",
    border: "rgba(167, 139, 250, 0.9)",
    glow: "0 20px 64px rgba(139, 92, 246, 0.34)",
    headline: "#C4B5FD",
    badge: "rgba(139, 92, 246, 0.24)",
  },
  green: {
    bg: "rgba(12, 30, 20, 0.76)",
    border: "rgba(74, 222, 128, 0.85)",
    glow: "0 20px 60px rgba(34, 197, 94, 0.28)",
    headline: "#86EFAC",
    badge: "rgba(34, 197, 94, 0.22)",
  },
  slate: {
    bg: "rgba(18, 22, 32, 0.74)",
    border: "rgba(226, 232, 240, 0.65)",
    glow: "0 20px 56px rgba(15, 23, 42, 0.34)",
    headline: "#FFFFFF",
    badge: "rgba(255, 255, 255, 0.14)",
  },
};

/* -------------------------------------------------------------------------- */
/* Big Visual Pop-up Component (75px+ headline + giant icon)                  */
/* -------------------------------------------------------------------------- */

const BigVisualPopup: React.FC<{
  item: VisualPopupItem;
  top: number;
  compact?: boolean;
}> = ({ item, top, compact = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < item.startFrame) {
    return null;
  }
  if (item.endFrame !== undefined && frame > item.endFrame) {
    return null;
  }

  const theme = POPUP_THEMES[item.color ?? "amber"];

  const enter = spring({
    frame: frame - item.startFrame,
    fps,
    config: { damping: 12, stiffness: 165, mass: 0.85 },
  });

  const exitOpacity =
    item.endFrame !== undefined
      ? interpolate(frame, [item.endFrame - 10, item.endFrame], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  return (
    <div
      className="absolute left-0 right-0 flex justify-center px-10 z-30 pointer-events-none"
      style={{
        top,
        scale: `${0.72 + 0.28 * enter}`,
        translate: `0px ${(1 - enter) * 26}px`,
        opacity: Math.min(1, enter * 1.4) * exitOpacity,
        fontFamily: RELIABLE_MYANMAR_FONT,
      }}
    >
      <div
        className={`flex flex-col items-center text-center ${
          compact ? "rounded-[36px] px-10 py-6" : "rounded-[44px] px-12 py-8"
        }`}
        style={{
          backgroundColor: theme.bg,
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          border: `3px solid ${theme.border}`,
          boxShadow: `${theme.glow}, inset 0 1px 0 rgba(255,255,255,0.28)`,
          maxWidth: 920,
        }}
      >
        {/* Giant Icon Emblem */}
        <div
          className={`flex items-center justify-center rounded-full mb-3 ${
            compact ? "h-24 w-24 text-[62px]" : "h-32 w-32 text-[86px]"
          }`}
          style={{
            backgroundColor: theme.badge,
            border: `2px solid ${theme.border}`,
          }}
        >
          {item.icon}
        </div>

        {/* 1 Giant Punchy Headline or Number (75px+) */}
        <div
          className="font-black tracking-tight"
          style={{
            fontSize: compact ? 76 : 86,
            lineHeight: 1.18,
            color: theme.headline,
            textShadow: "0 4px 20px rgba(0,0,0,0.45)",
          }}
        >
          {item.headline}
        </div>

        {/* Optional concise 1-line sublabel */}
        {item.sublabel && (
          <div
            className="mt-3 text-[34px] font-bold text-white/95"
            style={{ lineHeight: 1.4 }}
          >
            {item.sublabel}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bottom Glassmorphism Caption Box (single clean subtitle location)          */
/* -------------------------------------------------------------------------- */

const HighlightedText: React.FC<{ text: string; highlight?: string }> = ({
  text,
  highlight,
}) => {
  if (!highlight || !text.includes(highlight)) {
    return <>{text}</>;
  }
  const parts = text.split(highlight);
  return (
    <>
      {parts.map((part, idx) => (
        <React.Fragment key={idx}>
          {part}
          {idx < parts.length - 1 && (
            <span style={{ color: "#FDE047" }}>{highlight}</span>
          )}
        </React.Fragment>
      ))}
    </>
  );
};

const GlassCaptionBox: React.FC<{
  caption: string;
  highlight?: string;
  speakerLabel?: string;
}> = ({ caption, highlight, speakerLabel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: { damping: 16, stiffness: 160 },
  });

  return (
    <div
      className="absolute left-0 right-0 flex justify-center px-11 z-40"
      style={{
        bottom: 112,
        translate: `0px ${(1 - enter) * 32}px`,
        opacity: enter,
        fontFamily: RELIABLE_MYANMAR_FONT,
      }}
    >
      <div
        className="w-full rounded-[32px] px-10 py-6 text-center relative"
        style={{
          backgroundColor: "rgba(12, 16, 28, 0.58)",
          backdropFilter: "blur(22px)",
          WebkitBackdropFilter: "blur(22px)",
          border: "2px solid rgba(255, 255, 255, 0.28)",
          boxShadow:
            "0 18px 48px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.34)",
        }}
      >
        {speakerLabel && (
          <div
            className="absolute -top-5 left-9 rounded-full px-5 py-1 text-[24px] font-extrabold text-zinc-950"
            style={{
              backgroundColor: "#FDE047",
              boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            }}
          >
            {speakerLabel}
          </div>
        )}
        <p
          className="text-[38px] font-bold text-white"
          style={{
            lineHeight: 1.56,
            textShadow: "0 2px 10px rgba(0,0,0,0.65)",
          }}
        >
          <HighlightedText text={caption} highlight={highlight} />
        </p>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 1. character_talk Layout (Tall ~60% Webtoon Character + Big Pop-up)        */
/* -------------------------------------------------------------------------- */

const CharacterTalkLayout: React.FC<{ scene: CharacterTalkScene }> = ({
  scene,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const audioStartFrame = Math.round(0.2 * fps);
  const audioEndFrame = scene.audioDurationSec
    ? audioStartFrame + Math.floor(scene.audioDurationSec * fps)
    : Infinity;
  const isSpeaking =
    scene.talking &&
    (!scene.audioFile || (frame >= audioStartFrame && frame <= audioEndFrame));

  const posClass =
    scene.characterPosition === "left"
      ? "justify-start pl-8"
      : scene.characterPosition === "right"
        ? "justify-end pr-8"
        : "justify-center";

  return (
    <AbsoluteFill>
      <Background25D config={scene.background} />

      {scene.audioFile && (
        <Sequence from={audioStartFrame}>
          <Audio src={staticFile(scene.audioFile)} />
        </Sequence>
      )}

      {/* Big Visual Pop-up cleanly above character face */}
      {scene.popups?.map((popup, idx) => (
        <BigVisualPopup key={idx} item={popup} top={140} compact />
      ))}

      {/* Tall Modern Webtoon Character (~60% of 1920px height = ~1165px) */}
      <div
        className={`absolute left-0 right-0 flex items-end ${posClass} z-20`}
        style={{ bottom: 200 }}
      >
        <Character
          role={scene.character}
          gesture={scene.gesture}
          talking={isSpeaking}
          headMotion={scene.headMotion ?? "nod"}
          scale={1.04}
        />
      </div>

      <GlassCaptionBox
        caption={scene.caption}
        highlight={scene.captionHighlight}
        speakerLabel={scene.characterName}
      />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. stat_popup Layout (Icon + Giant 75px+ Number/Headline + Tall Reaction)  */
/* -------------------------------------------------------------------------- */

const StatPopupLayout: React.FC<{
  scene: StatPopupScene | LegacyCardScene | LegacyChatScene;
}> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const audioStartFrame = Math.round(0.2 * fps);
  const audioEndFrame = scene.audioDurationSec
    ? audioStartFrame + Math.floor(scene.audioDurationSec * fps)
    : Infinity;

  const charConfig = scene.character;
  const wantsTalking =
    "character" in scene &&
    scene.character &&
    "talking" in scene.character
      ? Boolean(scene.character.talking)
      : false;
  const isSpeaking =
    wantsTalking &&
    (!scene.audioFile || (frame >= audioStartFrame && frame <= audioEndFrame));

  return (
    <AbsoluteFill>
      <Background25D config={scene.background} />

      {scene.audioFile && (
        <Sequence from={audioStartFrame}>
          <Audio src={staticFile(scene.audioFile)} />
        </Sequence>
      )}

      {/* Huge Centered Big Visual Pop-up */}
      {scene.popups?.map((popup, idx) => (
        <BigVisualPopup key={idx} item={popup} top={175} />
      ))}

      {/* Tall Expressive Character standing below pop-up */}
      {charConfig && (
        <div
          className="absolute left-0 right-0 flex justify-center z-20"
          style={{ bottom: 185 }}
        >
          <Character
            role={charConfig.role}
            gesture={charConfig.gesture}
            headMotion={charConfig.headMotion ?? "shake"}
            talking={isSpeaking}
            scale={0.96}
          />
        </div>
      )}

      <GlassCaptionBox
        caption={scene.caption}
        highlight={scene.captionHighlight}
      />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. dialogue Layout (Two Tall Webtoon Characters Facing + Big Punch Pop-up) */
/* -------------------------------------------------------------------------- */

const DialogueLayout: React.FC<{ scene: DialogueScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeTurn =
    scene.turns.find(
      (turn) => frame >= turn.startFrame && frame <= turn.endFrame
    ) ??
    scene.turns.find((turn) => frame < turn.startFrame) ??
    scene.turns[scene.turns.length - 1];

  const isInTurn =
    activeTurn &&
    frame >= activeTurn.startFrame &&
    frame <= activeTurn.endFrame;
  const activeAudioEnd =
    activeTurn?.audioDurationSec !== undefined
      ? activeTurn.startFrame + Math.floor(activeTurn.audioDurationSec * fps)
      : activeTurn?.endFrame ?? 0;

  const isLeftActive =
    isInTurn && activeTurn.speaker === scene.leftCharacter.role;
  const isRightActive =
    isInTurn && activeTurn.speaker === scene.rightCharacter.role;

  const isLeftTalking = Boolean(isLeftActive && frame <= activeAudioEnd);
  const isRightTalking = Boolean(isRightActive && frame <= activeAudioEnd);

  const leftScale = interpolate(isLeftActive ? 1 : 0, [0, 1], [0.82, 0.9]);
  const rightScale = interpolate(isRightActive ? 1 : 0, [0, 1], [0.82, 0.9]);

  return (
    <AbsoluteFill>
      <Background25D config={scene.background} />

      {/* Per-turn Edge TTS audio tracks */}
      {scene.turns.map(
        (turn, idx) =>
          turn.audioFile && (
            <Sequence key={idx} from={turn.startFrame}>
              <Audio src={staticFile(turn.audioFile)} />
            </Sequence>
          )
      )}

      {/* Big punchline visual pop-up above facing characters */}
      {activeTurn?.popup && frame >= activeTurn.startFrame && (
        <BigVisualPopup
          item={{
            icon: activeTurn.popup.icon,
            headline: activeTurn.popup.headline,
            color: activeTurn.popup.color ?? "amber",
            startFrame: activeTurn.startFrame,
            endFrame: activeTurn.endFrame,
          }}
          top={150}
          compact
        />
      )}

      {/* Two Tall Facing Webtoon Characters */}
      <div
        className="absolute left-0 right-0 flex items-end justify-between px-4 z-20"
        style={{ bottom: 205 }}
      >
        <Character
          role={scene.leftCharacter.role}
          gesture={
            isLeftActive
              ? activeTurn.gesture
              : scene.leftCharacter.defaultGesture
          }
          talking={isLeftTalking}
          headMotion={isLeftActive ? activeTurn.headMotion ?? "nod" : "idle"}
          scale={leftScale}
          dimmed={!isLeftActive && Boolean(isRightActive)}
        />
        <Character
          role={scene.rightCharacter.role}
          gesture={
            isRightActive
              ? activeTurn.gesture
              : scene.rightCharacter.defaultGesture
          }
          talking={isRightTalking}
          headMotion={isRightActive ? activeTurn.headMotion ?? "nod" : "idle"}
          scale={rightScale}
          flipX
          dimmed={!isRightActive && Boolean(isLeftActive)}
        />
      </div>

      <GlassCaptionBox
        caption={
          activeTurn && frame >= activeTurn.startFrame
            ? activeTurn.text
            : scene.caption
        }
        highlight={scene.captionHighlight}
        speakerLabel={
          activeTurn && frame >= activeTurn.startFrame
            ? activeTurn.speakerName
            : undefined
        }
      />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Main SceneRenderer Dispatcher                                              */
/* -------------------------------------------------------------------------- */

export interface SceneRendererProps {
  scene: StoryScene;
  seriesTitle?: string;
}

export const SceneRenderer: React.FC<SceneRendererProps> = ({ scene }) => {
  switch (scene.type) {
    case "character_talk":
      return <CharacterTalkLayout scene={scene} />;
    case "stat_popup":
    case "info_card":
    case "chat_ui":
      return <StatPopupLayout scene={scene} />;
    case "dialogue":
      return <DialogueLayout scene={scene} />;
    default:
      return null;
  }
};
