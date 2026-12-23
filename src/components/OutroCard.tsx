import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { RELIABLE_MYANMAR_FONT } from "../lib/fonts";
import type { OutroConfig } from "../types/scenes";

export interface OutroCardProps {
  outro: OutroConfig;
  backgroundImageFile?: string;
}

const SPARKLES = [
  { x: 14, y: 20, size: 12, phase: 0.0 },
  { x: 86, y: 18, size: 16, phase: 1.1 },
  { x: 22, y: 74, size: 10, phase: 2.3 },
  { x: 80, y: 70, size: 14, phase: 0.7 },
  { x: 50, y: 12, size: 11, phase: 1.8 },
  { x: 90, y: 45, size: 9, phase: 2.9 },
  { x: 10, y: 48, size: 13, phase: 1.4 },
];

export const OutroCard: React.FC<OutroCardProps> = ({
  outro,
  backgroundImageFile,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const accent = outro.accentColor ?? "#FBBF24";

  const cardPop = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 165, mass: 0.85 },
  });

  const subEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 14, stiffness: 150 },
  });

  const ctaEnter = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 12, stiffness: 160 },
  });

  return (
    <AbsoluteFill
      className="overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg, #0F172A 0%, #1E1B4B 52%, #09090B 100%)",
        fontFamily: RELIABLE_MYANMAR_FONT,
      }}
    >
      {/* Gentle chime SFX for the dedicated 2s outro card (12%) */}
      <Sequence from={0}>
        <Audio src={staticFile("sfx/ding.wav")} volume={0.12} />
      </Sequence>

      {/* Soft blurred echo of the last 3D Pixar scene behind the outro */}
      {backgroundImageFile && (
        <Img
          src={staticFile(backgroundImageFile)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(26px) brightness(0.32) saturate(1.15)",
            scale: "1.14",
          }}
        />
      )}

      {/* Subtle warm radial glow behind card */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 46%, rgba(251,191,36,0.22) 0%, rgba(15,23,42,0.58) 58%, rgba(0,0,0,0.82) 100%)",
        }}
      />

      {/* Twinkling floating sparkles */}
      {SPARKLES.map((s, idx) => {
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.14 + s.phase));
        const driftY = Math.sin(frame * 0.08 + s.phase) * 14;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              height: s.size,
              borderRadius: "9999px",
              backgroundColor: "#FEF08A",
              boxShadow: "0 0 18px rgba(254,240,138,0.85)",
              opacity: twinkle,
              translate: `0px ${driftY}px`,
            }}
          />
        );
      })}

      {/* Main Outro Engagement Card centered cleanly inside TikTok Safe Zone */}
      <AbsoluteFill className="flex items-center justify-center px-12 pb-32">
        <div
          className="w-full rounded-[48px] px-12 py-14 flex flex-col items-center text-center"
          style={{
            backgroundColor: "rgba(15, 20, 35, 0.78)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            border: `3px solid ${accent}`,
            boxShadow: `0 24px 72px rgba(0,0,0,0.55), 0 0 54px rgba(251,191,36,0.2)`,
            scale: `${0.8 + 0.2 * cardPop}`,
            opacity: Math.min(1, cardPop * 1.4),
          }}
        >
          {/* Animated Chat Icon */}
          <div
            className="flex h-28 w-28 items-center justify-center rounded-full text-[64px] mb-7"
            style={{
              backgroundColor: "rgba(251, 191, 36, 0.18)",
              border: `3px solid ${accent}`,
              boxShadow: "0 0 28px rgba(251,191,36,0.32)",
            }}
          >
            💬
          </div>

          {/* Engagement Headline */}
          <h2
            className="text-[54px] font-black text-white"
            style={{
              lineHeight: 1.42,
              textShadow: "0 4px 18px rgba(0,0,0,0.55)",
            }}
          >
            {outro.headline}
          </h2>

          {/* Sublabel */}
          {outro.sublabel && (
            <p
              className="mt-5 text-[36px] font-bold"
              style={{
                color: accent,
                lineHeight: 1.48,
                opacity: subEnter,
                translate: `0px ${(1 - subEnter) * 18}px`,
              }}
            >
              {outro.sublabel}
            </p>
          )}

          {/* Action CTA Pill */}
          <div
            className="mt-10 rounded-full px-10 py-4 text-[30px] font-extrabold text-zinc-950 tracking-wide"
            style={{
              background: "linear-gradient(90deg, #FDE047 0%, #FB923C 100%)",
              boxShadow: "0 10px 28px rgba(251,191,36,0.36)",
              scale: `${0.84 + 0.16 * ctaEnter}`,
              opacity: Math.min(1, ctaEnter * 1.4),
            }}
          >
            {outro.cta ?? "Like • Save • Follow"}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
