import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type {
  CharacterGesture,
  CharacterRole,
  HeadMotion,
} from "../types/scenes";

export interface CharacterProps {
  role: CharacterRole;
  gesture?: CharacterGesture;
  talking?: boolean;
  headMotion?: HeadMotion;
  flipX?: boolean;
  scale?: number;
  dimmed?: boolean;
  animateEntrance?: boolean;
  className?: string;
}

const ROLE_STYLES: Record<
  CharacterRole,
  {
    skin: string;
    skinShadow: string;
    hair: string;
    hairHighlight: string;
    outfitMain: string;
    outfitShadow: string;
    innerShirt: string;
    accent: string;
    blush: string;
    blinkPeriod: number;
    blinkOffset: number;
  }
> = {
  narrator: {
    skin: "#F4C9A5",
    skinShadow: "#E2AF86",
    hair: "#2D2120",
    hairHighlight: "#4A3634",
    outfitMain: "#E0644E",
    outfitShadow: "#C24C38",
    innerShirt: "#FFF6E8",
    accent: "#F6C453",
    blush: "#F09B8A",
    blinkPeriod: 96,
    blinkOffset: 18,
  },
  boss: {
    skin: "#EAB992",
    skinShadow: "#D59F76",
    hair: "#252932",
    hairHighlight: "#3F4655",
    outfitMain: "#1F324E",
    outfitShadow: "#142236",
    innerShirt: "#F8FAFC",
    accent: "#F4B43A",
    blush: "#DF9A7E",
    blinkPeriod: 112,
    blinkOffset: 42,
  },
  employee: {
    skin: "#F2C7A2",
    skinShadow: "#DDA980",
    hair: "#282321",
    hairHighlight: "#463D38",
    outfitMain: "#3E92A3",
    outfitShadow: "#2D717F",
    innerShirt: "#E9F6F8",
    accent: "#F9D65C",
    blush: "#E8A28F",
    blinkPeriod: 88,
    blinkOffset: 65,
  },
};

const INK = "#1E1B18";

