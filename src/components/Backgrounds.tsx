import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { SceneBackground } from "../types/scenes";

const INK = "#1E1B18";

export const SceneBackdrop: React.FC<{ variant?: SceneBackground }> = ({
  variant = "brick",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (variant === "office") {
    const minuteAngle = (frame / fps) * 6;
    return (
      <AbsoluteFill style={{ backgroundColor: "#F3EFE6" }}>
        <svg
          viewBox="0 0 1080 1920"
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Upper wall */}
          <rect x="0" y="0" width="1080" height="1420" fill="#EFE9DC" />
          {/* Subtle vertical panel stripes */}
          <g opacity="0.28">
            <rect x="120" y="0" width="6" height="1420" fill="#CFC4AE" />
            <rect x="360" y="0" width="6" height="1420" fill="#CFC4AE" />
            <rect x="600" y="0" width="6" height="1420" fill="#CFC4AE" />
            <rect x="840" y="0" width="6" height="1420" fill="#CFC4AE" />
          </g>

          {/* Big office window */}
          <g transform="translate(84, 340)">
            <rect
              x="0"
              y="0"
              width="420"
              height="480"
              rx="18"
              fill="#BFE3F2"
              stroke={INK}
              strokeWidth="8"
            />
            {/* Distant skyline silhouettes */}
            <rect x="26" y="290" width="84" height="186" fill="#95C3DA" />
            <rect x="128" y="220" width="96" height="256" fill="#82B4CE" />
            <rect x="242" y="260" width="76" height="216" fill="#95C3DA" />
            <rect x="330" y="310" width="66" height="166" fill="#78A9C2" />
            {/* Soft clouds */}
            <ellipse
              cx={110 + Math.sin((frame / fps) * 0.4) * 14}
              cy="108"
              rx="52"
              ry="24"
              fill="#FFFFFF"
              opacity="0.88"
            />
            <ellipse
              cx={300 + Math.cos((frame / fps) * 0.35) * 10}
              cy="160"
              rx="42"
              ry="20"
              fill="#FFFFFF"
              opacity="0.8"
            />
            {/* Window mullions */}
            <line x1="210" y1="0" x2="210" y2="480" stroke={INK} strokeWidth="7" />
            <line x1="0" y1="240" x2="420" y2="240" stroke={INK} strokeWidth="7" />
            {/* Window sill */}
            <rect
              x="-16"
              y="472"
              width="452"
              height="28"
              rx="8"
              fill="#D9C5A3"
              stroke={INK}
              strokeWidth="7"
            />
          </g>

          {/* Wall Clock */}
          <g transform="translate(830, 405)">
            <circle cx="0" cy="0" r="82" fill="#FFFFFF" stroke={INK} strokeWidth="8" />
            <circle cx="0" cy="0" r="68" fill="none" stroke="#E2D9C8" strokeWidth="4" />
            {/* Hour ticks */}
            <line x1="0" y1="-58" x2="0" y2="-44" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            <line x1="58" y1="0" x2="44" y2="0" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            <line x1="0" y1="58" x2="0" y2="44" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            <line x1="-58" y1="0" x2="-44" y2="0" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            {/* Hands */}
            <line
              x1="0"
              y1="0"
              x2="26"
              y2="-18"
              stroke={INK}
              strokeWidth="7"
              strokeLinecap="round"
            />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="-46"
              stroke="#E0644E"
              strokeWidth="5"
              strokeLinecap="round"
              transform={`rotate(${minuteAngle})`}
            />
            <circle cx="0" cy="0" r="8" fill={INK} />
          </g>

          {/* Whiteboard */}
          <g transform="translate(610, 560)">
            <rect
              x="0"
              y="0"
              width="380"
              height="250"
              rx="14"
              fill="#FFFFFF"
              stroke={INK}
              strokeWidth="7"
            />
            <text
              x="28"
              y="56"
              fill="#1F324E"
              fontSize="28"
              fontWeight="700"
            >
              KPI: 200% ↑
            </text>
            <path
              d="M36 196 L112 152 L176 174 L268 106 L338 78"
              fill="none"
              stroke="#E0644E"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="36" y1="208" x2="344" y2="208" stroke="#CBD5E1" strokeWidth="5" strokeLinecap="round" />
          </g>

          {/* Potted office plant left */}
          <g transform="translate(110, 1210)">
            <path d="M56 120 C12 64 2 20 34 8 C64 -4 80 56 76 120 Z" fill="#4E9472" stroke={INK} strokeWidth="6" />
            <path d="M78 120 C72 52 94 -6 126 10 C158 26 130 88 94 120 Z" fill="#3D7D5E" stroke={INK} strokeWidth="6" />
            <path d="M68 120 C42 74 56 18 82 22 C108 26 106 82 84 120 Z" fill="#64B08A" stroke={INK} strokeWidth="6" />
            <path
              d="M28 118 L124 118 L110 218 L42 218 Z"
              fill="#D97A54"
              stroke={INK}
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <rect x="20" y="106" width="112" height="24" rx="8" fill="#E38B67" stroke={INK} strokeWidth="6" />
          </g>

          {/* Baseboard + floor */}
          <rect x="0" y="1400" width="1080" height="32" fill="#D4C2A6" stroke={INK} strokeWidth="6" />
          <rect x="0" y="1432" width="1080" height="488" fill="#C4AD8D" />
          {/* Wood floor lines */}
          <g stroke="#AE9676" strokeWidth="4" opacity="0.6">
            <line x1="0" y1="1520" x2="1080" y2="1520" />
            <line x1="0" y1="1620" x2="1080" y2="1620" />
            <line x1="0" y1="1730" x2="1080" y2="1730" />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  if (variant === "warm") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#FBF1DE" }}>
        <svg viewBox="0 0 1080 1920" width="100%" height="100%">
          {/* Soft sunbeams */}
          <polygon points="0,0 380,0 760,1920 220,1920" fill="#F8E4BE" opacity="0.6" />
          <polygon points="620,0 920,0 1080,980 1080,1920 820,1920" fill="#F6DBA9" opacity="0.45" />
          {/* Subtle dot grid */}
          <defs>
            <pattern
              id="warm-dots"
              x="0"
              y="0"
              width="54"
              height="54"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="27" cy="27" r="3.5" fill="#D8BC8E" opacity="0.55" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="1080" height="1920" fill="url(#warm-dots)" />
          {/* Floor band */}
          <rect x="0" y="1440" width="1080" height="24" fill="#E1C69B" />
          <rect x="0" y="1464" width="1080" height="456" fill="#EAD4AF" />
        </svg>
      </AbsoluteFill>
    );
  }

  // Default: "brick" (and "street") — Iconic Jujue warm illustrated brick wall!
  return (
    <AbsoluteFill style={{ backgroundColor: "#F2DFC6" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <defs>
          <pattern
            id="flat-brick"
            x="0"
            y="0"
            width="240"
            height="120"
            patternUnits="userSpaceOnUse"
          >
            {/* Mortar background */}
            <rect width="240" height="120" fill="#EAD4B8" />
            {/* Row 1 bricks */}
            <rect x="6" y="6" width="108" height="48" rx="8" fill="#DDA984" />
            <rect x="126" y="6" width="108" height="48" rx="8" fill="#D49A73" />
            {/* Row 2 staggered bricks */}
            <rect x="-54" y="66" width="108" height="48" rx="8" fill="#D8A079" />
            <rect x="66" y="66" width="108" height="48" rx="8" fill="#E1AF8B" />
            <rect x="186" y="66" width="108" height="48" rx="8" fill="#D59B74" />
          </pattern>
        </defs>

        {/* Brick wall */}
        <rect x="0" y="0" width="1080" height="1420" fill="url(#flat-brick)" />
        {/* Warm top lighting veil so top badge pops cleanly */}
        <rect x="0" y="0" width="1080" height="1420" fill="#FFF7EB" opacity="0.28" />

        {/* Subtle wall vignette / arch accent */}
        <rect
          x="100"
          y="360"
          width="880"
          height="960"
          rx="440"
          fill="#FFF8EE"
          opacity="0.28"
        />

        {/* Hanging little wall picture frame */}
        <g transform="translate(80, 420)">
          <line x1="80" y1="-34" x2="18" y2="0" stroke={INK} strokeWidth="4" />
          <line x1="80" y1="-34" x2="142" y2="0" stroke={INK} strokeWidth="4" />
          <circle cx="80" cy="-36" r="6" fill={INK} />
          <rect
            x="0"
            y="0"
            width="160"
            height="196"
            rx="10"
            fill="#FFFDF9"
            stroke={INK}
            strokeWidth="7"
          />
          <rect x="20" y="20" width="120" height="156" fill="#FDE68A" />
          <circle cx="80" cy="78" r="28" fill="#E0644E" />
          <path d="M20 156 L66 108 L104 140 L140 112 L140 176 L20 176 Z" fill="#3E92A3" />
        </g>

        {/* Baseboard + Floor */}
        <rect x="0" y="1398" width="1080" height="36" fill="#8C6245" stroke={INK} strokeWidth="6" />
        <rect x="0" y="1434" width="1080" height="486" fill="#B68B66" />
        <g stroke="#9B7250" strokeWidth="4" opacity="0.55">
          <line x1="0" y1="1540" x2="1080" y2="1540" />
          <line x1="0" y1="1660" x2="1080" y2="1660" />
          <line x1="0" y1="1790" x2="1080" y2="1790" />
        </g>

        {/* Decorative potted plant right side */}
        <g transform="translate(860, 1230)">
          <path d="M54 118 C14 68 8 22 38 14 C66 8 76 62 72 118 Z" fill="#4E9472" stroke={INK} strokeWidth="6" />
          <path d="M84 118 C82 54 106 0 132 18 C156 36 128 92 98 118 Z" fill="#3B7A5C" stroke={INK} strokeWidth="6" />
          <path
            d="M32 118 L120 118 L106 208 L46 208 Z"
            fill="#E0644E"
            stroke={INK}
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <rect x="24" y="106" width="104" height="22" rx="8" fill="#EB7863" stroke={INK} strokeWidth="6" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
