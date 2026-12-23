import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { RELIABLE_MYANMAR_FONT } from "../lib/fonts";
import type {
  CameraMotionType,
  ParticleOverlayType,
  RedCircleHighlight,
  SfxType,
  StoryScene,
  VisualPopupItem,
} from "../types/scenes";

const SFX_VOLUME = 0.12;
const DEFAULT_AUDIO_LEAD_IN_SEC = 0.025; // Pairs with 0.025s tail -> 0.05s total silent gap

const SFX_FILE_MAP: Record<Exclude<SfxType, "none">, string> = {
  pop: "sfx/pop.wav",
  whoosh: "sfx/whoosh.wav",
  ding: "sfx/ding.wav",
  twist: "sfx/twist.wav",
};

const SfxClip: React.FC<{ sfx?: SfxType; from?: number }> = ({
  sfx,
  from = 0,
}) => {
  if (!sfx || sfx === "none") return null;
  const file = SFX_FILE_MAP[sfx];
  if (!file) return null;
  return (
    <Sequence from={Math.max(0, Math.round(from))}>
      <Audio src={staticFile(file)} volume={SFX_VOLUME} />
    </Sequence>
  );
};

/* -------------------------------------------------------------------------- */
/* Dynamic Camera Motion over 3D Pixar Images                                 */
/* -------------------------------------------------------------------------- */

function computeCameraTransform(
  motion: CameraMotionType,
  frame: number,
  durationInFrames: number
): { scale: number; tx: number; ty: number; rot: number } {
  const safeDur = Math.max(1, durationInFrames - 1);
  const progress = interpolate(frame, [0, safeDur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  switch (motion) {
    case "zoom_in":
      return {
        scale: interpolate(progress, [0, 1], [1.02, 1.15]),
        tx: 0,
        ty: interpolate(progress, [0, 1], [0, -14]),
        rot: 0,
      };
    case "zoom_out":
      return {
        scale: interpolate(progress, [0, 1], [1.16, 1.02]),
        tx: 0,
        ty: interpolate(progress, [0, 1], [-12, 0]),
        rot: 0,
      };
    case "pan_left":
      return {
        scale: 1.13,
        tx: interpolate(progress, [0, 1], [48, -48]),
        ty: 0,
        rot: 0,
      };
    case "pan_right":
      return {
        scale: 1.13,
        tx: interpolate(progress, [0, 1], [-48, 48]),
        ty: 0,
        rot: 0,
      };
    case "shake": {
      // Energetic decaying camera shake on entry + subtle impact bump
      const decay = Math.exp(-frame * 0.11);
      const secondary = frame > 28 && frame < 44 ? Math.exp(-(frame - 28) * 0.22) * 0.55 : 0;
      const amp = 18 * (decay + secondary);
      return {
        scale: 1.09 + 0.03 * decay,
        tx: Math.sin(frame * 2.1) * amp,
        ty: Math.cos(frame * 2.7) * amp * 0.72,
        rot: Math.sin(frame * 1.9) * 0.9 * (decay + secondary),
      };
    }
    default:
      return {
        scale: interpolate(progress, [0, 1], [1.02, 1.1]),
        tx: 0,
        ty: 0,
        rot: 0,
      };
  }
}

/* -------------------------------------------------------------------------- */
/* Cinematic Particle Overlay (deterministic frame-based)                     */
/* -------------------------------------------------------------------------- */

const RAIN_DROPS = Array.from({ length: 34 }, (_, i) => ({
  seedX: (i * 97) % 1160,
  seedY: (i * 193) % 2100,
  len: 48 + (i % 5) * 14,
  speed: 40 + (i % 4) * 9,
  opacity: 0.24 + (i % 4) * 0.08,
}));

const FLOAT_PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  x: (i * 137 + 40) % 1040,
  y: (i * 223 + 80) % 1840,
  size: 5 + (i % 4) * 3,
  phase: i * 0.85,
  drift: 0.7 + (i % 3) * 0.45,
}));