export const Character: React.FC<CharacterProps> = ({
  role,
  gesture = "neutral",
  talking = false,
  headMotion = "idle",
  flipX = false,
  scale = 1,
  dimmed = false,
  animateEntrance = true,
  className = "",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const style = ROLE_STYLES[role];

  // Entrance bounce
  const entrance = animateEntrance
    ? spring({
        frame,
        fps,
        config: { damping: 14, stiffness: 120, mass: 0.9 },
      })
    : 1;

  // Breathing motion (subtle vertical chest expansion)
  const breath = Math.sin((frame / fps) * Math.PI * 1.4) * 3.5;

  // Blinking logic (deterministic per-role cycle)
  const blinkCycle = (frame + style.blinkOffset) % style.blinkPeriod;
  const isBlinking =
    blinkCycle >= style.blinkPeriod - 5 && blinkCycle <= style.blinkPeriod - 1;
  const blinkScaleY = isBlinking
    ? interpolate(
        blinkCycle,
        [
          style.blinkPeriod - 5,
          style.blinkPeriod - 3,
          style.blinkPeriod - 1,
        ],
        [1, 0.08, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 1;

  // Talking lip-sync rhythm (combines 2 waves for natural syllables)
  const talkWave = talking
    ? Math.max(
        0,
        Math.sin(frame * 0.68) * 0.65 + Math.sin(frame * 1.45 + 1.1) * 0.45
      )
    : 0;
  const talkOpen = Math.min(1, talkWave);

  // Gesture transition pop (smoothly springs on mount/gesture change)
  const gestureSpring = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 140 },
  });

  // Head motion
  let headTranslateX = 0;
  let headTranslateY = 0;
  let headRotate = 0;

  if (headMotion === "nod") {
    const nodCycle = Math.sin((frame / fps) * Math.PI * 2.6);
    headTranslateY = nodCycle * 5.5;
    headRotate = nodCycle * 3.2;
  } else if (headMotion === "shake") {
    const shakeCycle = Math.sin((frame / fps) * Math.PI * 4.5);
    headTranslateX = shakeCycle * 9;
    headRotate = shakeCycle * 4.2;
  } else {
    // subtle idle sway + tiny talk bounce
    headRotate = Math.sin((frame / fps) * Math.PI * 0.9) * 1.6;
    headTranslateY = talking ? -talkOpen * 2.8 : 0;
  }

  // Gesture-specific body & limb kinematics
  const pointerWave = Math.sin((frame / fps) * Math.PI * 3.2) * 5;
  const shockJitter =
    gesture === "shocked" ? Math.sin(frame * 1.8) * 2.2 : 0;

  const shoulderDrop = gesture === "sad" ? 12 : gesture === "shocked" ? -6 : 0;
  const bodyTilt =
    gesture === "smug" ? -3 : gesture === "sad" ? 3.5 : gesture === "pointing" ? 2 : 0;

  // Arm angles (degrees around shoulder pivot)
  const leftArmAngle =
    gesture === "shocked"
      ? 100 + shockJitter
      : gesture === "smug"
        ? -26
        : gesture === "sad"
          ? 8
          : gesture === "pointing"
            ? 14
            : 12 + Math.sin((frame / fps) * Math.PI * 1.2) * 3;

  const rightArmAngle =
    gesture === "pointing"
      ? -122 + pointerWave
      : gesture === "shocked"
        ? -100 - shockJitter
        : gesture === "smug"
          ? -52 + Math.sin((frame / fps) * Math.PI * 1.5) * 2
          : gesture === "sad"
            ? -8
            : -12 - Math.sin((frame / fps) * Math.PI * 1.2) * 3;

  // Eyebrow offsets
  const leftBrowY =
    gesture === "shocked"
      ? -12
      : gesture === "pointing"
        ? -6
        : gesture === "sad"
          ? -2
          : gesture === "smug"
            ? -5
            : 0;
  const rightBrowY =
    gesture === "shocked"
      ? -12
      : gesture === "pointing"
        ? -6
        : gesture === "sad"
          ? -2
          : gesture === "smug"
            ? 3
            : 0;
  const leftBrowRot =
    gesture === "sad"
      ? -18
      : gesture === "smug"
        ? 8
        : gesture === "pointing"
          ? -5
          : gesture === "shocked"
            ? -8
            : 0;
  const rightBrowRot =
    gesture === "sad"
      ? 18
      : gesture === "smug"
        ? -14
        : gesture === "pointing"
          ? 5
          : gesture === "shocked"
            ? 8
            : 0;

  // Eye shape adjustments
  const eyeScaleY =
    gesture === "smug"
      ? 0.58 * blinkScaleY
      : gesture === "shocked"
        ? 1.28 * blinkScaleY
        : blinkScaleY;
  const pupilRadius = gesture === "shocked" ? 5.5 : 8;

  // Comic FX pulsing
  const fxPulse = 0.88 + Math.sin((frame / fps) * Math.PI * 4) * 0.12;
  const sweatY = ((frame * 1.6) % 28) * (gesture === "shocked" ? 1 : 0.6);

  const flipFactor = flipX ? -1 : 1;

  return (
    <div
      className={`select-none ${className}`}
      style={{
        width: 420,
        height: 560,
        scale: `${scale * (0.86 + 0.14 * entrance) * flipFactor} ${
          scale * (0.86 + 0.14 * entrance)
        }`,
        translate: `0px ${(1 - entrance) * 48}px`,
        opacity: 1,
        filter: dimmed ? "saturate(0.55) brightness(0.76)" : "none",
        transformOrigin: "bottom center",
      }}
    >
      <svg
        viewBox="-40 0 500 560"
        width="100%"
        height="100%"
        overflow="visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Floor contact shadow */}
        <ellipse cx="210" cy="542" rx="118" ry="14" fill="rgba(20,16,12,0.22)" />

        {/* Subtle comic FX behind head */}
        {gesture === "shocked" && (
          <g
            transform={`translate(210, 128) scale(${fxPulse * gestureSpring})`}
          >
            {/* Burst lines */}
            <line
              x1="-126"
              y1="-52"
              x2="-158"
              y2="-72"
              stroke="#EF4444"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <line
              x1="-138"
              y1="-8"
              x2="-172"
              y2="-12"
              stroke="#F59E0B"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <line
              x1="126"
              y1="-52"
              x2="158"
              y2="-72"
              stroke="#EF4444"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <line
              x1="138"
              y1="-8"
              x2="172"
              y2="-12"
              stroke="#F59E0B"
              strokeWidth="8"
              strokeLinecap="round"
            />
            {/* Big exclamation mark */}
            <g transform="translate(132, -88)">
              <rect
                x="-8"
                y="-44"
                width="16"
                height="48"
                rx="8"
                fill="#EF4444"
                stroke={INK}
                strokeWidth="5"
              />
              <circle
                cx="0"
                cy="20"
                r="9"
                fill="#EF4444"
                stroke={INK}
                strokeWidth="5"
              />
            </g>
          </g>
        )}

        {gesture === "smug" && (
          <g transform={`translate(335, 92) scale(${fxPulse})`}>
            <path
              d="M0 -24 L6 -6 L24 0 L6 6 L0 24 L-6 6 L-24 0 L-6 -6 Z"
              fill="#FBBF24"
              stroke={INK}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path
              d="M-212 18 L-208 30 L-196 34 L-208 38 L-212 50 L-216 38 L-228 34 L-216 30 Z"
              fill="#FDE68A"
              stroke={INK}
              strokeWidth="3.5"
              strokeLinejoin="round"
              transform={`scale(${0.85 + Math.sin(frame * 0.18) * 0.15})`}
            />
          </g>
        )}

        {gesture === "sad" && (
          <g transform={`translate(210, 48) translate(0, ${breath * 0.5})`}>
            {/* Little gloomy cloud */}
            <path
              d="M-54 18 C-62 18 -68 12 -68 4 C-68 -4 -61 -10 -53 -10 C-48 -24 -32 -30 -18 -24 C-6 -32 14 -28 20 -14 C32 -14 42 -4 42 6 C42 14 35 18 26 18 Z"
              fill="#94A3B8"
              stroke={INK}
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <line
              x1="-34"
              y1="26"
              x2="-40"
              y2="40"
              stroke="#60A5FA"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1="-4"
              y1="28"
              x2="-10"
              y2="44"
              stroke="#60A5FA"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1="22"
              y1="26"
              x2="16"
              y2="40"
              stroke="#60A5FA"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Torso + Arms Group */}
        <g
          transform={`translate(210, ${325 + breath * 0.7 + shoulderDrop}) rotate(${bodyTilt}) translate(-210, -325)`}
        >
          {/* Legs / lower body */}
          <rect
            x="148"
            y="465"
            width="52"
            height="78"
            rx="20"
            fill={role === "boss" ? "#1E293B" : role === "narrator" ? "#475569" : "#334155"}
            stroke={INK}
            strokeWidth="6"
          />
          <rect
            x="220"
            y="465"
            width="52"
            height="78"
            rx="20"
            fill={role === "boss" ? "#1E293B" : role === "narrator" ? "#475569" : "#334155"}
            stroke={INK}
            strokeWidth="6"
          />

          {/* LEFT ARM */}
          <g
            transform={`translate(124, 336) rotate(${leftArmAngle})`}
          >
            <rect
              x="-24"
              y="-12"
              width="48"
              height="128"
              rx="24"
              fill={style.outfitShadow}
              stroke={INK}
              strokeWidth="6"
            />
            {/* Hand */}
            <circle
              cx="0"
              cy="122"
              r="22"
              fill={style.skin}
              stroke={INK}
              strokeWidth="6"
            />
          </g>

          {/* Torso Base */}
          <path
            d="M118 332 C118 292 152 276 210 276 C268 276 302 292 302 332 L310 478 C310 492 298 502 282 502 L138 502 C122 502 110 492 110 478 Z"
            fill={style.outfitMain}
            stroke={INK}
            strokeWidth="6"
            strokeLinejoin="round"
          />

          {/* Side shading */}
          <path
            d="M122 332 L132 496 L154 496 L142 308 Z"
            fill={style.outfitShadow}
            opacity="0.45"
          />

          {/* Inner shirt / collar by role */}
          {role === "narrator" && (
            <g>
              {/* Cream tee inside cardigan */}
              <path
                d="M170 278 L210 388 L250 278 Z"
                fill={style.innerShirt}
                stroke={INK}
                strokeWidth="5"
                strokeLinejoin="round"
              />
              {/* Cardigan lapels */}
              <path
                d="M168 278 L184 360 L158 340 Z"
                fill={style.outfitShadow}
                stroke={INK}
                strokeWidth="5"
                strokeLinejoin="round"
              />
              <path
                d="M252 278 L236 360 L262 340 Z"
                fill={style.outfitShadow}
                stroke={INK}
                strokeWidth="5"
                strokeLinejoin="round"
              />
              {/* Cute buttons */}
              <circle cx="210" cy="408" r="6" fill={style.accent} stroke={INK} strokeWidth="3" />
              <circle cx="210" cy="442" r="6" fill={style.accent} stroke={INK} strokeWidth="3" />
            </g>
          )}

          {role === "boss" && (
            <g>
              {/* White shirt V */}
              <path
                d="M166 276 L210 398 L254 276 Z"
                fill={style.innerShirt}
                stroke={INK}
                strokeWidth="5"
                strokeLinejoin="round"
              />
              {/* Gold Tie */}
              <path
                d="M198 286 L222 286 L216 310 L226 392 L210 416 L194 392 L204 310 Z"
                fill={style.accent}
                stroke={INK}
                strokeWidth="5"
                strokeLinejoin="round"
              />
              {/* Blazer lapels */}
              <path
                d="M166 276 L198 372 L152 348 L142 300 Z"
                fill={style.outfitShadow}
                stroke={INK}
                strokeWidth="5"
                strokeLinejoin="round"
              />
              <path
                d="M254 276 L222 372 L268 348 L278 300 Z"
                fill={style.outfitShadow}
                stroke={INK}
                strokeWidth="5"
                strokeLinejoin="round"
              />
              {/* Pocket square */}
              <path
                d="M248 376 L266 362 L284 376 Z"
                fill="#FFFFFF"
                stroke={INK}
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <rect
                x="244"
                y="376"
                width="44"
                height="12"
                rx="4"
                fill={style.outfitShadow}
                stroke={INK}
                strokeWidth="4"
              />
            </g>
          )}

          {role === "employee" && (
            <g>
              {/* Shirt collar */}
              <path
                d="M168 278 L210 322 L176 330 Z"
                fill={style.innerShirt}
                stroke={INK}
                strokeWidth="5"
                strokeLinejoin="round"
              />
              <path
                d="M252 278 L210 322 L244 330 Z"
                fill={style.innerShirt}
                stroke={INK}
                strokeWidth="5"
                strokeLinejoin="round"
              />
              {/* Lanyard strap */}
              <path
                d="M174 282 L210 374 L246 282"
                stroke={style.accent}
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              {/* ID badge */}
              <rect
                x="184"
                y="372"
                width="52"
                height="68"
                rx="8"
                fill="#FFFFFF"
                stroke={INK}
                strokeWidth="5"
              />
              <rect x="194" y="384" width="32" height="22" rx="4" fill="#94A3B8" />
              <line x1="194" y1="418" x2="226" y2="418" stroke={INK} strokeWidth="4" strokeLinecap="round" />
              <line x1="198" y1="428" x2="222" y2="428" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
            </g>
          )}

          {/* RIGHT ARM (with gesture hand!) */}
          <g transform={`translate(296, 336) rotate(${rightArmAngle})`}>
            <rect
              x="-24"
              y="-12"
              width="48"
              height="128"
              rx="24"
              fill={style.outfitMain}
              stroke={INK}
              strokeWidth="6"
            />
            {gesture === "pointing" ? (
              <g transform="translate(0, 120)">
                {/* Pointing hand */}
                <circle
                  cx="0"
                  cy="0"
                  r="21"
                  fill={style.skin}
                  stroke={INK}
                  strokeWidth="6"
                />
                {/* Extended index finger */}
                <rect
                  x="-9"
                  y="4"
                  width="18"
                  height="42"
                  rx="9"
                  fill={style.skin}
                  stroke={INK}
                  strokeWidth="6"
                />
                {/* Little highlight arc near finger */}
                <path
                  d="M-24 44 L-16 54 M24 44 L16 54 M0 56 L0 68"
                  stroke="#FBBF24"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </g>
            ) : (
              <circle
                cx="0"
                cy="122"
                r="22"
                fill={style.skin}
                stroke={INK}
                strokeWidth="6"
              />
            )}
          </g>
        </g>

        {/* Neck */}
        <rect
          x="184"
          y="246"
          width="52"
          height="50"
          rx="16"
          fill={style.skinShadow}
          stroke={INK}
          strokeWidth="6"
        />

        {/* HEAD GROUP */}
        <g
          transform={`translate(${210 + headTranslateX}, ${176 + breath * 0.4 + headTranslateY}) rotate(${headRotate})`}
        >
          {/* Narrator back hair (bob silhouette) */}
          {role === "narrator" && (
            <path
              d="M-104 -18 C-110 -106 -52 -136 0 -136 C52 -136 110 -106 104 -18 L112 78 C112 96 92 108 72 96 L-72 96 C-92 108 -112 96 -112 78 Z"
              fill={style.hair}
              stroke={INK}
              strokeWidth="6"
              strokeLinejoin="round"
            />
          )}

          {/* Ears */}
          <circle
            cx="-88"
            cy="8"
            r="22"
            fill={style.skin}
            stroke={INK}
            strokeWidth="6"
          />
          <circle
            cx="88"
            cy="8"
            r="22"
            fill={style.skin}
            stroke={INK}
            strokeWidth="6"
          />
          {/* Narrator gold hoop earrings */}
          {role === "narrator" && (
            <>
              <circle
                cx="-92"
                cy="34"
                r="11"
                fill="none"
                stroke={style.accent}
                strokeWidth="5"
              />
              <circle
                cx="92"
                cy="34"
                r="11"
                fill="none"
                stroke={style.accent}
                strokeWidth="5"
              />
            </>
          )}

          {/* Face shape */}
          <rect
            x="-86"
            y="-98"
            width="172"
            height="190"
            rx="82"
            fill={style.skin}
            stroke={INK}
            strokeWidth="6"
          />

          {/* Soft cheek blush */}
          <ellipse cx="-52" cy="26" rx="16" ry="9" fill={style.blush} opacity="0.55" />
          <ellipse cx="52" cy="26" rx="16" ry="9" fill={style.blush} opacity="0.55" />

          {/* Sweat drop for shocked / stressed */}
          {(gesture === "shocked" || (role === "employee" && gesture === "sad")) && (
            <path
              d="M72 -38 C72 -38 88 -12 88 -2 C88 8 80 14 72 14 C64 14 56 8 56 -2 C56 -12 72 -38 72 -38 Z"
              fill="#60A5FA"
              stroke={INK}
              strokeWidth="4.5"
              transform={`translate(0, ${sweatY * 0.45})`}
            />
          )}

          {/* Hair front */}
          {role === "narrator" && (
            <g>
              <path
                d="M-88 -22 C-86 -108 -34 -132 0 -132 C42 -132 88 -104 88 -22 C66 -58 32 -66 4 -54 C-18 -64 -58 -62 -88 -22 Z"
                fill={style.hair}
                stroke={INK}
                strokeWidth="6"
                strokeLinejoin="round"
              />
              {/* Soft hair highlight */}
              <path
                d="M-48 -98 C-20 -114 22 -114 48 -98"
                stroke={style.hairHighlight}
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}

          {role === "boss" && (
            <g>
              {/* Slicked back boss hair */}
              <path
                d="M-90 -24 C-94 -116 -38 -134 12 -130 C64 -126 100 -94 92 -24 C74 -62 32 -84 -18 -72 C-52 -64 -76 -52 -90 -24 Z"
                fill={style.hair}
                stroke={INK}
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <path
                d="M-36 -106 C0 -122 36 -116 62 -98"
                stroke={style.hairHighlight}
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}

          {role === "employee" && (
            <g>
              {/* Cute messy young employee hair */}
              <path
                d="M-90 -18 C-98 -96 -46 -132 6 -128 C34 -126 52 -116 68 -124 C78 -108 76 -92 88 -82 C96 -62 94 -38 88 -18 C68 -60 40 -74 16 -52 C0 -74 -28 -78 -52 -52 C-66 -62 -80 -44 -90 -18 Z"
                fill={style.hair}
                stroke={INK}
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <path
                d="M-42 -96 C-12 -114 18 -110 42 -94"
                stroke={style.hairHighlight}
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}

          {/* Eyebrows */}
          <line
            x1="-52"
            y1={-36 + leftBrowY}
            x2="-18"
            y2={-36 + leftBrowY}
            stroke={INK}
            strokeWidth={role === "boss" ? 9 : 7}
            strokeLinecap="round"
            transform={`rotate(${leftBrowRot} -35 ${-36 + leftBrowY})`}
          />
          <line
            x1="18"
            y1={-36 + rightBrowY}
            x2="52"
            y2={-36 + rightBrowY}
            stroke={INK}
            strokeWidth={role === "boss" ? 9 : 7}
            strokeLinecap="round"
            transform={`rotate(${rightBrowRot} 35 ${-36 + rightBrowY})`}
          />

          {/* Eyes */}
          <g transform={`translate(-35, -8) scale(1, ${eyeScaleY})`}>
            <ellipse
              cx="0"
              cy="0"
              rx="14"
              ry="16"
              fill="#FFFFFF"
              stroke={INK}
              strokeWidth="4.5"
            />
            <circle cx={gesture === "smug" ? 3 : 0} cy="1" r={pupilRadius} fill={INK} />
            <circle cx={gesture === "smug" ? 6 : 3} cy="-3" r="2.8" fill="#FFFFFF" />
          </g>
          <g transform={`translate(35, -8) scale(1, ${eyeScaleY})`}>
            <ellipse
              cx="0"
              cy="0"
              rx="14"
              ry="16"
              fill="#FFFFFF"
              stroke={INK}
              strokeWidth="4.5"
            />
            <circle cx={gesture === "smug" ? 3 : 0} cy="1" r={pupilRadius} fill={INK} />
            <circle cx={gesture === "smug" ? 6 : 3} cy="-3" r="2.8" fill="#FFFFFF" />
          </g>

          {/* Tired eye bags for employee when sad/shocked */}
          {role === "employee" && (gesture === "sad" || gesture === "shocked") && (
            <>
              <path d="M-48 14 Q-35 20 -22 14" stroke="#8C6D62" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <path d="M22 14 Q35 20 48 14" stroke="#8C6D62" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </>
          )}

          {/* Glasses */}
          {role === "narrator" && (
            <g fill="none" stroke={INK} strokeWidth="4.5">
              <circle cx="-35" cy="-8" r="24" />
              <circle cx="35" cy="-8" r="24" />
              <line x1="-11" y1="-8" x2="11" y2="-8" />
            </g>
          )}
          {role === "boss" && (
            <g fill="none" stroke={INK} strokeWidth="5">
              <rect x="-62" y="-26" width="52" height="36" rx="8" />
              <rect x="10" y="-26" width="52" height="36" rx="8" />
              <line x1="-10" y1="-10" x2="10" y2="-10" />
            </g>
          )}

          {/* Simple cute nose */}
          <path
            d="M-4 6 Q0 20 6 16"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Boss mustache */}
          {role === "boss" && (
            <path
              d="M-28 34 Q-12 22 0 30 Q12 22 28 34 Q14 38 0 35 Q-14 38 -28 34 Z"
              fill={style.hair}
              stroke={INK}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          )}

          {/* MOUTH (expressive + lip-sync talking) */}
          <g transform="translate(0, 48)">
            {talking && talkOpen > 0.25 ? (
              <g>
                <ellipse
                  cx="0"
                  cy="0"
                  rx={gesture === "shocked" ? 18 : 16 + talkOpen * 6}
                  ry={8 + talkOpen * 12}
                  fill="#8C2626"
                  stroke={INK}
                  strokeWidth="5"
                />
                {/* Tongue */}
                <ellipse
                  cx="0"
                  cy={5 + talkOpen * 5}
                  rx={9 + talkOpen * 3}
                  ry={4 + talkOpen * 3}
                  fill="#F28B82"
                />
              </g>
            ) : gesture === "shocked" ? (
              <ellipse
                cx="0"
                cy="2"
                rx="14"
                ry="18"
                fill="#8C2626"
                stroke={INK}
                strokeWidth="5"
              />
            ) : gesture === "sad" ? (
              <path
                d="M-22 10 Q0 -10 22 10"
                stroke={INK}
                strokeWidth="5.5"
                strokeLinecap="round"
                fill="none"
              />
            ) : gesture === "smug" ? (
              <path
                d="M-18 4 Q4 14 24 -4"
                stroke={INK}
                strokeWidth="5.5"
                strokeLinecap="round"
                fill="none"
              />
            ) : (
              <path
                d="M-20 -2 Q0 14 20 -2"
                stroke={INK}
                strokeWidth="5.5"
                strokeLinecap="round"
                fill="none"
              />
            )}
          </g>
        </g>
      </svg>
    </div>
  );
};
