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

const INK = "#18151B";

const PALETTES: Record<
  CharacterRole,
  {
    skin: string;
    skinShadow: string;
    hair: string;
    hairHighlight: string;
    topMain: string;
    topShadow: string;
    innerShirt: string;
    accent: string;
    pantsMain: string;
    pantsShadow: string;
    shoes: string;
    blush: string;
    eyeColor: string;
    blinkPeriod: number;
    blinkOffset: number;
    shoulderW: number;
    waistW: number;
  }
> = {
  narrator: {
    skin: "#F6CCB0",
    skinShadow: "#DFAC8B",
    hair: "#241B1D",
    hairHighlight: "#523B40",
    topMain: "#D95F4B",
    topShadow: "#A94131",
    innerShirt: "#FAF4EA",
    accent: "#F4C150",
    pantsMain: "#2B303A",
    pantsShadow: "#1B1F27",
    shoes: "#231F20",
    blush: "#EE9B8F",
    eyeColor: "#3D2B24",
    blinkPeriod: 98,
    blinkOffset: 16,
    shoulderW: 94,
    waistW: 62,
  },
  boss: {
    skin: "#EAB996",
    skinShadow: "#CF9974",
    hair: "#1F2430",
    hairHighlight: "#3D475E",
    topMain: "#1B2E4B",
    topShadow: "#101E33",
    innerShirt: "#F8FAFC",
    accent: "#F2B138",
    pantsMain: "#172336",
    pantsShadow: "#0F1726",
    shoes: "#1B1918",
    blush: "#D9927C",
    eyeColor: "#263042",
    blinkPeriod: 114,
    blinkOffset: 44,
    shoulderW: 116,
    waistW: 80,
  },
  employee: {
    skin: "#F3C8A8",
    skinShadow: "#DAAB86",
    hair: "#24201E",
    hairHighlight: "#493F3A",
    topMain: "#368899",
    topShadow: "#246473",
    innerShirt: "#E9F5F7",
    accent: "#F7CE5B",
    pantsMain: "#2E3745",
    pantsShadow: "#1E2530",
    shoes: "#3B4252",
    blush: "#E69B8C",
    eyeColor: "#2A343D",
    blinkPeriod: 90,
    blinkOffset: 68,
    shoulderW: 106,
    waistW: 72,
  },
};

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
  const p = PALETTES[role];

  const entrance = animateEntrance
    ? spring({
        frame,
        fps,
        config: { damping: 16, stiffness: 120, mass: 0.9 },
      })
    : 1;

  // Natural breathing & idle sway
  const breath = Math.sin((frame / fps) * Math.PI * 1.35) * 4;
  const idleSway = Math.sin((frame / fps) * Math.PI * 0.7) * 1.1;

  // Realistic blinking cycle (offset per character)
  const blinkCycle = (frame + p.blinkOffset) % p.blinkPeriod;
  const isBlinking =
    blinkCycle >= p.blinkPeriod - 5 && blinkCycle <= p.blinkPeriod - 1;
  const blinkScaleY = isBlinking
    ? interpolate(
        blinkCycle,
        [p.blinkPeriod - 5, p.blinkPeriod - 3, p.blinkPeriod - 1],
        [1, 0.06, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 1;

  // Organic syllable-based talking lip-sync
  const talkWave = talking
    ? Math.max(
        0,
        Math.sin(frame * 0.68) * 0.62 + Math.sin(frame * 1.48 + 0.9) * 0.48
      )
    : 0;
  const talkOpen = Math.min(1, talkWave);

  // Head kinematics
  let headX = 0;
  let headY = 0;
  let headRot = 0;
  if (headMotion === "nod") {
    const n = Math.sin((frame / fps) * Math.PI * 2.5);
    headY = n * 6;
    headRot = n * 2.6;
  } else if (headMotion === "shake") {
    const s = Math.sin((frame / fps) * Math.PI * 4.2);
    headX = s * 9;
    headRot = s * 3.4;
  } else {
    headRot = idleSway * 1.2;
    headY = talking ? -talkOpen * 3 : 0;
  }

  // Gesture kinematics
  const pointerBob = Math.sin((frame / fps) * Math.PI * 3.0) * 4;
  const shockJitter = gesture === "shocked" ? Math.sin(frame * 1.8) * 2.5 : 0;
  const shoulderShiftY = gesture === "sad" ? 14 : gesture === "shocked" ? -8 : 0;
  const torsoTilt =
    gesture === "smug" ? -2.2 : gesture === "sad" ? 2.8 : gesture === "pointing" ? 1.5 : idleSway * 0.5;

  // Upper/Lower arm rotations for sleek Webtoon articulated arms
  const leftUpperRot =
    gesture === "shocked"
      ? 36 + shockJitter
      : gesture === "smug"
        ? 18
        : gesture === "sad"
          ? 2
          : 7 + Math.sin((frame / fps) * Math.PI * 1.1) * 1.6;
  const leftForearmRot =
    gesture === "shocked"
      ? 88
      : gesture === "smug"
        ? -72
        : gesture === "sad"
          ? 4
          : -8;

  const rightUpperRot =
    gesture === "pointing"
      ? -34 + pointerBob * 0.5
      : gesture === "shocked"
        ? -36 - shockJitter
        : gesture === "smug"
          ? -14
          : gesture === "sad"
            ? -2
            : -7 - Math.sin((frame / fps) * Math.PI * 1.1) * 1.6;
  const rightForearmRot =
    gesture === "pointing"
      ? -84 + pointerBob
      : gesture === "shocked"
        ? -88
        : gesture === "smug"
          ? -58
          : gesture === "sad"
            ? -4
            : 8;

  // Eyebrows & eyes
  const lBrowY =
    gesture === "shocked" ? -10 : gesture === "pointing" ? -5 : gesture === "sad" ? -1 : 0;
  const rBrowY =
    gesture === "shocked" ? -10 : gesture === "pointing" ? -5 : gesture === "sad" ? -1 : gesture === "smug" ? -4 : 0;
  const lBrowRot =
    gesture === "sad" ? -16 : gesture === "smug" ? 10 : gesture === "pointing" ? -4 : gesture === "shocked" ? -8 : 0;
  const rBrowRot =
    gesture === "sad" ? 16 : gesture === "smug" ? -14 : gesture === "pointing" ? 4 : gesture === "shocked" ? 8 : 0;

  const eyeScaleY =
    gesture === "smug"
      ? 0.62 * blinkScaleY
      : gesture === "shocked"
        ? 1.2 * blinkScaleY
        : blinkScaleY;
  const pupilR = gesture === "shocked" ? 4.5 : 6.8;

  const fxPulse = 0.9 + Math.sin((frame / fps) * Math.PI * 4) * 0.1;
  const flipFactor = flipX ? -1 : 1;

  const sxL = 230 - p.shoulderW;
  const sxR = 230 + p.shoulderW;
  const wxL = 230 - p.waistW;
  const wxR = 230 + p.waistW;

  return (
    <div
      className={`select-none ${className}`}
      style={{
        width: 460,
        height: 1120,
        scale: `${scale * (0.92 + 0.08 * entrance) * flipFactor} ${
          scale * (0.92 + 0.08 * entrance)
        }`,
        translate: `0px ${(1 - entrance) * 56}px`,
        opacity: 1,
        filter: dimmed ? "saturate(0.55) brightness(0.72)" : "none",
        transformOrigin: "bottom center",
      }}
    >
      <svg
        viewBox="-60 -20 580 1160"
        width="100%"
        height="100%"
        overflow="visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Ground contact shadow */}
        <ellipse cx="230" cy="1102" rx="115" ry="16" fill="rgba(12,12,20,0.34)" />

        {/* Comic FX */}
        {gesture === "shocked" && (
          <g transform={`translate(230, 120) scale(${fxPulse})`}>
            <line x1="-108" y1="-58" x2="-142" y2="-82" stroke="#EF4444" strokeWidth="8" strokeLinecap="round" />
            <line x1="-116" y1="-12" x2="-152" y2="-20" stroke="#FBBF24" strokeWidth="7" strokeLinecap="round" />
            <line x1="108" y1="-58" x2="142" y2="-82" stroke="#EF4444" strokeWidth="8" strokeLinecap="round" />
            <g transform="translate(118, -94)">
              <rect x="-8" y="-44" width="16" height="48" rx="8" fill="#EF4444" stroke={INK} strokeWidth="4" />
              <circle cx="0" cy="20" r="8" fill="#EF4444" stroke={INK} strokeWidth="4" />
            </g>
          </g>
        )}

        {gesture === "smug" && (
          <g transform={`translate(335, 76) scale(${fxPulse})`}>
            <path
              d="M0 -24 L6 -6 L24 0 L6 6 L0 24 L-6 6 L-24 0 L-6 -6 Z"
              fill="#FDE047"
              stroke={INK}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* ==================== LEGS & SHOES ==================== */}
        <g>
          {/* Left Leg */}
          <path
            d={`M${wxL + 2} 608 L${wxL + 66} 608 L216 1068 L158 1068 Z`}
            fill={p.pantsMain}
            stroke={INK}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          {/* Left inner shadow crease */}
          <path
            d={`M${wxL + 10} 618 L206 618 L184 1062 L162 1062 Z`}
            fill={p.pantsShadow}
            opacity="0.45"
          />
          {/* Right Leg */}
          <path
            d={`M234 608 L${wxR - 2} 608 L302 1068 L244 1068 Z`}
            fill={p.pantsMain}
            stroke={INK}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          {/* Right inner shadow */}
          <path
            d={`M240 618 L266 618 L272 1062 L248 1062 Z`}
            fill={p.pantsShadow}
            opacity="0.35"
          />
          {/* Center leg seam */}
          <line x1="230" y1="608" x2="230" y2="695" stroke={INK} strokeWidth="4.5" />

          {/* Left Shoe */}
          <path
            d="M148 1064 L216 1064 L218 1094 C218 1102 206 1106 184 1106 C154 1106 138 1100 138 1088 C138 1076 144 1068 148 1064 Z"
            fill={p.shoes}
            stroke={INK}
            strokeWidth="5"
          />
          {/* Right Shoe */}
          <path
            d="M244 1064 L312 1064 C316 1068 322 1076 322 1088 C322 1100 306 1106 276 1106 C254 1106 242 1102 242 1094 Z"
            fill={p.shoes}
            stroke={INK}
            strokeWidth="5"
          />
        </g>

        {/* ==================== UPPER BODY GROUP ==================== */}
        <g
          transform={`translate(230, ${590 + breath * 0.6 + shoulderShiftY}) rotate(${torsoTilt}) translate(-230, -590)`}
        >
          {/* BACK LEFT ARM */}
          <g transform={`translate(${sxL + 10}, 306) rotate(${leftUpperRot})`}>
            {/* Upper arm */}
            <rect x="-24" y="-12" width="48" height="162" rx="22" fill={p.topShadow} stroke={INK} strokeWidth="5.5" />
            {/* Forearm */}
            <g transform={`translate(0, 140) rotate(${leftForearmRot})`}>
              <rect x="-21" y="-8" width="42" height="152" rx="20" fill={role === "employee" ? p.skin : p.topShadow} stroke={INK} strokeWidth="5.5" />
              {/* Hand */}
              <path
                d="M-18 136 C-18 122 18 122 18 136 L16 168 C16 178 -16 178 -16 168 Z"
                fill={p.skin}
                stroke={INK}
                strokeWidth="5"
              />
            </g>
          </g>

          {/* Torso Base */}
          <path
            d={`M${sxL} 302 C${sxL} 276 ${sxL + 38} 264 230 264 C${sxR - 38} 264 ${sxR} 276 ${sxR} 302 L${wxR + 12} 612 L${wxL - 12} 612 Z`}
            fill={p.topMain}
            stroke={INK}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />

          {/* Cel shadow on left side of torso */}
          <path
            d={`M${sxL + 4} 302 L${wxL - 8} 608 L${wxL + 28} 608 L${sxL + 48} 290 Z`}
            fill={p.topShadow}
            opacity="0.45"
          />

          {/* Belt (boss & employee; narrator uses high-waisted band below) */}
          {role !== "narrator" && (
            <>
              <rect
                x={wxL - 12}
                y="594"
                width={(wxR - wxL) + 24}
                height="24"
                rx="5"
                fill="#1D1A18"
                stroke={INK}
                strokeWidth="4"
              />
              <rect x="216" y="592" width="28" height="28" rx="4" fill={p.accent} stroke={INK} strokeWidth="4" />
            </>
          )}

          {/* Role-specific outfit details */}
          {role === "narrator" && (
            <g>
              {/* Crisp cream mock-neck top inside cropped blazer */}
              <path
                d="M192 266 L268 266 L258 518 L202 518 Z"
                fill={p.innerShirt}
                stroke={INK}
                strokeWidth="4.5"
              />
              {/* Blazer lapels */}
              <path d="M188 266 L208 424 L162 384 L152 292 Z" fill={p.topShadow} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
              <path d="M272 266 L252 424 L298 384 L308 292 Z" fill={p.topShadow} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
              {/* Gold delicate necklace */}
              <path d="M204 282 Q230 318 256 282" stroke={p.accent} strokeWidth="3.5" fill="none" />
              <circle cx="230" cy="306" r="5.5" fill={p.accent} stroke={INK} strokeWidth="2.5" />
              {/* High-waisted trousers band */}
              <rect x={wxL - 12} y="538" width={(wxR - wxL) + 24} height="68" fill={p.pantsMain} stroke={INK} strokeWidth="5" />
              <rect x="214" y="538" width="32" height="22" rx="4" fill={p.accent} stroke={INK} strokeWidth="3.5" />
            </g>
          )}

          {role === "boss" && (
            <g>
              {/* White shirt V */}
              <path d="M188 264 L272 264 L230 478 Z" fill={p.innerShirt} stroke={INK} strokeWidth="4.5" />
              {/* Gold Silk Tie */}
              <path
                d="M218 278 L242 278 L236 306 L246 432 L230 462 L214 432 L224 306 Z"
                fill={p.accent}
                stroke={INK}
                strokeWidth="4"
                strokeLinejoin="round"
              />
              {/* Structured peak lapels */}
              <path d="M188 264 L224 452 L166 408 L156 320 Z" fill={p.topShadow} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
              <path d="M272 264 L236 452 L294 408 L304 320 Z" fill={p.topShadow} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
              {/* Pocket square */}
              <path d="M272 396 L292 378 L314 396 Z" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
              <rect x="268" y="396" width="50" height="11" rx="3" fill={p.topShadow} stroke={INK} strokeWidth="3.5" />
              {/* Suit button */}
              <circle cx="230" cy="520" r="8" fill={INK} />
            </g>
          )}

          {role === "employee" && (
            <g>
              {/* Collared shirt opening */}
              <path d="M198 264 L230 330 L262 264" stroke={INK} strokeWidth="5" fill={p.innerShirt} strokeLinejoin="round" />
              {/* Shirt placket */}
              <line x1="230" y1="330" x2="230" y2="594" stroke={INK} strokeWidth="4" />
              {/* Yellow ID lanyard */}
              <path
                d="M196 270 L230 404 L264 270"
                stroke={p.accent}
                strokeWidth="9"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <rect x="202" y="400" width="56" height="74" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />
              <rect x="214" y="414" width="32" height="24" rx="4" fill="#94A3B8" />
              <line x1="212" y1="450" x2="248" y2="450" stroke={INK} strokeWidth="4" strokeLinecap="round" />
              <line x1="216" y1="461" x2="244" y2="461" stroke="#64748B" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          )}

          {/* FRONT RIGHT ARM (expressive gesturing arm) */}
          <g transform={`translate(${sxR - 10}, 306) rotate(${rightUpperRot})`}>
            <rect x="-24" y="-12" width="48" height="162" rx="22" fill={p.topMain} stroke={INK} strokeWidth="5.5" />
            {/* Rim light along outer sleeve */}
            <line x1="16" y1="4" x2="16" y2="132" stroke="#FFFFFF" strokeWidth="4" opacity="0.22" strokeLinecap="round" />
            <g transform={`translate(0, 140) rotate(${rightForearmRot})`}>
              {/* Rolled sleeve cuff for employee */}
              {role === "employee" && (
                <rect x="-24" y="-14" width="48" height="26" rx="8" fill={p.innerShirt} stroke={INK} strokeWidth="4.5" />
              )}
              <rect
                x="-21"
                y="-8"
                width="42"
                height="152"
                rx="20"
                fill={role === "employee" ? p.skin : p.topMain}
                stroke={INK}
                strokeWidth="5.5"
              />
              {/* Watch for boss */}
              {role === "boss" && (
                <rect x="-22" y="114" width="44" height="14" rx="4" fill={p.accent} stroke={INK} strokeWidth="3.5" />
              )}
              {/* Hand pose */}
              {gesture === "pointing" ? (
                <g transform="translate(0, 142)">
                  <rect x="-17" y="-6" width="34" height="36" rx="14" fill={p.skin} stroke={INK} strokeWidth="5" />
                  <rect x="-7" y="18" width="14" height="44" rx="7" fill={p.skin} stroke={INK} strokeWidth="5" />
                  <path d="M-24 58 L-14 68 M24 58 L14 68 M0 68 L0 80" stroke="#FDE047" strokeWidth="5" strokeLinecap="round" />
                </g>
              ) : (
                <path
                  d="M-18 136 C-18 122 18 122 18 136 L16 168 C16 178 -16 178 -16 168 Z"
                  fill={p.skin}
                  stroke={INK}
                  strokeWidth="5"
                />
              )}
            </g>
          </g>
        </g>

        {/* ==================== NECK & HEAD ==================== */}
        {/* Neck */}
        <rect
          x="206"
          y="214"
          width="48"
          height="66"
          rx="14"
          fill={p.skinShadow}
          stroke={INK}
          strokeWidth="5"
        />

        {/* Head Group */}
        <g transform={`translate(${230 + headX}, ${148 + breath * 0.35 + headY}) rotate(${headRot})`}>
          {/* Narrator long sleek shoulder hair behind */}
          {role === "narrator" && (
            <path
              d="M-74 -12 C-86 -82 -44 -112 0 -112 C44 -112 86 -82 74 -12 L84 118 C64 134 38 124 22 108 L-22 108 C-38 124 -64 134 -84 118 Z"
              fill={p.hair}
              stroke={INK}
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
          )}

          {/* Ears */}
          <ellipse cx="-62" cy="4" rx="14" ry="20" fill={p.skin} stroke={INK} strokeWidth="5" />
          <ellipse cx="62" cy="4" rx="14" ry="20" fill={p.skin} stroke={INK} strokeWidth="5" />
          {role === "narrator" && (
            <>
              <circle cx="-64" cy="26" r="8" fill="none" stroke={p.accent} strokeWidth="4" />
              <circle cx="64" cy="26" r="8" fill="none" stroke={p.accent} strokeWidth="4" />
            </>
          )}

          {/* Sculpted Webtoon Adult Face */}
          <path
            d="M-60 -62 C-60 -94 60 -94 60 -62 L58 18 C56 60 22 86 0 88 C-22 86 -56 60 -58 18 Z"
            fill={p.skin}
            stroke={INK}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          {/* Subtle jawline shadow */}
          <path
            d="M-46 38 C-28 70 28 70 46 38 C28 58 -28 58 -46 38 Z"
            fill={p.skinShadow}
            opacity="0.38"
          />
          {/* Cheek blush */}
          <ellipse cx="-34" cy="26" rx="12" ry="6" fill={p.blush} opacity="0.45" />
          <ellipse cx="34" cy="26" rx="12" ry="6" fill={p.blush} opacity="0.45" />

          {/* Sweat drop on shocked/sad */}
          {(gesture === "shocked" || (role === "employee" && gesture === "sad")) && (
            <path
              d="M50 -24 C50 -24 62 -4 62 4 C62 12 56 17 50 17 C44 17 38 12 38 4 C38 -4 50 -24 50 -24 Z"
              fill="#60A5FA"
              stroke={INK}
              strokeWidth="3.5"
            />
          )}

          {/* Front Hair */}
          {role === "narrator" && (
            <g>
              <path
                d="M-64 -18 C-66 -92 -22 -114 4 -114 C36 -114 68 -88 64 -18 C48 -58 24 -68 2 -48 C-14 -68 -42 -60 -64 -18 Z"
                fill={p.hair}
                stroke={INK}
                strokeWidth="5.5"
                strokeLinejoin="round"
              />
              <path d="M-32 -86 Q0 -100 32 -86" stroke={p.hairHighlight} strokeWidth="6" strokeLinecap="round" fill="none" />
            </g>
          )}
          {role === "boss" && (
            <g>
              <path
                d="M-64 -14 C-72 -88 -26 -116 14 -114 C56 -112 78 -80 66 -12 C50 -52 24 -70 -16 -60 C-40 -54 -56 -40 -64 -14 Z"
                fill={p.hair}
                stroke={INK}
                strokeWidth="5.5"
                strokeLinejoin="round"
              />
              <path d="M-24 -90 Q10 -102 42 -84" stroke={p.hairHighlight} strokeWidth="6" strokeLinecap="round" fill="none" />
            </g>
          )}
          {role === "employee" && (
            <g>
              <path
                d="M-64 -10 C-74 -84 -28 -114 8 -112 C34 -110 48 -98 62 -106 C70 -88 68 -72 72 -52 C74 -34 70 -20 64 -10 C48 -50 28 -64 6 -44 C-12 -64 -34 -62 -64 -10 Z"
                fill={p.hair}
                stroke={INK}
                strokeWidth="5.5"
                strokeLinejoin="round"
              />
              <path d="M-28 -84 Q8 -98 34 -80" stroke={p.hairHighlight} strokeWidth="5.5" strokeLinecap="round" fill="none" />
            </g>
          )}

          {/* Eyebrows */}
          <line
            x1="-38"
            y1={-24 + lBrowY}
            x2="-12"
            y2={-24 + lBrowY}
            stroke={INK}
            strokeWidth={role === "boss" ? 6.5 : 5}
            strokeLinecap="round"
            transform={`rotate(${lBrowRot} -25 ${-24 + lBrowY})`}
          />
          <line
            x1="12"
            y1={-24 + rBrowY}
            x2="38"
            y2={-24 + rBrowY}
            stroke={INK}
            strokeWidth={role === "boss" ? 6.5 : 5}
            strokeLinecap="round"
            transform={`rotate(${rBrowRot} 25 ${-24 + rBrowY})`}
          />

          {/* Expressive Anime/Webtoon Eyes */}
          <g transform={`translate(-25, -4) scale(1, ${eyeScaleY})`}>
            <ellipse cx="0" cy="0" rx="12" ry="11" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
            <circle cx={gesture === "smug" ? 2.5 : 0} cy="0.5" r={pupilR} fill={p.eyeColor} />
            <circle cx={gesture === "smug" ? 4.5 : 2.5} cy="-2.5" r="2.6" fill="#FFFFFF" />
            {/* Upper lash emphasis */}
            <path d="M-13 -4 Q0 -13 13 -4" stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />
          </g>
          <g transform={`translate(25, -4) scale(1, ${eyeScaleY})`}>
            <ellipse cx="0" cy="0" rx="12" ry="11" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
            <circle cx={gesture === "smug" ? 2.5 : 0} cy="0.5" r={pupilR} fill={p.eyeColor} />
            <circle cx={gesture === "smug" ? 4.5 : 2.5} cy="-2.5" r="2.6" fill="#FFFFFF" />
            <path d="M-13 -4 Q0 -13 13 -4" stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />
          </g>

          {/* Tired lines for stressed employee */}
          {role === "employee" && (gesture === "sad" || gesture === "shocked") && (
            <>
              <path d="M-34 14 Q-25 18 -16 14" stroke="#7A5E56" strokeWidth="2.8" fill="none" strokeLinecap="round" />
              <path d="M16 14 Q25 18 34 14" stroke="#7A5E56" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            </>
          )}

          {/* Sleek modern glasses */}
          {role === "narrator" && (
            <g fill="none" stroke={INK} strokeWidth="3.2">
              <circle cx="-25" cy="-3" r="18" />
              <circle cx="25" cy="-3" r="18" />
              <line x1="-7" y1="-3" x2="7" y2="-3" />
            </g>
          )}
          {role === "boss" && (
            <g fill="none" stroke={INK} strokeWidth="4">
              <rect x="-46" y="-17" width="41" height="27" rx="6" />
              <rect x="5" y="-17" width="41" height="27" rx="6" />
              <line x1="-5" y1="-4" x2="5" y2="-4" />
            </g>
          )}

          {/* Delicate nose bridge */}
          <path d="M0 4 L-3 22 L4 24" stroke={INK} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />

          {/* Boss subtle trimmed mustache */}
          {role === "boss" && (
            <path
              d="M-20 38 Q-9 30 0 35 Q9 30 20 38 Q10 41 0 39 Q-10 41 -20 38 Z"
              fill={p.hair}
              stroke={INK}
              strokeWidth="2.5"
            />
          )}

          {/* Mouth (expressive + talking lip-sync) */}
          <g transform="translate(0, 50)">
            {talking && talkOpen > 0.24 ? (
              <g>
                <ellipse
                  cx="0"
                  cy="0"
                  rx={12 + talkOpen * 5}
                  ry={6 + talkOpen * 10}
                  fill="#8C2828"
                  stroke={INK}
                  strokeWidth="4"
                />
                <ellipse cx="0" cy={3 + talkOpen * 4} rx={7 + talkOpen * 2} ry={3 + talkOpen * 2} fill="#F28B82" />
              </g>
            ) : gesture === "shocked" ? (
              <ellipse cx="0" cy="2" rx="11" ry="14" fill="#8C2828" stroke={INK} strokeWidth="4" />
            ) : gesture === "sad" ? (
              <path d="M-16 8 Q0 -6 16 8" stroke={INK} strokeWidth="4.2" fill="none" strokeLinecap="round" />
            ) : gesture === "smug" ? (
              <path d="M-14 2 Q4 10 18 -4" stroke={INK} strokeWidth="4.2" fill="none" strokeLinecap="round" />
            ) : (
              <path d="M-15 -1 Q0 10 15 -1" stroke={INK} strokeWidth="4.2" fill="none" strokeLinecap="round" />
            )}
          </g>
        </g>
      </svg>
    </div>
  );
};