const BOKEH_ORBS = [
  { x: 140, y: 240, r: 78, color: "#FDE68A", op: 0.14 },
  { x: 940, y: 310, r: 96, color: "#FDBA74", op: 0.12 },
  { x: 180, y: 920, r: 64, color: "#93C5FD", op: 0.11 },
  { x: 910, y: 1120, r: 108, color: "#FBBF24", op: 0.11 },
  { x: 150, y: 1460, r: 84, color: "#F472B6", op: 0.1 },
  { x: 960, y: 1520, r: 72, color: "#60A5FA", op: 0.12 },
];

const ParticleOverlay: React.FC<{ type?: ParticleOverlayType }> = ({
  type = "none",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!type || type === "none") return null;

  if (type === "rain") {
    return (
      <AbsoluteFill className="pointer-events-none z-10 overflow-hidden">
        <svg viewBox="0 0 1080 1920" width="100%" height="100%">
          {RAIN_DROPS.map((d, i) => {
            const x = ((d.seedX - frame * 8) % 1160 + 1160) % 1160 - 40;
            const y = ((d.seedY + frame * d.speed) % 2100) - 100;
            return (
              <line
                key={i}
                x1={x}
                y1={y}
                x2={x - 16}
                y2={y + d.len}
                stroke="#DBEAFE"
                strokeWidth="3"
                strokeLinecap="round"
                opacity={d.opacity}
              />
            );
          })}
        </svg>
      </AbsoluteFill>
    );
  }

  if (type === "bokeh") {
    return (
      <AbsoluteFill className="pointer-events-none z-10 overflow-hidden">
        <svg viewBox="0 0 1080 1920" width="100%" height="100%">
          {BOKEH_ORBS.map((orb, i) => (
            <circle
              key={i}
              cx={orb.x + Math.sin((frame / fps) * 0.55 + i) * 24}
              cy={orb.y + Math.cos((frame / fps) * 0.45 + i * 1.2) * 18}
              r={orb.r}
              fill={orb.color}
              opacity={orb.op + 0.05 * Math.sin((frame / fps) * 1.3 + i)}
            />
          ))}
        </svg>
      </AbsoluteFill>
    );
  }

  const isSparkle = type === "sparkles";

  return (
    <AbsoluteFill className="pointer-events-none z-10 overflow-hidden">
      {FLOAT_PARTICLES.map((p, i) => {
        const y = ((p.y - frame * p.drift * 1.4) % 1920 + 1920) % 1920;
        const x = p.x + Math.sin(frame * 0.04 + p.phase) * 24;
        const op = isSparkle
          ? 0.25 + 0.7 * Math.abs(Math.sin(frame * 0.14 + p.phase))
          : 0.2 + 0.3 * Math.sin(frame * 0.05 + p.phase);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: p.size,
              height: p.size,
              borderRadius: "9999px",
              backgroundColor: isSparkle ? "#FEF08A" : "#FFFBEB",
              boxShadow: isSparkle
                ? "0 0 16px rgba(254,240,138,0.85)"
                : "0 0 8px rgba(255,251,235,0.45)",
              opacity: op,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* Animated Red Circle Highlight (draws smoothly around focal point)          */
/* -------------------------------------------------------------------------- */

const RedCircleOverlay: React.FC<{ highlight: RedCircleHighlight }> = ({
  highlight,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const start = highlight.startFrame ?? 8;
  const end = highlight.endFrame;
  const color = highlight.color ?? "#EF4444";
  const r = highlight.radius ?? 120;
  const cx = (highlight.x / 100) * 1080;
  const cy = (highlight.y / 100) * 1920;
  const circumference = 2 * Math.PI * r;

  const visible = frame >= start && (end === undefined || frame <= end);

  const drawProgress = visible
    ? interpolate(frame - start, [0, Math.round(0.45 * fps)], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  const exitOpacity =
    end !== undefined
      ? interpolate(frame, [end - 8, end], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const pulse = 1 + Math.sin((frame - start) * 0.22) * 0.045;

  const labelPop = visible
    ? spring({
        frame: Math.max(0, frame - start - 6),
        fps,
        config: { damping: 12, stiffness: 170 },
      })
    : 0;

  return (
    <>
      <SfxClip sfx={highlight.sfx ?? "ding"} from={start} />
      {visible && (
        <AbsoluteFill
          className="pointer-events-none z-25"
          style={{ opacity: exitOpacity }}
        >
          <svg viewBox="0 0 1080 1920" width="100%" height="100%">
            {/* Outer soft pulsing halo */}
            <circle
              cx={cx}
              cy={cy}
              r={r * pulse + 10}
              fill="none"
              stroke={color}
              strokeWidth="6"
              opacity={0.35 * drawProgress}
            />
            {/* Hand-drawn style bold animated red circle */}
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={color}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - drawProgress)}
              transform={`rotate(-95 ${cx} ${cy})`}
              style={{
                filter: "drop-shadow(0 0 14px rgba(239,68,68,0.85))",
              }}
            />
          </svg>

          {highlight.label && (
            <div
              className="absolute rounded-full px-6 py-2 text-[32px] font-black text-white whitespace-nowrap"
              style={{
                left: Math.min(Math.max(40, cx - 140), 680),
                top: Math.max(80, cy - r - 84),
                backgroundColor: color,
                border: "3px solid #FFFFFF",
                boxShadow: "0 10px 28px rgba(0,0,0,0.45)",
                scale: `${0.75 + 0.25 * labelPop}`,
                opacity: Math.min(1, labelPop * 1.4),
                fontFamily: RELIABLE_MYANMAR_FONT,
              }}
            >
              {highlight.label}
            </div>
          )}
        </AbsoluteFill>
      )}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* Compact Visual Pop-up Badge                                                */
/* -------------------------------------------------------------------------- */

const POPUP_THEMES: Record<
  NonNullable<VisualPopupItem["color"]>,
  { bg: string; border: string; text: string }
> = {
  amber: { bg: "rgba(24,18,12,0.78)", border: "#FBBF24", text: "#FDE047" },
  coral: { bg: "rgba(32,16,18,0.8)", border: "#FB7185", text: "#FDA4AF" },
  red: { bg: "rgba(38,10,14,0.82)", border: "#F87171", text: "#FCA5A5" },
  teal: { bg: "rgba(10,28,30,0.8)", border: "#2DD4BF", text: "#5EEAD4" },
  purple: { bg: "rgba(24,14,38,0.82)", border: "#A78BFA", text: "#C4B5FD" },
  green: { bg: "rgba(12,28,18,0.8)", border: "#4ADE80", text: "#86EFAC" },
  slate: { bg: "rgba(15,20,30,0.8)", border: "#CBD5E1", text: "#FFFFFF" },
};

const PopupBadge: React.FC<{
  item: VisualPopupItem;
  defaultSfx?: SfxType;
}> = ({ item, defaultSfx = "pop" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const start = item.startFrame ?? 4;
  const end = item.endFrame;
  const isVisible = frame >= start && (end === undefined || frame <= end);

  const enter = isVisible
    ? spring({
        frame: frame - start,
        fps,
        config: { damping: 12, stiffness: 175 },
      })
    : 0;

  const exitOpacity =
    end !== undefined
      ? interpolate(frame, [end - 8, end], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const theme = POPUP_THEMES[item.color ?? "amber"];

  return (
    <>
      <SfxClip sfx={item.sfx ?? defaultSfx} from={start} />
      {isVisible && (
        <div
          className="absolute left-0 right-0 flex justify-center px-10 z-30 pointer-events-none"
          style={{
            top: 132,
            scale: `${0.74 + 0.26 * enter}`,
            translate: `0px ${(1 - enter) * 20}px`,
            opacity: Math.min(1, enter * 1.4) * exitOpacity,
            fontFamily: RELIABLE_MYANMAR_FONT,
          }}
        >
          <div
            className="inline-flex flex-col items-center rounded-[34px] px-9 py-5 text-center"
            style={{
              backgroundColor: theme.bg,
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              border: `3px solid ${theme.border}`,
              boxShadow: "0 18px 46px rgba(0,0,0,0.48)",
              maxWidth: 920,
            }}
          >
            <div className="flex items-center gap-4">
              <span className="text-[58px] leading-none">{item.icon}</span>
              <span
                className="text-[64px] font-black leading-tight"
                style={{
                  color: theme.text,
                  textShadow: "0 4px 16px rgba(0,0,0,0.5)",
                }}
              >
                {item.headline}
              </span>
            </div>
            {item.sublabel && (
              <div className="mt-1.5 text-[30px] font-bold text-white/95">
                {item.sublabel}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* Word-Chunk Pop Captions (2-3 words bouncing in TikTok Safe Zone: 440px!)   */
/* -------------------------------------------------------------------------- */

function splitIntoWordChunks(text: string, wordsPerChunk = 3): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length <= wordsPerChunk) return [cleaned];

  const chunks: string[] = [];
  let i = 0;
  while (i < words.length) {
    const remaining = words.length - i;
    // Avoid leaving a lonely 1-word orphan chunk at the end
    const take = remaining === 4 ? 2 : Math.min(wordsPerChunk, remaining);
    chunks.push(words.slice(i, i + take).join(" "));
    i += take;
  }
  return chunks;
}

const PopCaptionChunk: React.FC<{
  text: string;
  windowStart: number;
  windowEnd: number;
  highlight?: string;
  speakerLabel?: string;
}> = ({ text, windowStart, windowEnd, highlight, speakerLabel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chunks = splitIntoWordChunks(text, 3);
  if (chunks.length === 0) return null;

  const totalDur = Math.max(1, windowEnd - windowStart);
  const relFrame = Math.max(0, Math.min(totalDur - 0.01, frame - windowStart));

  // Weight each chunk duration by character length so timing follows speech smoothly
  const weights = chunks.map((c) => Math.max(4, c.length));
  const weightSum = weights.reduce((a, b) => a + b, 0);

  let activeIdx = 0;
  let chunkStartFrame = windowStart;
  let acc = 0;
  for (let i = 0; i < chunks.length; i++) {
    const chunkDur = (weights[i] / weightSum) * totalDur;
    if (relFrame < acc + chunkDur || i === chunks.length - 1) {
      activeIdx = i;
      chunkStartFrame = windowStart + acc;
      break;
    }
    acc += chunkDur;
  }

  const chunk = chunks[activeIdx];
  const pop = spring({
    frame: Math.max(0, frame - chunkStartFrame),
    fps,
    config: { damping: 11, stiffness: 210, mass: 0.7 },
  });

  const isHighlighted =
    Boolean(highlight) &&
    highlight!.split(/\s+/).some((hw) => hw.length >= 2 && chunk.includes(hw));

  return (
    <div
      className="absolute left-0 right-0 flex flex-col items-center px-10 z-40 pointer-events-none"
      style={{
        bottom: 440, // Exact TikTok Safe Zone above description/audio UI!
        fontFamily: RELIABLE_MYANMAR_FONT,
      }}
    >
      {speakerLabel && (
        <div
          className="mb-3 rounded-full px-6 py-1.5 text-[28px] font-black text-zinc-950"
          style={{
            backgroundColor: "#FDE047",
            boxShadow: "0 6px 18px rgba(0,0,0,0.45)",
          }}
        >
          {speakerLabel}
        </div>
      )}

      <div
        className="rounded-[30px] px-9 py-4 text-center"
        style={{
          scale: `${0.76 + 0.24 * pop}`,
          translate: `0px ${(1 - pop) * 18}px`,
          backgroundColor: "rgba(10, 12, 20, 0.72)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: isHighlighted
            ? "3px solid #FDE047"
            : "2px solid rgba(255,255,255,0.26)",
          boxShadow: "0 16px 40px rgba(0,0,0,0.52)",
          maxWidth: 960,
        }}
      >
        <span
          className="font-black tracking-tight"
          style={{
            fontSize: 58,
            lineHeight: 1.38,
            color: isHighlighted ? "#FDE047" : "#FFFFFF",
            WebkitTextStroke: "1.5px rgba(0,0,0,0.5)",
            textShadow: "0 6px 18px rgba(0,0,0,0.75)",
          }}
        >
          {chunk}
        </span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Main SceneRenderer                                                         */
/* -------------------------------------------------------------------------- */

export interface SceneRendererProps {
  scene: StoryScene;
  sceneIndex?: number;
}

export const SceneRenderer: React.FC<SceneRendererProps> = ({
  scene,
  sceneIndex = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const cam = computeCameraTransform(
    scene.camera_motion,
    frame,
    durationInFrames
  );

  const transitionSfx: SfxType =
    scene.transitionSfx ?? (sceneIndex > 0 ? "whoosh" : "none");

  const hasTurns = Array.isArray(scene.turns) && scene.turns.length > 0;
  const activeTurn = hasTurns
    ? scene.turns!.find((t) => frame >= t.startFrame && frame <= t.endFrame) ??
      scene.turns!.find((t) => frame < t.startFrame) ??
      scene.turns![scene.turns!.length - 1]
    : undefined;

  const audioLeadFrames =
    scene.audioStartFrame ?? Math.round(DEFAULT_AUDIO_LEAD_IN_SEC * fps);
  const singleAudioEnd = scene.audioDurationSec
    ? audioLeadFrames + Math.ceil(scene.audioDurationSec * fps)
    : durationInFrames;

  const lastTurnIndex = hasTurns ? scene.turns!.length - 1 : -1;

  return (
    <AbsoluteFill className="bg-zinc-950 overflow-hidden">
      {/* Transition whoosh SFX on scene changes (12%) */}
      <SfxClip sfx={transitionSfx} from={0} />
      {scene.sfx && <SfxClip sfx={scene.sfx} from={0} />}

      {/* 3D Pixar Scene Image with smooth Remotion dynamic camera motion */}
      <AbsoluteFill
        style={{
          scale: `${cam.scale}`,
          translate: `${cam.tx}px ${cam.ty}px`,
          rotate: `${cam.rot}deg`,
          transformOrigin: "center center",
        }}
      >
        {scene.imageFile ? (
          <Img
            src={staticFile(scene.imageFile)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : (
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(170deg, #1E293B 0%, #334155 45%, #0F172A 100%)",
            }}
          />
        )}
      </AbsoluteFill>

      {/* Subtle cinematic top/bottom readability vignette */}
      <AbsoluteFill
        className="pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.28) 0%, transparent 24%, transparent 56%, rgba(0,0,0,0.58) 100%)",
        }}
      />

      {/* Atmospheric Particle Overlay (rain / dust / sparkles / bokeh) */}
      <ParticleOverlay type={scene.particles} />

      {/* Red Circle Highlight drawing smoothly around focal detail */}
      {scene.red_circle && <RedCircleOverlay highlight={scene.red_circle} />}

      {/* Voiceover Audio (single speaker OR multi-turn dialogue) */}
      {hasTurns
        ? scene.turns!.map(
            (turn, idx) =>
              turn.audioFile && (
                <Sequence key={`turn-audio-${idx}`} from={turn.startFrame}>
                  <Audio src={staticFile(turn.audioFile)} />
                </Sequence>
              )
          )
        : scene.audioFile && (
            <Sequence from={audioLeadFrames}>
              <Audio src={staticFile(scene.audioFile)} />
            </Sequence>
          )}

      {/* Scene-level Pop-up Badges */}
      {scene.popups?.map((popup, idx) => (
        <PopupBadge
          key={`popup-${idx}`}
          item={popup}
          defaultSfx={scene.stage === "punchline" ? "twist" : "pop"}
        />
      ))}

      {/* Turn-level Pop-up Badges (with automatic twist SFX on punchline finale) */}
      {hasTurns &&
        scene.turns!.map((turn, idx) => {
          if (!turn.popup) return null;
          const isPunchFinale =
            scene.stage === "punchline" && idx === lastTurnIndex;
          return (
            <PopupBadge
              key={`turn-popup-${idx}`}
              item={{
                icon: turn.popup.icon,
                headline: turn.popup.headline,
                color: turn.popup.color ?? "amber",
                sfx: turn.popup.sfx ?? turn.sfx,
                startFrame: turn.startFrame,
                endFrame: turn.endFrame,
              }}
              defaultSfx={isPunchFinale ? "twist" : "pop"}
            />
          );
        })}

      {/* 2-3 Word Bouncing Pop Captions at TikTok Safe Zone (bottom: 440px) */}
      {activeTurn ? (
        <PopCaptionChunk
          text={activeTurn.text}
          windowStart={activeTurn.startFrame}
          windowEnd={activeTurn.endFrame}
          highlight={scene.captionHighlight}
          speakerLabel={activeTurn.speakerName}
        />
      ) : (
        <PopCaptionChunk
          text={scene.caption}
          windowStart={audioLeadFrames}
          windowEnd={singleAudioEnd}
          highlight={scene.captionHighlight}
          speakerLabel={scene.speakerLabel}
        />
      )}
    </AbsoluteFill>
  );
};
